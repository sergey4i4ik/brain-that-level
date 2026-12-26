import Phaser from 'phaser';
import { Body, type MBody, staticPolygon, staticRect } from '../physics';
import { wu, wx, wy } from '../world';
import type { Crate } from './Crate';

// Light and mirrors (new in the port, not from Unity). A beam is a laser that goes on until
// something solid stops it, turning at every mirror on its way; it kills like the other lasers.
// Falling on a receiver for a moment, it sets it off.

/** Half a mirror's length, on a rod and in a box (units). */
const MIRROR = { half: 0.32, boxHalf: 0.3, thick: 0.075 };
/** A quick turn that stops dead, with no swing past: the light must not be seen wavering. */
const TURN_MS = 220;
const MAX_BOUNCES = 12;
const BEAM = { thick: 0.0225, color: 0x9f0f00, glow: 0xff2a12, core: 0xff7a5a };
const GROW_MS = 300;
/** Switched off, it stays to be seen this long before it goes, harmless already. */
const LINGER_MS = 450;
/** The opening in a mirror box's top and right side, half its width (units). */
const OPENING = 0.21;
/** The eye, and the plate it sits in: light anywhere on the plate counts. */
const RECEIVER = { eye: 0.13, plate: 0.25, chargeMs: 300 };
/** Rod mirrors' stand: half its width at the mirror and where it is fixed (units). */
const STAND = { top: 0.045, foot: 0.17, footH: 0.12 };

export function preloadOptics(load: Phaser.Loader.LoaderPlugin) {
  load.svg('mirror-box', 'assets/objects/mirror-box.svg', { scale: 3 });
}

export interface MirrorPlacement {
  x: number;
  y: number;
  /** The mirror's line in degrees, counter-clockwise from lying flat: 45 is "/", -45 is "\". */
  angle: number;
  /** What it is fixed to: a rod up to the ceiling or down to the floor. */
  rod: 'ceiling' | 'floor';
}

export interface BeamPlacement {
  x: number;
  y: number;
  /** Where it shoots, degrees counter-clockwise from straight up (as Laser). */
  angle: number;
}

export interface ReceiverPlacement<A = unknown> {
  x: number;
  y: number;
  /** The way it looks out from its wall, degrees counter-clockwise from straight up. */
  angle: number;
  action: A;
}

interface Point {
  x: number;
  y: number;
}

/** How far along the ray (from, dir) the segment a-b is, or Infinity. */
function hit(from: Point, dir: Point, a: Point, b: Point) {
  const ex = b.x - a.x;
  const ey = b.y - a.y;
  const den = dir.x * ey - dir.y * ex;
  if (Math.abs(den) < 1e-9) return Infinity;
  const t = ((a.x - from.x) * ey - (a.y - from.y) * ex) / den;
  const s = ((a.x - from.x) * dir.y - (a.y - from.y) * dir.x) / den;
  return t > 0.01 && s >= 0 && s <= 1 ? t : Infinity;
}

const dirOf = (degrees: number): Point => {
  const a = Phaser.Math.DegToRad(degrees);
  return { x: -Math.sin(a), y: -Math.cos(a) };
};

/** A mirror on a rod (solid, both of them), or the one inside a box, which goes with it. */
export class Mirror {
  private scene: Phaser.Scene;
  private g: Phaser.GameObjects.Graphics;
  private crate?: Crate;
  /** The plate of one on a rod. */
  private body?: MBody;
  private half: number;
  /** Screen angle (clockwise, rad). */
  private angle: number;

