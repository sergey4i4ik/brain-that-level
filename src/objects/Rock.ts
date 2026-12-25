import type Phaser from 'phaser';
import { wu } from '../world';

/**
 * The room's black frame made to look like rock: chipped edges, stones and hollows in the floor.
 * All drawn in code and only a picture: the solid walls and floor stay straight, and the boy's
 * picture sinks into a hollow as he walks over it (Boy.dipAt).
 */
export interface RockPlacement {
  /** Picks the shapes: the same number always gives the same rock. */
  seed: number;
  /** The ceiling as even as the floor: somebody walks on it. */
  evenCeiling?: boolean;
  /** Stones lying on the floor: [x, width, height], world units. */
  stones?: [number, number, number][];
  /** Hollows in the floor: [x, width, depth], world units. */
  hollows?: [number, number, number][];
}

type Point = { x: number; y: number };
/** Screen px: the left, top, right and bottom sides. */
export interface Box {
  l: number;
  t: number;
  r: number;
  b: number;
}

/** How far (px) the rock sticks out of a wall or the ceiling, at most. */
const ROUGH = 20;
/** The same for the floor, where his feet stay in sight. */
const ROUGH_FLOOR = 6;
/** And for the low walls of the way in and the way out, shorter than LOW_WALL px. */
const ROUGH_LOW = 8;
const LOW_WALL = 500;
/** Length of one chip along the edge, px. */
const CHIP = [16, 62] as const;
/** The edge runs down to nothing this far (px) from a hollow or from a thing fixed to it. */
const SOFT = 40;
/** Gaps shorter than this (px) between two parts of the frame are no edge. */
const MIN_EDGE = 12;

/** Mulberry32: random numbers that repeat for the same seed. */
function randomFrom(seed: number) {
  let a = seed * 0x9e3779b1;
  const next = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return (from: number, to: number) => from + (to - from) * next();
}

/** What is left of [from, to] outside the given intervals. */
function cut(from: number, to: number, holes: [number, number][]): [number, number][] {
  const left: [number, number][] = [];
  let at = from;
  for (const [a, b] of [...holes].sort((p, q) => p[0] - q[0])) {
    if (b <= at) continue;
    if (a >= to) break;
    if (a > at) left.push([at, a]);
    at = Math.max(at, b);
  }
  if (at < to) left.push([at, to]);
  return left.filter(([a, b]) => b - a >= MIN_EDGE);
}

export class Rock {
  /** Outlines of the hollows, left to right. */
  private hollows: Point[][];
  private random: (from: number, to: number) => number;
  private graphics: Phaser.GameObjects.Graphics;
  private behind: Phaser.GameObjects.Graphics;
  private floors: Box[];
  private things: Box[];
  private ceilingRough: number;

  /**
   * (graphics) draws in black, (behind) too, but behind the boys: the chips on walls and
   * ceilings, so that a boy standing by a wall is not cut into; (toX) turns world x into screen px; (boxes) are the frame's parts
   * in every room, the floors among them; (things) are what must not be hidden: levers, guns and
   * spikes on the walls keep a flat edge around them.
   */
  constructor(graphics: Phaser.GameObjects.Graphics, behind: Phaser.GameObjects.Graphics, place: RockPlacement, boxes: Box[], floors: Box[], things: Box[], toX: (x: number) => number) {
    this.graphics = graphics;
    this.behind = behind;
    this.floors = floors;
    this.things = things;
    this.ceilingRough = place.evenCeiling ? ROUGH_FLOOR : ROUGH;
    this.random = randomFrom(place.seed);
    this.hollows = (place.hollows ?? []).map(([x, w, d]) => this.hollow(toX(x), wu(w), wu(d))).sort((a, b) => a[0].x - b[0].x);

    for (const box of boxes) {
      if (floors.includes(box)) this.drawFloor(box);
      else graphics.fillRect(box.l, box.t, box.r - box.l, box.b - box.t);
    }
    for (const box of boxes) this.roughen(box, boxes.filter((o) => o !== box));
    for (const [x, w, h] of place.stones ?? []) this.stone(toX(x), wu(w), wu(h));
  }

