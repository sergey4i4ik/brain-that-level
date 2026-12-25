import Phaser from 'phaser';
import { type MBody, mv, staticRect } from '../physics';
import { wu, wx, wy } from '../world';
import type { Boy } from './Boy';
import type { Crate } from './Crate';

// A fan (new in the port, not from Unity). One in the floor blows up: the boy floats up its column
// and steers with the arrows. One on the floor blows along it, harder than he can walk; a box
// between them keeps the wind off him, and pushed right up to the fan it jams the blades.

/** How fast the column carries him up, and how hard it takes hold of him (units/s, units/s²). */
const UP = { speed: 4.4, pull: 24, fade: 0.35 };
/** What the wind along the floor adds to his walking (units/s; he walks at 1.65). */
const SIDE_SPEED = 2.6;
/** A box this near the grille jams it (units). */
const JAM = 0.05;
const DEPTH = 0.5;
const STREAKS = 0.075; // streaks per px of length and mouth, scaled below
const SPIN = 0.024; // rad per ms at full speed

export interface FanPlacement {
  x: number;
  /** The middle of a side fan's mouth; the floor's level for one that blows up. */
  y: number;
  blows: 'up' | 'left' | 'right';
  /** The mouth's size, and how far it blows (units). */
  mouth: number;
  reach: number;
}

interface Streak {
  along: number;
  across: number;
  length: number;
  speed: number;
}

export class Fan {
  private p: FanPlacement;
  private x: number;
  private y: number;
  private mouth: number;
  private reach: number;
  /** Along the wind, on the screen. */
  private dir: { x: number; y: number };
  private blades: Phaser.GameObjects.Graphics;
  private wind: Phaser.GameObjects.Graphics;
  private streaks: Streak[];
  private phase = 0;
  /** 1 running, falling to 0 once jammed. */
  private power = 1;
  private jammed = false;
  /** How far the wind gets now (px): a box stops it. */
  private free: number;
  /** Something is in its wind (for the sound). */
  felt = false;

  constructor(scene: Phaser.Scene, ox: number, oy: number, p: FanPlacement) {
    this.p = p;
    this.x = ox + wx(p.x);
    this.y = oy + wy(p.y);
    this.mouth = wu(p.mouth);
    this.reach = this.free = wu(p.reach);
    this.dir = p.blows === 'up' ? { x: 0, y: -1 } : { x: p.blows === 'left' ? -1 : 1, y: 0 };
    this.wind = scene.add.graphics();
    const n = Math.round((STREAKS * Math.sqrt(this.reach * this.mouth)) + 12);
    this.streaks = Array.from({ length: n }, () => this.streak(Math.random()));
    this.drawHousing(scene);
    this.blades = scene.add.graphics();
    if (p.blows !== 'up') staticRect(scene, this.x, this.y, wu(DEPTH), this.mouth + wu(0.1), 'fan');
  }

  get running() {
    return this.power > 0.05;
  }

  private streak(at: number): Streak {
    return { along: at * this.reach, across: (Math.random() - 0.5) * 0.92, length: 30 + Math.random() * 60, speed: 0.55 + Math.random() * 0.35 };
  }

  /** Where the wind starts: the grille. */
  private get start() {
    const d = this.p.blows === 'up' ? 4 : wu(DEPTH / 2);
    return { x: this.x + this.dir.x * d, y: this.y + this.dir.y * d };
  }

  /** Every frame after the physics step, before the boys' own update. */
  update(deltaMs: number, boys: Boy[], boxes: Crate[]) {
    const dt = Math.min(deltaMs, 50);
    if (this.jammed) this.power = Math.max(0, this.power - dt / 500);
    this.block(boxes.filter((b) => !b.holder).map((b) => b.body));
    this.shade(boxes);
    this.felt = false;
    if (this.power > 0.3) for (const boy of boys) this.blow(boy, dt / 1000);
    this.phase += dt * SPIN * this.power;
    this.draw(dt);
  }

  /** A box in the mouth's way cuts the wind short; one against a side fan jams it. */
  private block(bodies: MBody[]) {
    this.free = this.reach;
    const s = this.start;
    for (const { bounds: b } of bodies) {
      if (this.p.blows === 'up') {
        if (b.max.x < s.x - this.mouth * 0.3 || b.min.x > s.x + this.mouth * 0.3 || b.min.y > s.y) continue;
        this.free = Math.min(this.free, Math.max(0, s.y - b.max.y));
        continue;
      }
      if (b.max.y < s.y - this.mouth / 2 || b.min.y > s.y + this.mouth / 2) continue;
      const gap = this.dir.x < 0 ? s.x - b.max.x : b.min.x - s.x;
      if (gap < -wu(0.3)) continue;
      if (gap < wu(JAM)) this.jammed = true;
      this.free = Math.min(this.free, Math.max(0, gap));
    }
  }

