import Phaser from 'phaser';
import { Body, boundsOf, type MBody, staticRect } from '../physics';
import { wu, wx, wy } from '../world';
import type { WoodName, WoodPlacement } from './wood';
import { addWood } from './wood';

// Scales.prefab: a plank (wood_18 at 2.34 x 1.5) hanging from a red cord (0.2 wide, 2 long, up
// from the plank's centre to a fixed point). Every box resting on it (a MovingObject, landed from
// above) sinks it by `gap`, up to `max` boxes, in 1 s; and slides its target (a wood elsewhere)
// along x by `targetGap` per box at the same time (Scales.MoveToPosition).

const PLANK = { scale: [2.34, 1.5] as [number, number], body: [1.6686, 0.191, -0.0037, -0.0024] };
const CORD = { w: 0.2, h: 2, color: 0x9e0d00 };
const MOVE_MS = 1000;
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
  /** The boxes resting right on it (Scales.items). */
  items: MBody[] = [];
  /** Runs 1 s after its load changed, once it has moved (Scales.onPutChange). */
  onChange?: (s: Scales) => void;
  private max: number;
  private gap: number;
  private targetGap: number;

  constructor(scene: Phaser.Scene, ox: number, oy: number, p: ScalesPlacement) {
    this.scene = scene;
    this.max = p.max ?? 5;
    this.gap = p.gap ?? 0.5;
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
    if (on !== this.count) {
      this.count = on;
      this.moveTo(Math.min(on, this.max));
    }
  }

  private moveTo(n: number) {
    this.scene.tweens.killTweensOf(this.target ? [this.plank, this.target] : [this.plank]);
    this.scene.tweens.add({
      targets: this.plank,
      y: this.start.y + wu(n * this.gap),
      duration: MOVE_MS,
      ease: 'Linear',
      onUpdate: () => {
        Body.setPosition(this.body, { x: this.body.position.x, y: this.plank.y + this.offsets.plank }, true);
        this.draw();
      },
    });
    const target = this.target;
    const targetBody = this.targetBody;
    if (!target || !targetBody) {
      this.scene.time.delayedCall(MOVE_MS, () => this.onChange?.(this));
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

  /** The cord from its fixed top down to the plank's centre (behind the plank). */
  /** What the boxes on it weigh together (their masses). */
  get weight() {
    return this.items.reduce((sum, b) => sum + b.mass, 0);
  }

  private draw() {
    this.cord.clear().fillStyle(CORD.color).fillRect(this.plank.x - wu(CORD.w) / 2, this.start.top, wu(CORD.w), this.plank.y - this.start.top);
  }
}
