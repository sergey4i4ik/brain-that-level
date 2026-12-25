import Phaser from 'phaser';
import { playSound } from '../audio';
import { tapFeedback } from '../haptics';
import { Body, DEFAULT_MATERIAL, type MBody, mv, staticRect } from '../physics';
import { wu, wx, wy } from '../world';
import type { Boy } from './Boy';
import type { Crate } from './Crate';
import { SPIKE_CATEGORY } from './Spike';

// Bombs and cracked walls (new in the port, not from Unity). The special key picks a bomb up and
// that lights its fuse; pressed again, it puts the bomb down. When the fuse is out it blows up:
// cracked walls near it fall to pieces, and so does the boy. Another one comes down after it.

const R = 0.2;
const MASS = 4;
/** Picked up from this near, carried this far below his middle (units). */
const PICK = { range: 0.7, dy: 0.08, front: 0.2 };
/** The fuse, s, and how far the blast gets: to the boy's nearest side, and to a wall's (units). */
const FUSE = 5;
const BLAST = { boy: 1.25, wall: 0.95, box: 1.6, push: 5 };
const NEXT_MS = 900;
const TICK = { slow: 0.5, fast: 0.12 };

export interface BombPlacement {
  x: number;
  y: number;
}

export interface CrackedPlacement {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Only a shell of stones, open in the middle: something is shut in it. */
  hollow?: boolean;
}

type Points = { x: number; y: number }[];

/** A wall of loose stones, solid until a bomb goes off beside it. */
export class CrackedWall {
  private scene: Phaser.Scene;
  private stones: Phaser.GameObjects.Graphics[] = [];
  private body: MBody;
  broken = false;

  constructor(scene: Phaser.Scene, ox: number, oy: number, p: CrackedPlacement) {
    this.scene = scene;
    const [w, h] = [wu(p.w), wu(p.h)];
    const [x, y] = [ox + wx(p.x), oy + wy(p.y)];
    this.body = staticRect(scene, x, y, w, h, 'cracked');
    const cols = Math.max(2, Math.round(p.w / 0.3));
    const rows = Math.max(2, Math.round(p.h / 0.3));
    const rnd = new Phaser.Math.RandomDataGenerator([`${p.x} ${p.y}`]);
    // A grid of corners pushed about inside the wall; the stones between them, a gap around each.
    const jitter = (i: number, n: number, size: number) => (i === 0 || i === n ? 0 : rnd.realInRange(-0.24, 0.24) * size);
    const corner = Array.from({ length: rows + 1 }, (_, r) =>
      Array.from({ length: cols + 1 }, (_, c) => ({ x: x - w / 2 + (w * c) / cols + jitter(c, cols, w / cols), y: y - h / 2 + (h * r) / rows + jitter(r, rows, h / rows) })),
    );
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        if (p.hollow && r > 0 && r < rows - 1 && c > 0 && c < cols - 1) continue;
        this.addStone([corner[r][c], corner[r][c + 1], corner[r + 1][c + 1], corner[r + 1][c]], rnd);
      }
  }

  private addStone(points: Points, rnd: Phaser.Math.RandomDataGenerator) {
    const m = { x: points.reduce((s, q) => s + q.x, 0) / 4, y: points.reduce((s, q) => s + q.y, 0) / 4 };
    const own = points.map((q) => {
      const d = Math.hypot(q.x - m.x, q.y - m.y);
      const k = (d - rnd.realInRange(1.5, 5)) / d;
      return { x: (q.x - m.x) * k, y: (q.y - m.y) * k };
    });
    const g = this.scene.add.graphics(m).fillStyle(0x000000).fillPoints(own as Phaser.Math.Vector2[], true);
    this.stones.push(g);
  }

  /** How far this point is from its nearest side (px). */
  distance(x: number, y: number) {
    const { min, max } = this.body.bounds;
    return Math.hypot(Math.max(min.x - x, 0, x - max.x), Math.max(min.y - y, 0, y - max.y));
  }

  /** Falls to pieces, thrown away from (x, y). */
  break(x: number, y: number) {
    if (this.broken) return;
    this.broken = true;
    this.scene.matter.world.remove(this.body);
    for (const s of this.stones) {
      const d = Math.max(40, Math.hypot(s.x - x, s.y - y));
      fling(this.scene, s, ((s.x - x) / d) * wu(4.5), ((s.y - y) / d) * wu(4.5) - wu(1.8));
    }
  }
}

