import Phaser from 'phaser';
import { playSound } from '../audio';
import { type MBody, mv, Query, unitsPerSecond } from '../physics';
import { random } from '../random';
import { wu, wx, wy } from '../world';
import type { Boy } from './Boy';
import { SPIKE_CATEGORY } from './Spike';

// A rope hanging from the ceiling (new in the port, not from Unity). The boy catches it by
// touching it in the air; the arrows rock it, and jump lets go, flinging him on with its speed.
//
// Held, it swings as a pendulum of the length he hangs at, so that it always behaves the same;
// the rope drawn is a chain of points that follows him, its loose end trailing. Nothing in the
// physics engine but the boy himself, who is moved along.

const NODES = 22;
/** Swinging feels right a little faster than under the real gravity (units/s²). */
const SWING_GRAVITY = 12.5;
/** What an arrow adds along the swing, only while it goes that way (units/s²). */
const PUMP = 3;
const DAMPING = 0.12; // 1/s
/** Pumping stops adding near this angle, and the rope never goes past MAX. */
const PUMP_ANGLE = Phaser.Math.DegToRad(50);
const MAX_ANGLE = Phaser.Math.DegToRad(62);
/** Letting go: how much of the swing's speed he keeps, its limit, and the push up (units/s). */
const FLING = { keep: 0.8, maxX: 3.9, maxUp: 3.6, up: 2.7 };
/** He catches it this close (units), and with its end up to this far over his middle. */
const REACH = { x: 0.3, up: 0.45 };
/** His hands stay this far from the very ends. */
const GRIP = { top: 0.7, end: 0.36 };
/** After letting go he cannot catch the same rope for this long (ms): it swings after him. */
const RECATCH_MS = 1000;
/** Bumping into something solid sends it back this fast. */
const BOUNCE = 0.25;
const SUBSTEPS = 4;
/** Units/s. */
const SLIDE_SPEED = 1.8;
/** What a fan's wind adds, to the rope and to the boy on it (units/s²). */
const WIND = 5;
/** The rope closes on his hands over this long, then stays in them (s). */
const TAUT_S = 0.14;
const LOOSE = { gravity: 14, damping: 1.1, breeze: 0.22 };
const LOOK = { width: 7, color: 0x0a0a0b, strand: 0x5a5a62, step: 11 };

