import Phaser from 'phaser';
import { Body, type MBody, mv, staticRect } from '../physics';
import { wu, wx, wy } from '../world';
import type { Boy } from './Boy';
import type { Crate } from './Crate';

// A fan (new in the port, not from Unity). One in the floor blows up: the boy floats up its column
// and steers with the arrows. One on the floor blows along it, harder than he can walk; a box
// between them keeps the wind off him, and pushed right up to the fan it jams the blades. Bombs
// are blown along and lifted too, a light box is lifted, and a rope in the wind leans with it.

/** How fast the column carries him up, and how hard it takes hold of him (units/s, units/s²). */
const UP = { speed: 4.4, pull: 24, fade: 0.35 };
/** What the wind along the floor adds to his walking (units/s; he walks at 1.65). */
const SIDE_SPEED = 2.6;
/** A box this near the grille jams it (units). */
const JAM = 0.05;
/** A bomb in the wind along the floor: how fast it gets, and how soon (units/s, units/s²). */
const ROLL = { speed: 2, pull: 7 };
/** Lifted things are drawn to the middle of the column this fast (1/s). */
const CENTRE = 3;
/** With a box lying this near the grate nothing is lifted: what is left of the wind only shook him (units). */
const SHUT = 0.1;
/**
 * A box shuts a grate only when its middle is this near the grate's (units), and keeps it shut until
 * it is off the middle altogether. Until then the fan blows as hard as ever, over the box too; only
 * someone standing beside the box, in a slit narrower than this at the grate's edge, is not lifted:
 * else he could not push it to the middle.
 */