  private blow(boy: Boy, dt: number) {
    if (!boy.alive || !boy.started || boy.isHanging) return;
    const { x, y } = boy.body.position;
    const { bounds } = boy.body;
    const s = this.start;
    if (this.p.blows === 'up') {
      const height = s.y - bounds.max.y;
      if (Math.abs(x - s.x) > this.mouth / 2 || height > this.free || height < -8) return;
      // Weaker near the top, where he hangs in the air.
      const k = Phaser.Math.Clamp((this.reach - height) / wu(UP.fade), 0, 1);
      const want = -mv(UP.speed) * k;
      const vy = boy.body.velocity.y;
      if (vy > want) boy.blowUp(Math.max(want, vy - mv(UP.pull) * dt));
      this.felt = true;
      return;
    }
    const far = this.dir.x < 0 ? s.x - x : x - s.x;
    if (far < 0 || bounds.max.y < s.y - this.mouth / 2 || bounds.min.y > s.y + this.mouth / 2) return;
    // Behind a box, he is out of it only as long as he keeps his middle below its top.
    if (far > this.free && this.free < this.reach && y > this.shadeTop) return;
    if (far > this.reach) return;
    // Fading in over the last stretch, so that he does not run into a wall of it.
    boy.wind += this.dir.x * SIDE_SPEED * Phaser.Math.Clamp((this.reach - far) / wu(0.5), 0, 1);
    this.felt = true;
  }

  /** The top of the box that keeps the wind off (screen y). */
  private shadeTop = -Infinity;
  private shade(boxes: Crate[]) {
    this.shadeTop = Infinity;
    const s = this.start;
    for (const b of boxes) {
      const { min, max } = b.body.bounds;
      const gap = this.dir.x < 0 ? s.x - max.x : min.x - s.x;
      if (Math.abs(gap - this.free) < 2) this.shadeTop = min.y;
    }
  }

  private draw(dt: number) {
    const g = this.wind.clear();
    const s = this.start;
    const across = { x: -this.dir.y, y: this.dir.x };
    if (this.power > 0.05) {
      for (const st of this.streaks) {
        st.along += st.speed * dt * this.power;
        if (st.along - st.length > this.free) Object.assign(st, this.streak(0));
        const from = Math.max(0, st.along - st.length);
        const to = Math.min(this.free, st.along);
        if (to <= from) continue;
        const fade = Math.min(1, (this.reach - from) / (this.reach * 0.35)) * Math.min(1, st.along / 50);
        g.lineStyle(2.5, 0xffffff, 0.3 * fade * this.power);
        const o = st.across * this.mouth;
        g.lineBetween(s.x + this.dir.x * from + across.x * o, s.y + this.dir.y * from + across.y * o, s.x + this.dir.x * to + across.x * o, s.y + this.dir.y * to + across.y * o);
      }
    }
    // The blades seen from the side: they grow and shrink across the mouth as they turn.
    const b = this.blades.clear();
    const inner = this.p.blows === 'up' ? 9 : -10;
    const at = { x: s.x + this.dir.x * inner, y: s.y + this.dir.y * inner };
    for (let i = 0; i < 3; i++) {
      const a = this.phase + (i * Math.PI * 2) / 3;
      const r = Math.sin(a) * this.mouth * 0.44;
      const lit = 0.5 + 0.5 * Math.cos(a);
      b.lineStyle(this.p.blows === 'up' ? 4 : 8, Phaser.Display.Color.GetColor(70 + 90 * lit, 72 + 92 * lit, 80 + 95 * lit), 1);
      b.lineBetween(at.x, at.y, at.x + across.x * r, at.y + across.y * r);
    }
    b.fillStyle(0x0a0a0b).fillCircle(at.x, at.y, this.p.blows === 'up' ? 6 : 11);
    if (this.p.blows === 'up') {
      b.fillStyle(0xff3a1c).fillCircle(this.x + this.mouth / 2 + 8, this.y - 14, 4);
      return;
    }
    // The lamp: on while it runs.
    b.fillStyle(this.jammed ? 0x3a0300 : 0xff3a1c).fillCircle(this.x - this.dir.x * wu(0.12), this.y - this.mouth / 2 + 14, 6);
  }

  private drawHousing(scene: Phaser.Scene) {
    const g = scene.add.graphics().fillStyle(0x000000);
    const m = this.mouth;
    if (this.p.blows === 'up') {
      // A grate in the floor, its rim a little above it.
      const h = 24;
      g.fillPoints([{ x: this.x - m / 2 - 22, y: this.y + 2 }, { x: this.x - m / 2 - 12, y: this.y - h }, { x: this.x - m / 2, y: this.y - h }, { x: this.x - m / 2, y: this.y + 2 }] as Phaser.Math.Vector2[], true);
      g.fillPoints([{ x: this.x + m / 2 + 22, y: this.y + 2 }, { x: this.x + m / 2 + 12, y: this.y - h }, { x: this.x + m / 2, y: this.y - h }, { x: this.x + m / 2, y: this.y + 2 }] as Phaser.Math.Vector2[], true);
      // The dark slot between them, which the blades turn over.
      g.fillStyle(0x2a2a2e).fillRect(this.x - m / 2, this.y - 10, m, 12);
      g.fillStyle(0x000000).fillRect(this.x - m / 2, this.y - 4, m, 6);
      for (let i = 1; i < 6; i++) g.fillRect(this.x - m / 2 + (m * i) / 6 - 2, this.y - 10, 4, 10);
      return;
    }
    const d = wu(DEPTH);
    const [l, t] = [this.x - d / 2, this.y - m / 2 - wu(0.05)];
    const h = m + wu(0.1);
    g.fillRoundedRect(l, t, d, h, 10);
    // The hollow the blades turn in, and the bars over it.
    const front = this.dir.x < 0 ? l : l + d - 22;
    g.fillStyle(0x2a2a2e).fillRect(front, t + 12, 22, h - 24);
    g.fillStyle(0x000000);
    for (let i = 1; i < 6; i++) g.fillRect(front, t + (h * i) / 6 - 2, 22, 4);
    g.fillRect(this.dir.x < 0 ? l : l + d - 4, t, 4, h);
  }
}