/** Lets a piece fly, fall and fade (screen px per s). */
function fling(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics, vx: number, vy: number) {
  const v = { x: vx * Phaser.Math.FloatBetween(0.6, 1.3), y: vy * Phaser.Math.FloatBetween(0.6, 1.3), spin: Phaser.Math.FloatBetween(-7, 7) };
  const from = { x: g.x, y: g.y };
  scene.tweens.addCounter({
    from: 0,
    to: 1.1,
    duration: 1100,
    onUpdate: (tw) => {
      const s = tw.getValue() ?? 0;
      g.setPosition(from.x + v.x * s, from.y + v.y * s + (wu(9.8) * s * s) / 2).setRotation(v.spin * s);
      g.setAlpha(Math.min(1, (1.1 - s) / 0.4));
    },
    onComplete: () => g.destroy(),
  });
}

export class Bomb {
  readonly body: MBody;
  holder?: Boy;
  private scene: Phaser.Scene;
  private g: Phaser.GameObjects.Graphics;
  private start: { x: number; y: number };
  /** Seconds left, once lit. */
  private fuse?: number;
  private tick = 0;
  private gone = false;
  private hooks: { boys: () => Boy[]; walls: () => CrackedWall[]; boxes: () => Crate[]; kill: (boy: Boy) => void };

  constructor(scene: Phaser.Scene, ox: number, oy: number, p: BombPlacement, hooks: Bomb['hooks']) {
    this.scene = scene;
    this.hooks = hooks;
    this.start = { x: ox + wx(p.x), y: oy + wy(p.y) };
    this.g = scene.add.graphics();
    // The boys walk past it (they leave the spikes' category out).
    this.body = scene.matter.add.circle(this.start.x, this.start.y, wu(R), {
      label: 'bomb',
      ...DEFAULT_MATERIAL,
      friction: 0.8,
      frictionAir: 0.02,
      collisionFilter: { category: SPIKE_CATEGORY, mask: 0xffffffff, group: 0 },
    });
    Body.setMass(this.body, MASS);
  }

  isNear(boy: Boy) {
    if (this.gone || this.holder) return false;
    return Math.hypot(this.body.position.x - boy.body.position.x, this.body.position.y - boy.body.position.y) < wu(PICK.range);
  }

  pickUp(boy: Boy) {
    playSound('special-up');
    this.holder = boy;
    this.fuse ??= FUSE;
    this.scene.matter.world.remove(this.body);
  }

  putDown() {
    const boy = this.holder;
    if (!boy) return;
    playSound('special-down');
    this.holder = undefined;
    // At his feet: never into a wall he stands against.
    Body.setPosition(this.body, { x: boy.body.position.x, y: boy.body.bounds.max.y - wu(R) - 1 });
    Body.setAngle(this.body, 0);
    Body.setAngularVelocity(this.body, 0);
    Body.setVelocity(this.body, { x: 0, y: Math.min(0, boy.body.velocity.y) });
    this.scene.matter.world.add(this.body);
  }

  /** Every frame after the physics step. */
  update(deltaMs: number) {
    if (this.gone) return;
    const dt = Math.min(deltaMs, 50) / 1000;
    if (this.holder && !this.holder.alive) this.holder = undefined;
    if (this.fuse !== undefined) {
      this.fuse -= dt;
      this.tick -= dt;
      if (this.tick <= 0) {
        playSound('tick');
        this.tick = Phaser.Math.Linear(TICK.fast, TICK.slow, Phaser.Math.Clamp(this.fuse / FUSE, 0, 1));
      }
      if (this.fuse <= 0) return this.explode();
    }
    const boy = this.holder;
    if (boy) {
      const side = boy.sprite.flipX ? -1 : 1;
      Body.setPosition(this.body, { x: boy.body.position.x + side * wu(PICK.front), y: boy.body.position.y + wu(PICK.dy) });
    }
    this.draw();
  }

  private explode() {
    const { x, y } = this.body.position;
    const { scene } = this;
    this.gone = true;
    if (!this.holder) scene.matter.world.remove(this.body);
    this.holder = undefined;
    this.g.clear();
    playSound('boom');
    tapFeedback();
    scene.cameras.main.shake(260, 0.007);
    this.drawBlast(x, y);
    for (const w of this.hooks.walls()) if (!w.broken && w.distance(x, y) < wu(BLAST.wall)) w.break(x, y);
    for (const c of this.hooks.boxes()) {
      const d = Math.hypot(c.body.position.x - x, c.body.position.y - y);
      if (c.holder || d > wu(BLAST.box)) continue;
      Body.setVelocity(c.body, { x: (mv(BLAST.push) * (c.body.position.x - x)) / (d || 1), y: -mv(BLAST.push * 0.6) });
    }
    for (const b of this.hooks.boys()) {
      if (!b.alive) continue;
      const { min, max } = b.body.bounds;
      if (Math.hypot(Math.max(min.x - x, 0, x - max.x), Math.max(min.y - y, 0, y - max.y)) < wu(BLAST.boy)) this.hooks.kill(b);
    }
    scene.time.delayedCall(NEXT_MS, () => this.renew());
  }