const COVER = { shut: 0.15, open: 0.4, slit: 0.3 };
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
  /** Still at the start: a level action starts it (LevelApi.fans). */
  off?: boolean;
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
  private on: boolean;
  /** How far the wind gets now (px): a box stops it. */
  private free: number;
  /** A floor fan with a box on the middle of its grate. */
  private shut = false;
  /** Boxes lying partly on a floor fan: their sides, and how high over the grate their tops are (px). */
  private covers: { from: number; to: number; top: number }[] = [];
  /** Something is in its wind (for the sound). */
  felt = false;

  constructor(scene: Phaser.Scene, ox: number, oy: number, p: FanPlacement) {
    this.p = p;
    this.on = !p.off;
    if (p.off) this.power = 0;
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

  get isOn() {
    return this.on;
  }

  /** In the slit between a box and the edge of a floor fan's grate, below the box's top. */
  private inSlit(x: number, height: number) {
    const [left, right, slit] = [this.x - this.mouth / 2, this.x + this.mouth / 2, wu(COVER.slit)];
    return this.covers.some((c) => height < c.top && ((x <= c.from && c.from - left < slit) || (x >= c.to && right - c.to < slit)));
  }

  /** Started or stopped (a jammed one stays still). */
  set(on: boolean) {
    this.on = on;
  }

  /** Which way (-1, 0, 1) and how much a side fan blows at this point. */
  pushAt(x: number, y: number) {
    if (this.p.blows === 'up') return 0;
    const s = this.start;
    const far = this.dir.x < 0 ? s.x - x : x - s.x;
    if (far < 0 || far > this.free || Math.abs(y - s.y) > this.mouth / 2) return 0;
    return this.dir.x * this.power;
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
  update(deltaMs: number, boys: Boy[], boxes: Crate[], bombs: MBody[] = []) {
    const dt = Math.min(deltaMs, 50);
    this.power = Phaser.Math.Clamp(this.power + (this.on && !this.jammed ? dt : -dt) / 500, 0, 1);
    const loose = boxes.filter((b) => !b.holder);
    const lifted = this.p.blows === 'up' ? loose.filter((b) => b.placement.light) : [];
    this.block(loose.filter((b) => !lifted.includes(b)).map((b) => b.body));
    this.shade(boxes);
    this.felt = false;
    if (this.power > 0.3) {
      for (const boy of boys) this.blow(boy, dt / 1000);
      for (const body of [...bombs, ...lifted.map((b) => b.body)]) this.carry(body, dt / 1000);
    }
    this.phase += dt * SPIN * this.power;
    this.draw(dt);
  }

  /** A box in the mouth's way cuts the wind short; one against a side fan jams it. */
  private block(bodies: MBody[]) {
    this.free = this.reach;
    this.covers = [];
    const s = this.start;
    const [left, right] = [s.x - this.mouth / 2, s.x + this.mouth / 2];
    let shut = false;
    for (const { bounds: b } of bodies) {
      if (this.p.blows === 'up') {
        if (b.max.x < left || b.min.x > right || b.min.y > s.y) continue;
        const free = Math.max(0, s.y - b.max.y);
        const off = Math.abs((b.min.x + b.max.x) / 2 - s.x);
        if (off < wu(this.shut ? COVER.open : COVER.shut)) {
          this.free = Math.min(this.free, free);
          if (free < wu(SHUT)) shut = true;
        } else {
          this.covers.push({ from: b.min.x, to: b.max.x, top: s.y - b.min.y });
        }
        continue;
      }
      if (b.max.y < s.y - this.mouth / 2 || b.min.y > s.y + this.mouth / 2) continue;
      const gap = this.dir.x < 0 ? s.x - b.max.x : b.min.x - s.x;
      if (gap < -wu(0.3)) continue;
      if (gap < wu(JAM)) this.jammed = true;
      this.free = Math.min(this.free, Math.max(0, gap));
    }
    this.shut = shut;
  }

  /** A bomb or a light box in the wind. */
  private carry(body: MBody, dt: number) {
    if (this.shut) return;
    const { x, y } = body.position;
    const v = body.velocity;
    const s = this.start;
    if (this.p.blows !== 'up') {
      if (this.pushAt(x, y) && v.x * this.dir.x < mv(ROLL.speed)) Body.setVelocity(body, { x: v.x + this.dir.x * mv(ROLL.pull) * dt, y: v.y });
      return;
    }
    const height = s.y - body.bounds.max.y;
    if (Math.abs(x - s.x) > this.mouth / 2 || height > this.free || height < -8) return;
    const want = this.rise(height);
    const vy = v.y > want ? Math.max(want, v.y - mv(UP.pull) * dt) : v.y;
    Body.setVelocity(body, { x: Phaser.Math.Linear(v.x, ((s.x - x) * CENTRE) / 60, Math.min(1, dt * 6)), y: vy });
  }

  /** How fast it carries things up at this height (px per step, negative): weaker near the top, where they hang in the air. */
  private rise(height: number) {
    return -mv(UP.speed) * Phaser.Math.Clamp((this.reach - height) / wu(UP.fade), 0, 1);
  }

  private blow(boy: Boy, dt: number) {
    if (!boy.alive || !boy.started || boy.isHanging || this.shut) return;
    const { x, y } = boy.body.position;
    const { bounds } = boy.body;
    const s = this.start;
    if (this.p.blows === 'up') {
      const height = s.y - bounds.max.y;
      if (Math.abs(x - s.x) > this.mouth / 2 || height > this.free || height < -8 || this.inSlit(x, height)) return;
      const want = this.rise(height);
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
        // Not in front of a box lying in the way: over it.
        const at = s.x + across.x * st.across * this.mouth;
        const box = this.covers.find((c) => at > c.from && at < c.to);
        const from = Math.max(box?.top ?? 0, st.along - st.length);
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
      b.fillStyle(this.on ? 0xff3a1c : 0x3a0300).fillCircle(this.x + this.mouth / 2 + 8, this.y - 14, 4);
      return;
    }
    // The lamp: on while it runs.
    b.fillStyle(this.jammed || !this.on ? 0x3a0300 : 0xff3a1c).fillCircle(this.x - this.dir.x * wu(0.12), this.y - this.mouth / 2 + 14, 6);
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
