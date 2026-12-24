import Phaser from 'phaser';
import type { Boy } from './Boy';
import { wu, wx, wy } from '../world';

// BlackWhole.prefab: Unity's round sprite (1 unit across) at 1.3, almost black (26, 26, 26),
// with a trigger circle of radius 0.5 (0.65 units).
const SIZE = 1.3;
const COLOR = 0x1a1a1a;

/**
 * BlackWhole.cs: grows in over 1 s (OutSine), then for 2 s draws in a boy who touches it: he
 * glides to its middle and shrinks away (1 s), and the level restarts. Untouched, it shrinks away
 * after the 2 s (1 s, InExpo). Either way onGone runs when it is gone.
 */
export class BlackHole {
  readonly image: Phaser.GameObjects.Arc;
  private active = false;
  private timer?: Phaser.Time.TimerEvent;
  private sucked = false;
  private scene: Phaser.Scene;
  private onGone: (hole: BlackHole, sucked: boolean) => void;

  constructor(
    scene: Phaser.Scene,
    ox: number,
    oy: number,
    x: number,
    y: number,
    onGone: (hole: BlackHole, sucked: boolean) => void,
  ) {
    this.scene = scene;
    this.onGone = onGone;
    this.image = scene.add.circle(ox + wx(x), oy + wy(y), wu(SIZE) / 2, COLOR).setScale(0);
    scene.tweens.add({
      targets: this.image,
      scale: 1,
      duration: 1000,
      ease: 'Sine.easeOut',
      onComplete: () => {
        this.active = true;
        this.timer = scene.time.delayedCall(2000, () => this.shrink());
      },
    });
  }

  /** Half the size it is now, in world units: used to keep the next ones away from it. */
  get radius() {
    return this.image.displayWidth / wu(1) / 2;
  }

  /** Each frame: a boy touching it is drawn in. */
  update(boys: Boy[]) {
    if (!this.active) return;
    const circle = new Phaser.Geom.Circle(this.image.x, this.image.y, wu(SIZE) / 2);
    const boy = boys.find((b) => b.alive && Phaser.Geom.Intersects.CircleToRectangle(circle, b.rect));
    if (!boy) return;
    this.active = false;
    this.sucked = true;
    this.timer?.remove();
    boy.suck(this.image.x, this.image.y, () => this.shrink());
  }

  private shrink() {
    this.active = false;
    this.scene.tweens.add({
      targets: this.image,
      scale: 0,
      duration: 1000,
      ease: 'Expo.easeIn',
      onComplete: () => {
        this.image.destroy();
        this.onGone(this, this.sucked);
      },
    });
  }

  destroy() {
    this.timer?.remove();
    this.scene.tweens.killTweensOf(this.image);
    this.image.destroy();
  }
}