  /** The next one, where the first came from. */
  private renew() {
    this.gone = false;
    this.fuse = undefined;
    this.tick = 0;
    Body.setPosition(this.body, this.start);
    Body.setVelocity(this.body, { x: 0, y: 0 });
    Body.setAngularVelocity(this.body, 0);
    this.scene.matter.world.add(this.body);
  }

  private drawBlast(x: number, y: number) {
    const { scene } = this;
    const flash = scene.add.graphics({ x, y }).setBlendMode(Phaser.BlendModes.ADD).setDepth(2);
    flash.fillStyle(0xff5a2a, 0.55).fillCircle(0, 0, wu(0.95)).fillStyle(0xffd9a0, 0.8).fillCircle(0, 0, wu(0.5));
    flash.setScale(0.3);
    scene.tweens.add({ targets: flash, scale: 1.2, duration: 110, ease: 'Quad.easeOut' });
    scene.tweens.add({ targets: flash, alpha: 0, duration: 260, delay: 60, onComplete: () => flash.destroy() });
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + Math.random() * 0.5;
      const puff = scene.add.graphics({ x, y }).setDepth(2).fillStyle(i % 3 ? 0x17171a : 0x3a3a40, 0.75).fillCircle(0, 0, wu(Phaser.Math.FloatBetween(0.14, 0.3)));
      const d = wu(Phaser.Math.FloatBetween(0.45, 1.05));
      scene.tweens.add({ targets: puff, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d - wu(0.25), scale: 1.7, alpha: 0, duration: Phaser.Math.Between(450, 800), ease: 'Quad.easeOut', onComplete: () => puff.destroy() });
    }
    for (let i = 0; i < 8; i++) {
      const bit = scene.add.graphics({ x, y }).setDepth(2).fillStyle(0x000000).fillTriangle(-6, 5, 7, 4, 0, -7);
      const a = Math.random() * Math.PI * 2;
      fling(scene, bit, Math.cos(a) * wu(3.5), Math.sin(a) * wu(3.5) - wu(1.5));
    }
  }

  private draw() {
    const { x, y } = this.body.position;
    const g = this.g.clear().setPosition(x, y).setDepth(this.holder ? this.holder.sprite.depth + 1 : 0);
    const r = wu(R);
    const a = this.holder ? 0 : this.body.angle;
    const left = this.fuse === undefined ? 1 : Math.max(0, this.fuse / FUSE);
    // The fuse from the neck, burning down; it leans with the ball.
    const up = -Math.PI / 2 + a;
    const at = (d: number, off: number) => ({ x: Math.cos(up) * d - Math.sin(up) * off, y: Math.sin(up) * d + Math.cos(up) * off });
    const fuse = Array.from({ length: 7 }, (_, i) => {
      const s = (i / 6) * left;
      return at(r * (1.15 + 0.75 * s), r * 0.55 * s * s);
    });
    g.lineStyle(5, 0x4a4a50).strokePoints(fuse as Phaser.Math.Vector2[]);
    // Lit, it glows red with every tick, more and more.
    const lit = this.fuse !== undefined;
    const pulse = lit ? Math.max(0, this.tick / Phaser.Math.Linear(TICK.fast, TICK.slow, left)) : 0;
    g.fillStyle(0x5a5a62).fillCircle(0, 0, r + 1.5);
    g.fillStyle(Phaser.Display.Color.GetColor(12 + 190 * pulse * (1 - left * 0.6), 12, 14)).fillCircle(0, 0, r);
    const neck = [at(r * 0.85, -r * 0.3), at(r * 1.2, -r * 0.26), at(r * 1.2, r * 0.26), at(r * 0.85, r * 0.3)];
    g.fillStyle(0x0c0c0e).fillPoints(neck as Phaser.Math.Vector2[], true);
    g.fillStyle(0xffffff, 0.5).fillEllipse(-r * 0.38, -r * 0.42, r * 0.42, r * 0.26);
    if (!lit) return;
    const tip = fuse[fuse.length - 1];
    g.fillStyle(0xff7a2a, 0.35).fillCircle(tip.x, tip.y, 13 + Math.random() * 5);
    g.lineStyle(2.5, 0xffd070);
    for (let i = 0; i < 5; i++) {
      const s = Math.random() * Math.PI * 2;
      const d = 7 + Math.random() * 12;
      g.lineBetween(tip.x, tip.y, tip.x + Math.cos(s) * d, tip.y + Math.sin(s) * d);
    }
    g.fillStyle(0xfff2c8).fillCircle(tip.x, tip.y, 4.5);
  }
}