  constructor(scene: Phaser.Scene, ox: number, oy: number, at: MirrorPlacement | Crate) {
    this.scene = scene;
    if ('body' in at) {
      this.crate = at;
      this.half = wu(MIRROR.boxHalf);
      this.angle = Math.PI / 4;
      this.g = scene.add.graphics();
    } else {
      const x = ox + wx(at.x);
      const y = oy + wy(at.y);
      this.half = wu(MIRROR.half);
      this.angle = -Phaser.Math.DegToRad(at.angle);
      const end = at.rod === 'ceiling' ? oy + wy(3.52) : oy + wy(-2.48);
      // The stand, widening to a foot where it is fixed.
      const up = end < y ? -1 : 1;
      const [a, b, h] = [wu(STAND.top), wu(STAND.foot), wu(STAND.footH)];
      const stand = [{ x: x - a, y }, { x: x + a, y }, { x: x + a * 1.3, y: end - up * h }, { x: x + b, y: end }, { x: x - b, y: end }, { x: x - a * 1.3, y: end - up * h }];
      scene.add.graphics().fillStyle(0x000000).fillPoints(stand as Phaser.Math.Vector2[], true);
      staticPolygon(scene, [stand[0], stand[1], stand[3], stand[4]], 'mirror');
      this.body = staticRect(scene, x, y, this.half * 2 + 4, wu(MIRROR.thick) + 4, 'mirror');
      this.g = scene.add.graphics({ x, y });
    }
    this.draw(!this.crate);
    this.update();
  }

  /** Turned a quarter, the other way next time. */
  turn() {
    const to = this.angle > 0 ? this.angle - Math.PI / 2 : this.angle + Math.PI / 2;
    this.scene.tweens.add({ targets: this, angle: to, duration: TURN_MS, ease: 'Quad.easeIn', onUpdate: () => this.update() });
  }

  update() {
    if (this.crate) {
      const { image } = this.crate;
      this.g.setPosition(image.x, image.y).setRotation(image.rotation + this.angle).setVisible(!this.crate.holder);
    } else {
      this.g.setRotation(this.angle);
      if (this.body && this.body.angle !== this.angle) Body.setAngle(this.body, this.angle);
    }
  }

  /** Its two ends on the screen. */
  get ends(): [Point, Point] {
    const { x, y, rotation } = this.g;
    const dx = Math.cos(rotation) * this.half;
    const dy = Math.sin(rotation) * this.half;
    return [{ x: x - dx, y: y - dy }, { x: x + dx, y: y + dy }];
  }

  private draw(axle: boolean) {
    const h = this.half;
    const t = wu(MIRROR.thick) / 2;
    this.g.fillStyle(0x0a0a0b).fillRoundedRect(-h - 2, -t - 2, h * 2 + 4, t * 2 + 4, 4);
    this.g.fillStyle(0xb9c6d0).fillRoundedRect(-h, -t, h * 2, t * 2, 3);
    this.g.fillStyle(0xffffff, 0.85).fillRect(-h + 4, -t + 1.5, h * 2 - 8, 2.5);
    this.g.fillStyle(0x7d8a94).fillRect(-h + 4, t - 3, h * 2 - 8, 2);
    if (axle) this.g.fillStyle(0x0a0a0b).fillCircle(0, 0, 6.5);
  }
}

/** An eye on a wall that the light has to reach. */
export class Receiver {
  readonly x: number;
  readonly y: number;
  private dir: Point;
  private g: Phaser.GameObjects.Graphics;
  private charge = 0;
  private done = false;
  private onLit: () => void;

  constructor(scene: Phaser.Scene, ox: number, oy: number, p: ReceiverPlacement, onLit: () => void) {
    this.x = ox + wx(p.x);
    this.y = oy + wy(p.y);
    this.dir = dirOf(p.angle);
    this.onLit = onLit;
    // Over the frame's rough edge (depth 1).
    this.g = scene.add.graphics({ x: this.x, y: this.y }).setRotation(Math.atan2(this.dir.y, this.dir.x)).setDepth(1);
    this.draw();
  }

  /** Its face, across the way it looks. */
  get ends(): [Point, Point] {
    const d = wu(0.1);
    const c = { x: this.x + this.dir.x * d, y: this.y + this.dir.y * d };
    const r = wu(RECEIVER.plate);
    return [{ x: c.x - this.dir.y * r, y: c.y + this.dir.x * r }, { x: c.x + this.dir.y * r, y: c.y - this.dir.x * r }];
  }

  update(deltaMs: number, lit: boolean) {
    if (this.done) return;
    this.charge = Phaser.Math.Clamp(this.charge + (lit ? deltaMs : -deltaMs) / RECEIVER.chargeMs, 0, 1);
    this.draw();
    if (this.charge < 1) return;
    this.done = true;
    this.onLit();
  }

