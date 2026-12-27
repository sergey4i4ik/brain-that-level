import Phaser from 'phaser';
import { Body, boundsOf, type MBody, staticRect } from '../physics';
import { wu, wx, wy } from '../world';
import type { WoodName, WoodPlacement } from './wood';
import { addWood } from './wood';

// Scales.prefab: a plank (wood_18 at 2.34 x 1.5) hanging from a cord (2 long, up
// from the plank's centre to a fixed point). Every box resting on it (a MovingObject, landed from
// above) sinks it by `gap`, up to `max` boxes, in 1 s; and slides its target (a wood elsewhere)
// along x by `targetGap` per box at the same time (Scales.MoveToPosition). With `perKg` it is the
// weight that sinks it, not the number of boxes (new in the port, the owner's choice for Level69).

const PLANK = { scale: [2.34, 1.5] as [number, number], body: [1.6686, 0.191, -0.0037, -0.0024] };
/** What it hangs on, new in the port (a plain red strip in Unity): a banded rod sliding out of a sleeve. Sizes in px. */
const CORD = { h: 2, rod: 16, sleeve: 32, sleeveLen: 150, band: 9, bandStep: 36 };
const COLOR = { black: 0x0a0a0a, red: 0xa40f00, bright: 0xe0301a, rodShine: 0x55565a, sleeveShine: 0x3c3c3e };
const MOVE_MS = 1000;
// By weight it goes no quicker than this (units/s): faster, a box would lose touch with it on the way.
const MAX_SPEED = 0.5;
// How close (px) a box's bottom must be to the plank's top to count as resting on it.
const STAND_TOLERANCE = 4;
const SINK_TOLERANCE = 12;

export interface ScalesPlacement {
  x: number;
  y: number;
  /** The wood it moves (Scales.target); none when that is hidden (Level69). */
  target?: [WoodName, WoodPlacement];
  max?: number;
  gap?: number;
  /** Sinks by this much for every kg on it, instead of `gap` per box; as far as `maxSink`. */
  perKg?: number;
  maxSink?: number;
  targetGap?: number;
  /** How far above the plank's centre the cord is fixed (default 2). */
  cord?: number;
}

export class Scales {
  private scene: Phaser.Scene;
  private plank: Phaser.GameObjects.Image;
  private body: MBody;
  private cord: Phaser.GameObjects.Graphics;
  private target?: Phaser.GameObjects.Image;
  private targetBody?: MBody;
  private start: { y: number; targetX: number; top: number };
  private offsets: { plank: number; target: number };
  private count = 0;
  /** By weight: what it carried when it last moved. */
  private carried = 0;
  private perKg?: number;
  private maxSink: number;
  /** The boxes resting right on it (Scales.items). */
  items: MBody[] = [];
  /** Runs once it has moved after its load changed (Scales.onPutChange). */
  onChange?: (s: Scales) => void;
  private max: number;
  private gap: number;
  private targetGap: number;

  constructor(scene: Phaser.Scene, ox: number, oy: number, p: ScalesPlacement) {
    this.scene = scene;
    this.max = p.max ?? 5;
    this.gap = p.gap ?? 0.5;
    this.perKg = p.perKg;
    this.maxSink = p.maxSink ?? 2;
    this.targetGap = p.targetGap ?? 0.15;
    this.cord = scene.add.graphics();
    this.plank = addWood(scene, ox, oy, 'wood_18', { x: p.x, y: p.y, scale: PLANK.scale });
    const [w, h, bx, by] = PLANK.body;
    const [sx, sy] = PLANK.scale;
    this.body = staticRect(scene, this.plank.x + wx(bx * sx), this.plank.y + wy(by * sy), wu(w * sx), wu(h * sy));
    let targetOffset = 0;
    if (p.target) {
      const [tn, tp] = p.target;
      this.target = addWood(scene, ox, oy, tn, tp);
      const [tw, th, tox = 0, toy = 0] = tp.body ?? [0, 0];
      const [tsx, tsy] = (tp.scale ?? [1, 1]).map(Math.abs);
      this.targetBody = staticRect(scene, this.target.x + wx(tox * tsx), this.target.y + wy(toy * tsy), wu(tw * tsx), wu(th * tsy));
      targetOffset = this.targetBody.position.x - this.target.x;
    }
    this.offsets = { plank: this.body.position.y - this.plank.y, target: targetOffset };
    this.start = { y: this.plank.y, targetX: this.target?.x ?? 0, top: this.plank.y - wu(p.cord ?? CORD.h) };
    this.draw();
  }

