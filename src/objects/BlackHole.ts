import Phaser from 'phaser';
import type { Boy } from './Boy';
import { wu, wx, wy } from '../world';

// BlackWhole.prefab: Unity's round sprite (1 unit across) at 1.3, with a trigger circle of radius
// 0.5 (0.65 units). Almost black all over there; here pitch black in the middle and going over to
// the room's grey at the edge, and 13% larger (the owner's choice). The picture is as large as the trigger.
const SIZE = 1.47;
const TEXTURE = 'black-hole';
/** [distance from the middle 0..1, grey, opacity]. */
const SHADES: [number, number, number][] = [
  [0, 0, 1],
  [0.38, 0, 1],
  [0.55, 14, 0.97],
  [0.72, 40, 0.86],
  [0.86, 72, 0.6],
  [0.95, 96, 0.26],
  [1, 110, 0],
];

function texture(scene: Phaser.Scene) {
  if (!scene.textures.exists(TEXTURE)) {
    const size = Math.round(wu(SIZE));
    const canvas = scene.textures.createCanvas(TEXTURE, size, size)!;
    const ctx = canvas.getContext();
    const r = size / 2;
    const shade = ctx.createRadialGradient(r, r, 0, r, r, r);
    for (const [at, grey, alpha] of SHADES) shade.addColorStop(at, `rgba(${grey},${grey},${grey},${alpha})`);
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, size, size);
    canvas.refresh();
  }
  return TEXTURE;
}

/**
 * BlackWhole.cs: grows in over 1 s (OutSine), then for 2 s draws in a boy who touches it: he
 * glides to its middle and shrinks away (1 s), and the level restarts. Untouched, it shrinks away
 * after the 2 s (1 s, InExpo). Either way onGone runs when it is gone.
 */
export class BlackHole {
  readonly image: Phaser.GameObjects.Image;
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
    this.image = scene.add.image(ox + wx(x), oy + wy(y), texture(scene)).setScale(0);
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
    const boy = boys.find((b) => b.alive && !b.draggedBy && Phaser.Geom.Intersects.CircleToRectangle(circle, b.rect));
    if (!boy) return;
    this.active = false;
    this.sucked = true;
    this.timer?.remove();
    boy.suck(this.image.x, this.image.y, () => this.shrink());
  }

  /** Closes early, harmless at once (not once it has caught him). */
  close() {
    if (this.sucked) return;
    this.timer?.remove();
    this.scene.tweens.killTweensOf(this.image);
    this.shrink(400);
  }

  private shrink(duration = 1000) {
    this.active = false;
    this.scene.tweens.add({
      targets: this.image,
      scale: 0,
      duration,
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