  private draw() {
    const { g, charge } = this;
    const r = wu(RECEIVER.eye);
    const plate = wu(RECEIVER.plate);
    g.clear();
    // The socket on the wall, then the red eye.
    g.fillStyle(0x000000).fillRoundedRect(-wu(0.3), -plate, wu(0.37), plate * 2, 8);
    g.slice(wu(0.05), 0, r * 1.35, -Math.PI / 2, Math.PI / 2, false).fillPath();
    const mix = Phaser.Display.Color.Interpolate.ColorWithColor(new Phaser.Display.Color(74, 6, 0), new Phaser.Display.Color(255, 60, 30), 1, charge);
    g.fillStyle(Phaser.Display.Color.GetColor(mix.r, mix.g, mix.b));
    g.slice(wu(0.07), 0, r, -Math.PI / 2, Math.PI / 2, false).fillPath();
    g.fillStyle(0xffffff, 0.3 + 0.6 * charge).fillEllipse(wu(0.07) + r * 0.3, -r * 0.28, r * 0.18, r * 0.28);
  }
}

/** A laser that bounces off mirrors. */
export class Beam {
  private scene: Phaser.Scene;
  private from: Point;
  private dir: Point;
  private glow: Phaser.GameObjects.Graphics;
  private line: Phaser.GameObjects.Graphics;
  private path: Point[] = [];
  /** How much of its whole way is out (it grows from the emitter, and goes back into it). */
  private out = { k: 0 };
  private deadly = true;
  /** The receiver it falls on now. */
  target?: Receiver;
  /** The body it ends at now (a bomb, for one). */
  struck?: MBody;

  constructor(scene: Phaser.Scene, ox: number, oy: number, p: BeamPlacement) {
    this.scene = scene;
    this.dir = dirOf(p.angle);
    this.from = { x: ox + wx(p.x), y: oy + wy(p.y) };
    this.glow = scene.add.graphics().setBlendMode(Phaser.BlendModes.ADD);
    this.line = scene.add.graphics();
    const s = wu(0.15);
    scene.add
      .graphics(this.from)
      .setRotation(Math.atan2(this.dir.y, this.dir.x) + Math.PI / 2)
      .fillStyle(0x000000)
      .fillRoundedRect(-s, -s * 0.2, s * 2, s * 1.4, 5)
      .fillStyle(0xb20045)
      .fillTriangle(0, -s * 0.75, s / 2, s * 0.3, -s / 2, s * 0.3);
    this.set(1, 'Quad.easeIn');
  }

  /** Shining (not switched off). */
  get on() {
    return this.deadly;
  }

  off() {
    this.deadly = false;
    this.set(0, 'Quad.easeOut', LINGER_MS);
  }

  private set(k: number, ease: string, delay = 0) {
    this.scene.tweens.killTweensOf(this.out);
    this.scene.tweens.add({ targets: this.out, k, duration: GROW_MS, ease, delay });
  }

  /** Every frame after the physics step and the boxes. */
  update(mirrors: Mirror[], receivers: Receiver[], boxes: Crate[]) {
    this.target = this.struck = undefined;
    this.path = [this.from];
    if (this.out.k > 0) this.trace(mirrors, receivers, boxes);
    this.cutTo(this.out.k);
    this.draw();
  }

  private trace(mirrors: Mirror[], receivers: Receiver[], boxes: Crate[]) {
    const mirrorBoxes = boxes.filter((b) => b.placement.mirror && !b.holder);
    const solid = (this.scene.matter.world.getAllBodies() as MBody[]).filter(
      (b) => !b.isSensor && b.collisionFilter.mask !== 0 && b.label !== 'boy' && b.label !== 'arrow' && b.label !== 'mirror' && !mirrorBoxes.some((m) => m.body === b),
    );
    let at = this.from;
    let dir = this.dir;
    let last: Mirror | undefined;
    for (let i = 0; i < MAX_BOUNCES; i++) {
      let t = 3000;
      let mirror: Mirror | undefined;
      let receiver: Receiver | undefined;
      let struck: MBody | undefined;
      const stop = (d: number) => {
        if (d >= t) return false;
        t = d;
        mirror = receiver = struck = undefined;
        return true;
      };
      for (const body of solid)
        for (const part of body.parts.length > 1 ? body.parts.slice(1) : body.parts) {
          const v = part.vertices;
          if (!v) continue;
          for (let j = 0; j < v.length; j++) if (stop(hit(at, dir, v[j], v[(j + 1) % v.length]))) struck = body;
        }
      for (const box of mirrorBoxes) for (const [a, b] of this.wallsOf(box)) stop(hit(at, dir, a, b));
      for (const r of receivers) if (stop(hit(at, dir, ...r.ends))) receiver = r;
      for (const m of mirrors) if (m !== last && stop(hit(at, dir, ...m.ends))) mirror = m;
      at = { x: at.x + dir.x * t, y: at.y + dir.y * t };
      this.path.push(at);
      if (!mirror) {
        this.target = receiver;
        this.struck = struck;
        return;
      }
      last = mirror;
      const [a, b] = last.ends;
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      const m = { x: (b.x - a.x) / len, y: (b.y - a.y) / len };
      const along = dir.x * m.x + dir.y * m.y;
      dir = { x: 2 * along * m.x - dir.x, y: 2 * along * m.y - dir.y };
    }
  }