  /** Called every frame with the boxes that can weigh it down. */
  update(boxes: MBody[]) {
    const top = this.body.bounds.min.y;
    const { min, max } = this.body.bounds;
    this.items = boxes.filter((b) => {
      const r = boundsOf(b);
      const gap = top - r.bottom;
      return gap <= STAND_TOLERANCE && gap >= -SINK_TOLERANCE && r.right > min.x && r.left < max.x && Math.abs(b.velocity.y) < 3;
    });
    const on = this.items.length;
    if (this.perKg !== undefined) {
      const weight = Math.round(this.weight * 10) / 10;
      if (weight === this.carried) return;
      this.carried = weight;
      const y = this.start.y + wu(Math.min(weight * this.perKg, this.maxSink));
      this.moveTo(0, y, Math.max(MOVE_MS, (Math.abs(y - this.plank.y) / wu(MAX_SPEED)) * 1000));
      return;
    }
    if (on !== this.count) {
      this.count = on;
      this.moveTo(Math.min(on, this.max));
    }
  }

  private moveTo(n: number, y = this.start.y + wu(n * this.gap), duration = MOVE_MS) {
    this.scene.tweens.killTweensOf(this.target ? [this.plank, this.target] : [this.plank]);
    this.scene.tweens.add({
      targets: this.plank,
      y,
      duration,
      ease: 'Linear',
      onUpdate: () => {
        Body.setPosition(this.body, { x: this.body.position.x, y: this.plank.y + this.offsets.plank }, true);
        this.draw();
      },
    });
    const target = this.target;
    const targetBody = this.targetBody;
    if (!target || !targetBody) {
      this.scene.time.delayedCall(duration, () => this.onChange?.(this));
      return;
    }
    this.scene.tweens.add({
      targets: target,
      x: this.start.targetX + wu(n * this.targetGap),
      duration: MOVE_MS,
      ease: 'Linear',
      // Without a speed of its own, as in Unity (DOMove on the transform): it slides from under what
      // lies on it, rather than carrying it along. So Level56's ball drops off its left end, onto the button.
      onUpdate: () => Body.setPosition(targetBody, { x: target.x + this.offsets.target, y: targetBody.position.y }, false),
      onComplete: () => this.onChange?.(this),
    });
  }

  /** What the boxes on it weigh together (their masses). */
  get weight() {
    return this.items.reduce((sum, b) => sum + b.mass, 0);
  }

  /** The rod from its fixed top down to the plank's centre (behind the plank). It goes with the plank, bands and all. */
  private draw() {
    const g = this.cord.clear();
    const { x, y } = this.plank;
    const { top } = this.start;
    const half = CORD.rod / 2;
    g.fillStyle(COLOR.black).fillRect(x - half, top, CORD.rod, y - top);
    g.fillStyle(COLOR.rodShine).fillRect(x - half + 3, top, 3, y - top);
    for (let band = y - 44; band > top; band -= CORD.bandStep) {
      g.fillStyle(COLOR.red).fillRect(x - half, band, CORD.rod, CORD.band);
      g.fillStyle(COLOR.bright).fillRect(x - half, band, CORD.rod, 2.5);
    }
    // The sleeve stays where it is, with a collar round its mouth.
    const wide = CORD.sleeve / 2;
    const mouth = top + CORD.sleeveLen;
    g.fillStyle(COLOR.black).fillRect(x - wide, top, CORD.sleeve, CORD.sleeveLen);
    g.fillStyle(COLOR.sleeveShine).fillRect(x - wide + 4, top, 4, CORD.sleeveLen);
    g.fillStyle(COLOR.black).fillRoundedRect(x - wide - 6, mouth - 14, CORD.sleeve + 12, 20, 5);
    g.fillStyle(COLOR.red).fillRect(x - wide - 6, mouth - 6, CORD.sleeve + 12, 4);
    // The foot on the plank.
    const foot = [
      [-34, 0],
      [-15, -26],
      [15, -26],
      [34, 0],
    ].map(([dx, dy]) => new Phaser.Math.Vector2(x + dx, y + dy));
    g.fillStyle(COLOR.black).fillPoints(foot, true);
    g.fillStyle(COLOR.red).fillRect(x - 15, y - 26, 30, 4);
  }
}
