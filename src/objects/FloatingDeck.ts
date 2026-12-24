import Phaser from 'phaser';
import { prefabData } from '../levels/common';
import { Body, boundsOf, type MBody, mv, staticRect } from '../physics';
import { wu, wx, wy } from '../world';
import type { Boy } from './Boy';
import { addWood, type WoodName } from './wood';

// woods/wood_27_floating.prefab (FloatingDeckScript): a plank that glides back and forth between
// two points, carrying the boy when he stands on it. From where it is placed it first goes to
// `to` (taking the share of `duration` that distance needs), then to `from` and back, each way
// taking `duration` seconds, linearly.


export interface FloatingDeckPlacement {
  x: number;
  y: number;
  /** Ends of the run: x (or y when vertical), world units. */
  from: number;
  to: number;
  /** Seconds per full run. */
  duration: number;
  vertical?: boolean;
  wood?: WoodName;
  /** Waits for start() (FloatingDeckScript.autoStart off). */
  autoStart?: boolean;
  /** Not there (hidden, not solid) until it is first started (Level27: SetActive(false)). */
  hidden?: boolean;
  /** A key lying on it (parented to it in Unity), offset from the deck in world units. */
  key?: { dx: number; dy: number };
}

export class FloatingDeck {
  readonly image: Phaser.GameObjects.Image;
  /** How close (px) the boy's feet must be to the top to count as standing on it. */
  static readonly STAND_TOLERANCE = 4;
  /** Once he stands on it, he stays on it within this (px) until he jumps or walks off. */
  static readonly KEEP_TOLERANCE = 24;
  /** How far (px) his feet may be pressed into it and still count as standing on it. */
  static readonly SINK_TOLERANCE = 12;
  /** The boys standing on it last frame. */
  private carrying = new Set<Boy>();
  /** Solid body (Matter). */
  readonly solid: MBody;
  private bodyOffset: { x: number; y: number };
  /** Things that ride along with it (keys lying on it). */
  readonly riders: { move(dx: number, dy: number): void }[] = [];
  private last: { x: number; y: number };
  /** Moving (FloatingDeckScript.wasStarted). */
  started = false;
  private scene: Phaser.Scene;
  private run: { key: 'x' | 'y'; from: number; to: number; ms: number };

  /** (ox, oy): screen position of the world origin. */
  constructor(scene: Phaser.Scene, ox: number, oy: number, p: FloatingDeckPlacement) {
    const name = p.wood ?? 'wood_27';
    const { scale, body } = prefabData(name);
    const [w, h, bx, by] = body;
    this.image = addWood(scene, ox, oy, name, { x: p.x, y: p.y, scale });
    this.bodyOffset = { x: wx(bx * scale[0]), y: wy(by * scale[1]) };
    this.solid = staticRect(scene, this.image.x + this.bodyOffset.x, this.image.y + this.bodyOffset.y, wu(w * scale[0]), wu(h * scale[1]), 'deck');
    this.last = { x: this.image.x, y: this.image.y };

    this.scene = scene;
    const toScreen = (v: number) => (p.vertical ? oy + wy(v) : ox + wx(v));
    this.run = { key: p.vertical ? 'y' : 'x', from: toScreen(p.from), to: toScreen(p.to), ms: p.duration * 1000 };
    if (p.hidden) {
      this.image.setVisible(false);
      this.solid.collisionFilter.mask = 0;
    }
    if (p.autoStart ?? true) this.start();
  }

  /** FloatingDeckScript.StartMove: on to `to` (in the share of the time left), then back and forth. */
  start() {
    const { key, from, to, ms } = this.run;
    this.started = true;
    this.image.setVisible(true);
    this.solid.collisionFilter.mask = 0xffffffff;
    this.scene.tweens.killTweensOf(this.image);
    const tween = (target: number, duration: number, next: () => void) =>
      this.scene.tweens.add({ targets: this.image, [key]: target, duration, ease: 'Linear', onComplete: next });
    const toEnd = (duration: number) => tween(to, duration, () => tween(from, ms, () => toEnd(ms)));
    toEnd((Math.abs(this.image[key] - to) / Math.abs(to - from)) * ms);
  }

  /** FloatingDeckScript.StopMove: stays where it is. */
  stop() {
    this.started = false;
    this.scene.tweens.killTweensOf(this.image);
  }

  toggle() {
    if (this.started) this.stop();
    else this.start();
  }

  /**
   * Called every frame after the boy's update: moves the solid body with the picture (with its
   * velocity, so boxes on it ride along by friction) and carries the boy if he stands on it. In
   * Unity he was parented to the deck: he moves with it, keeps no vertical speed of his own
   * (so it does not toss him when it turns back) and stays on the ground.
   */
  update(boys: Boy[]) {
    const dx = this.image.x - this.last.x;
    const dy = this.image.y - this.last.y;
    for (const r of this.riders) r.move(dx, dy);
    this.last = { x: this.image.x, y: this.image.y };
    Body.setPosition(this.solid, { x: this.image.x + this.bodyOffset.x, y: this.image.y + this.bodyOffset.y }, true);
    for (const boy of boys) this.carry(boy, dx);
  }

  private carry(boy: Boy, dx: number) {
    const on = boy.alive && this.isStandingOn(boy);
    if (on) this.carrying.add(boy);
    else this.carrying.delete(boy);
    if (!on) return;
    boy.onDeck = true;
    // Feet exactly on top (rather than following dy), so he neither sinks in going up nor
    // lifts off going down.
    boy.carry(dx, this.solid.bounds.min.y - boundsOf(boy.body).bottom);
    // Going down he moves with it, so he does not drop behind it and land again every few
    // frames; going up he has no vertical speed of his own (that would read as a jump).
    Body.setVelocity(boy.body, { x: boy.body.velocity.x, y: Math.max(0, this.solid.velocity.y) });
  }

  private isStandingOn(boy: Boy) {
    // Jumping off: moving up faster than the deck ever does.
    if (boy.body.velocity.y < -mv(1.5)) return false;
    const b = boundsOf(boy.body);
    const top = this.solid.bounds.min.y;
    return (
      // Above the top by up to the tolerance, or pressed into it a little (rising, it pushes
      // into his feet before the physics separates them).
      top - b.bottom <= (this.carrying.has(boy) ? FloatingDeck.KEEP_TOLERANCE : FloatingDeck.STAND_TOLERANCE) &&
      b.bottom - top <= FloatingDeck.SINK_TOLERANCE &&
      b.right > this.solid.bounds.min.x &&
      b.left < this.solid.bounds.max.x
    );
  }
}