export interface RopePlacement {
  x: number;
  /** Where it is tied: the ceiling's underside by default. */
  y?: number;
  length: number;
  /** Caught high up, he slides down to its end. */
  slide?: boolean;
}

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export class Rope {
  private scene: Phaser.Scene;
  private g: Phaser.GameObjects.Graphics;
  private ax: number;
  private ay: number;
  private length: number;
  private nodes: Node[];
  private time = random() * 10;
  /** Who hangs on it. */
  rider?: Boy;
  private slide: boolean;
  /** How far down he holds it (px), the angle (0 down, + right) and its speed. */
  private grip = 0;
  private angle = 0;
  private spin = 0;
  private heldFor = 0;
  private last?: { boy: Boy; at: number };
  /** The wind at a point of the screen: -1 to 1 (LevelScene, from the fans). */
  windAt?: (x: number, y: number) => number;

  constructor(scene: Phaser.Scene, ox: number, oy: number, p: RopePlacement) {
    this.scene = scene;
    this.ax = ox + wx(p.x);
    this.ay = oy + wy(p.y ?? 3.5);
    this.length = wu(p.length);
    this.slide = !!p.slide;
    this.nodes = Array.from({ length: NODES }, (_, i) => ({ x: this.ax, y: this.ay + (this.length * i) / (NODES - 1), vx: 0, vy: 0 }));
    this.g = scene.add.graphics();
    this.draw();
  }

  /** Called every frame after the physics step, before the boys' own update. */
  update(deltaMs: number, boys: Boy[]) {
    const dt = Math.min(deltaMs, 50) / 1000;
    if (this.rider && !this.rider.canHang) this.rider = undefined;
    if (!this.rider) this.tryCatch(boys);
    if (this.rider && this.slide) this.slideDown(dt);
    for (let i = 0; i < SUBSTEPS; i++) this.step(dt / SUBSTEPS);
    const boy = this.rider;
    if (boy) {
      const at = this.holdPoint();
      boy.hangAt(at.x, at.y, this.angle, dt);
      if (boy.takeJump()) this.letGo(boy);
    }
    this.draw();
  }

  private tryCatch(boys: Boy[]) {
    const now = this.scene.time.now;
    for (const boy of boys) {
      if (!boy.canHang || boy.isHanging || boy.isGrounded) continue;
      if (this.last && this.last.boy === boy && now - this.last.at < RECATCH_MS) continue;
      const { x, y } = boy.body.position;
      const n = this.nodes.reduce((a, b) => (Math.abs(b.y - y) < Math.abs(a.y - y) ? b : a));
      if (Math.abs(n.x - x) > wu(REACH.x) || y - n.y > wu(REACH.up) || y < this.ay) continue;
      this.rider = boy;
      this.heldFor = 0;
      this.grip = Phaser.Math.Clamp(Math.hypot(x - this.ax, y - this.ay), wu(GRIP.top), this.length - wu(GRIP.end));
      this.angle = Phaser.Math.Clamp(Math.atan2(n.x - this.ax, n.y - this.ay), -MAX_ANGLE, MAX_ANGLE);
      // His speed along the swing carries over.
      const v = boy.body.velocity;
      const along = v.x * Math.cos(this.angle) - v.y * Math.sin(this.angle);
      this.spin = wu(unitsPerSecond(along)) / this.grip;
      boy.catchRope(n.x >= x ? 1 : -1);
      playSound('rope');
      return;
    }
  }

  /** Further out he swings slower, as anything on a longer string. */
  private slideDown(dt: number) {
    const to = Math.min(this.grip + wu(SLIDE_SPEED) * dt, this.length - wu(GRIP.end));
    if (to <= this.grip) return;
    this.spin *= (this.grip / to) ** 2;
    this.grip = to;
  }

  private letGo(boy: Boy) {
    const speed = (this.spin * this.grip) / wu(1); // units/s along the swing
    const vx = Phaser.Math.Clamp(speed * Math.cos(this.angle) * FLING.keep, -FLING.maxX, FLING.maxX);
    const up = Phaser.Math.Clamp(speed * Math.sin(this.angle) * FLING.keep, 0, FLING.maxUp) + FLING.up;
    this.rider = undefined;
    this.last = { boy, at: this.scene.time.now };
    boy.leaveRope(mv(vx), -mv(up));
    playSound('jump');
  }

  private holdPoint(angle = this.angle) {
    return { x: this.ax + Math.sin(angle) * this.grip, y: this.ay + Math.cos(angle) * this.grip };
  }

  private step(dt: number) {
    if (dt <= 0) return;
    this.time += dt;
    const boy = this.rider;
    const seg = this.length / (NODES - 1);
    let from = 1;
    if (boy) {
      const L = this.grip / wu(1);
      let a = -(SWING_GRAVITY / L) * Math.sin(this.angle) - DAMPING * this.spin;
      const dir = boy.moving;
      if (dir && this.spin * dir > -0.05 && this.angle * dir < PUMP_ANGLE) a += (dir * PUMP * Math.cos(this.angle)) / L;
      const hold = this.holdPoint();
      a += ((this.windAt?.(hold.x, hold.y) ?? 0) * WIND * Math.cos(this.angle)) / L;
      this.spin += a * dt;
      let next = this.angle + this.spin * dt;
      if (Math.abs(next) > MAX_ANGLE) {
        next = Math.sign(next) * MAX_ANGLE;
        this.spin = 0;
      }
      const to = this.holdPoint(next);
      if (this.blocked(boy, to.x, to.y, next)) this.spin *= -BOUNCE;
      else this.angle = next;

      // Up to his hands the rope is taut, bowing back a little as it swings.
      const sin = Math.sin(this.angle);
      const cos = Math.cos(this.angle);
      this.heldFor += dt;
      const ease = Math.min(1, dt / Math.max(dt, TAUT_S - this.heldFor));
      const held = Math.min(NODES - 1, Math.floor(this.grip / seg));
      for (let i = 1; i <= held; i++) {
        const n = this.nodes[i];
        const s = i * seg;
        const bow = -this.spin * wu(0.05) * Math.sin((Math.PI * s) / this.grip);
        const x = n.x + (this.ax + sin * s + cos * bow - n.x) * ease;
        const y = n.y + (this.ay + cos * s - sin * bow - n.y) * ease;
        n.vx = (x - n.x) / dt;
        n.vy = (y - n.y) / dt;
        n.x = x;
        n.y = y;
      }
      from = held + 1;
    }
    // The loose part: points on a string.
    const old = this.nodes.map((n) => ({ x: n.x, y: n.y }));
    const keep = Math.exp(-LOOSE.damping * dt);
    const breeze = wu(LOOSE.breeze) * Math.sin(this.time * 1.3) * (boy ? 0 : 1);
    for (let i = from; i < NODES; i++) {
      const n = this.nodes[i];
      n.vx = (n.vx + (breeze + (this.windAt?.(n.x, n.y) ?? 0) * wu(WIND)) * dt) * keep;
      n.vy = (n.vy + wu(LOOSE.gravity) * dt) * keep;
      n.x += n.vx * dt;
      n.y += n.vy * dt;
    }
    for (let k = 0; k < 12; k++) {
      for (let i = from; i < NODES; i++) {
        const a = this.nodes[i - 1];
        const b = this.nodes[i];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        const fix = (d - seg) / d;
        const wa = i - 1 < from ? 0 : 0.5;
        a.x += dx * fix * wa;
        a.y += dy * fix * wa;
        b.x -= dx * fix * (1 - wa);
        b.y -= dy * fix * (1 - wa);
      }
    }
    for (let i = from; i < NODES; i++) {
      const n = this.nodes[i];
      n.vx = (n.x - old[i].x) / dt;
      n.vy = (n.y - old[i].y) / dt;
    }
  }

  /** Would he be inside something solid there? (Spikes let him in: they kill.) */
  private blocked(boy: Boy, x: number, y: number, angle: number) {
    const from = { ...boy.body.position };
    const depth = () => {
      const solids = (this.scene.matter.world.getAllBodies() as MBody[]).filter(
        (b) => b.isStatic && !b.isSensor && b.collisionFilter.mask !== 0 && b.collisionFilter.category !== SPIKE_CATEGORY,
      );
      return Query.collides(boy.body, solids).reduce((m, c) => Math.max(m, c.depth), 0);
    };
    const was = depth();
    boy.placeOnRope(x, y, angle);
    const now = depth();
    if (now > 1 && now > was) {
      boy.placeBody(from.x, from.y);
      return true;
    }
    return false;
  }

  private draw() {
    const { g, nodes } = this;
    g.clear();
    const curve = new Phaser.Curves.Spline(nodes.map((n) => new Phaser.Math.Vector2(n.x, n.y)));
    const pts = curve.getPoints(NODES * 3);
    g.lineStyle(LOOK.width, LOOK.color).strokePoints(pts, false, false);
    // The twist: short slanting strands all along.
    g.lineStyle(1.6, LOOK.strand);
    let left = LOOK.step;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1];
      const b = pts[i];
      const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const ux = (b.x - a.x) / d;
      const uy = (b.y - a.y) / d;
      for (; left <= d; left += LOOK.step) {
        const x = a.x + ux * left;
        const y = a.y + uy * left;
        const w = LOOK.width / 2 - 1;
        g.lineBetween(x - uy * w - ux * 3, y + ux * w - uy * 3, x + uy * w + ux * 3, y - ux * w + uy * 3);
      }
      left -= d;
    }
    // Tied round a ring in the ceiling; a knot and a frayed end below.
    g.fillStyle(LOOK.color).fillRoundedRect(this.ax - 11, this.ay - 6, 22, 14, 4);
    const end = nodes[NODES - 1];
    const prev = nodes[NODES - 3];
    const a = Math.atan2(end.y - prev.y, end.x - prev.x);
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    g.lineStyle(2.4, LOOK.color);
    for (const s of [-5.5, -2, 2, 5.5]) g.lineBetween(end.x, end.y, end.x + ux * 19 - uy * s, end.y + uy * 19 + ux * s);
    g.fillStyle(LOOK.color).fillCircle(end.x, end.y, 8);
    g.lineStyle(1.6, LOOK.strand).lineBetween(end.x - uy * 5 - ux * 3, end.y + ux * 5 - uy * 3, end.x + uy * 5 + ux * 3, end.y - ux * 5 + uy * 3);
  }
}