  /** How deep (px) the floor is at this screen x; 0 outside the hollows. */
  depthAt(x: number): number {
    for (const points of this.hollows) {
      const i = points.findIndex((p) => p.x > x);
      if (i <= 0) continue;
      const [a, b] = [points[i - 1], points[i]];
      return a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x) - points[0].y;
    }
    return 0;
  }

  /** Feet at this point of the screen are on the floor. */
  onFloor(x: number, y: number): boolean {
    return this.floors.some((f) => x >= f.l && x <= f.r && Math.abs(y - f.t) < 5);
  }

  /** The top of the floor at this screen x. */
  private floorTop(x: number): number {
    return (this.floors.find((f) => x >= f.l && x <= f.r) ?? this.floors[0])?.t ?? 0;
  }

  private hollow(x: number, w: number, d: number): Point[] {
    const n = 8;
    const top = this.floorTop(x);
    return Array.from({ length: n + 1 }, (_, i) => ({
      x: x - w / 2 + (w * i) / n,
      y: top + (i === 0 || i === n ? 0 : d * Math.sin((Math.PI * i) / n) ** 0.8 * this.random(0.88, 1.05)),
    }));
  }

  /** The floor, its top going down into the hollows. */
  private drawFloor({ l, t, r, b }: Box) {
    const hollows = this.hollows.filter((p) => p[0].x > l && p[0].x < r).flat();
    this.graphics.fillPoints([{ x: l, y: t }, ...hollows, { x: r, y: t }, { x: r, y: b }, { x: l, y: b }] as Phaser.Math.Vector2[], true);
  }

  /** Chips along the sides of a part that face the room (not covered by the other parts). */
  private roughen(box: Box, others: Box[]) {
    const { l, t, r, b } = box;
    const low = (top: number, bottom: number) => (bottom - top < LOW_WALL && this.floors.some((f) => Math.abs(bottom - f.t) < 10) ? ROUGH_LOW : ROUGH);
    const column = (x: number): [number, number][] => others.filter((o) => o.l < x && o.r > x).map((o) => [o.t, o.b]);
    const row = (y: number): [number, number][] => others.filter((o) => o.t < y && o.b > y).map((o) => [o.l, o.r]);
    if (this.floors.includes(box)) {
      const hollows = this.hollows.map((p): [number, number] => [p[0].x, p[p.length - 1].x]);
      for (const [a, z] of cut(l, r, [...row(t - 1), ...hollows])) this.chips(a, t, z, t, 0, -1, ROUGH_FLOOR, true);
      return;
    }
    for (const [a, z] of cut(t, b, column(r + 1))) this.chips(r, a, r, z, 1, 0, low(a, z));
    for (const [a, z] of cut(t, b, column(l - 1))) this.chips(l, a, l, z, -1, 0, low(a, z));
    for (const [a, z] of cut(l, r, row(b + 1))) this.chips(a, b, z, b, 0, 1, this.ceilingRough);
    for (const [a, z] of cut(l, r, row(t - 1))) this.chips(a, t, z, t, 0, -1, ROUGH_FLOOR);
  }

  /** A chipped strip from (ax, ay) to (bx, by), sticking out along (nx, ny) by up to `rough` px. */
  private chips(ax: number, ay: number, bx: number, by: number, nx: number, ny: number, rough: number, soft = false) {
    const { random } = this;
    const len = Math.hypot(bx - ax, by - ay);
    const at = (s: number, out: number): Point => ({
      x: ax + ((bx - ax) * s) / len + nx * out,
      y: ay + ((by - ay) * s) / len + ny * out,
    });
    // Things fixed to this edge, as stretches along it.
    const flat = this.things
      .filter((o) => (nx ? o.l < ax + ROUGH && o.r > ax - ROUGH : o.t < ay + ROUGH && o.b > ay - ROUGH))
      .map((o): [number, number] => (nx ? [o.t - ay, o.b - ay] : [o.l - ax, o.r - ax]));
    const height = (s: number) => {
      let k = soft ? Math.min(1, s / SOFT, (len - s) / SOFT) : 1;
      for (const [a, z] of flat) k = Math.min(k, Math.max(0, a - s, s - z) / SOFT);
      return rough * random(0.1, 1) * k;
    };
    const points = [at(0, -2)];
    let s = 0;
    let out = height(0);
    points.push(at(0, out));
    while (s < len) {
      const step = Math.min(len - s, random(...CHIP));
      const next = height(s + step);
      // A sharp ledge right after the last point, or a plain slope.
      if (random(0, 1) < 0.55) points.push(at(s + step * random(0.08, 0.3), next * 0.85 + out * 0.15));
      s += step;
      out = next;
      points.push(at(s, out));
    }
    points.push(at(len, -2));
    (soft ? this.graphics : this.behind).fillPoints(points as Phaser.Math.Vector2[], true);
  }

  /** A stone half sunk in the floor. */
  private stone(x: number, w: number, h: number) {
    const n = 7;
    const top = this.floorTop(x);
    const points: Point[] = Array.from({ length: n + 1 }, (_, i) => {
      const a = Math.PI * (1 - i / n);
      const k = this.random(0.86, 1.1);
      const end = i === 0 || i === n;
      return { x: x + ((Math.cos(a) * w) / 2) * k, y: top + (end ? 3 : 1 - Math.sin(a) ** 0.7 * h * k) };
    });
    this.graphics.fillPoints(points as Phaser.Math.Vector2[], true);
  }
}