  /** A mirror box's sides, without the openings at the top and on the right. */
  private wallsOf(box: Crate): [Point, Point][] {
    const { x, y, rotation, displayWidth: w, displayHeight: h } = box.image;
    const cos = Math.cos(rotation);
    const sin = Math.sin(rotation);
    const p = (dx: number, dy: number): Point => ({ x: x + dx * cos - dy * sin, y: y + dx * sin + dy * cos });
    const [r, b, o] = [w / 2, h / 2, wu(OPENING)];
    return [
      [p(-r, -b), p(-r, b)],
      [p(-r, b), p(r, b)],
      [p(-r, -b), p(-o, -b)],
      [p(o, -b), p(r, -b)],
      [p(r, -b), p(r, -o)],
      [p(r, o), p(r, b)],
    ];
  }

  /** Leaves this part of the way, from the start. */
  private cutTo(k: number) {
    if (k >= 1) return;
    this.target = this.struck = undefined;
    const steps = this.path.slice(1).map((p, i) => Math.hypot(p.x - this.path[i].x, p.y - this.path[i].y));
    let left = steps.reduce((a, b) => a + b, 0) * k;
    for (let i = 0; i < steps.length; i++) {
      if (left >= steps[i]) {
        left -= steps[i];
        continue;
      }
      const [a, b] = [this.path[i], this.path[i + 1]];
      const f = left / (steps[i] || 1);
      this.path.length = i + 1;
      this.path.push({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f });
      return;
    }
  }

  private draw() {
    this.glow.clear();
    this.line.clear();
    if (this.out.k <= 0) return;
    const t = wu(BEAM.thick);
    const stroke = (g: Phaser.GameObjects.Graphics, width: number, color: number, alpha: number) => {
      g.lineStyle(width, color, alpha);
      for (let i = 1; i < this.path.length; i++) g.lineBetween(this.path[i - 1].x, this.path[i - 1].y, this.path[i].x, this.path[i].y);
    };
    stroke(this.glow, t * 4, BEAM.glow, 0.18);
    stroke(this.line, t, BEAM.color, 1);
    stroke(this.line, t * 0.35, BEAM.core, 0.9);
    // Where it turns or ends, a small flare (not on the eye, which lights up itself).
    for (const p of this.path.slice(1, this.target ? -1 : undefined)) this.glow.fillStyle(BEAM.glow, 0.35).fillCircle(p.x, p.y, t * 2.2);
  }

  /** Does it cross this line (a rope)? */
  crosses(a: Point, b: Point) {
    if (!this.deadly || this.out.k <= 0) return false;
    const line = new Phaser.Geom.Line(a.x, a.y, b.x, b.y);
    return this.path.some((p, i) => i > 0 && Phaser.Geom.Intersects.LineToLine(line, new Phaser.Geom.Line(this.path[i - 1].x, this.path[i - 1].y, p.x, p.y)));
  }

  touches(rect: Phaser.Geom.Rectangle) {
    if (!this.deadly || this.out.k <= 0) return false;
    const line = new Phaser.Geom.Line();
    return this.path.some((p, i) => i > 0 && Phaser.Geom.Intersects.LineToRectangle(line.setTo(this.path[i - 1].x, this.path[i - 1].y, p.x, p.y), rect));
  }
}
