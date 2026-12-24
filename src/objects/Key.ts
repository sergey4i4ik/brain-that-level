import Phaser from 'phaser';
import { playSound } from '../audio';
import { wu, wx, wy } from '../world';

// key.png: 43 x 45 px at 100 px/unit (Key.prefab, scale 1). The SVG is white; these tints
// colour it: steel grey for a key, in tone with the dark scene but apart from the black woods
// and frame (the original was black), and red for the wrong key (KeyScript.wrongChoiseSprite,
// key-red.png).
export const KEY_SIZE = { w: 0.43, h: 0.45 };
export const KEY_TINT = 0x383838;
export const WRONG_KEY_TINT = 0x9b1000;

// Touch area (the prefab's polygon collider, roughly), in units from the key's centre: the
// ring, and circles along the shaft down to the bit.
const TOUCH: [x: number, y: number, r: number][] = [
  [0.095, 0.105, 0.115],
  [-0.02, -0.02, 0.06],
  [-0.1, -0.1, 0.07],
  [-0.17, -0.17, 0.05],
];
const PICK_MS = 100;
// A gentle float up and down (units, ms per way), so it reads as something to pick up.
const BOB = { height: 0.05, ms: 900 };

export function preloadKey(load: Phaser.Loader.LoaderPlugin) {
  load.svg('key', 'assets/objects/key.svg', { scale: 4 });
}

/** A key to collect (KeyScript, canPickUp off): the boy picks it up by touching it. */
export class Key {
  readonly image: Phaser.GameObjects.Image;
  picked = false;
  /** Drawn and touchable (Level21 hides it under a button). */
  shown = true;
  private circles: Phaser.Geom.Circle[];
  private base: { x: number; y: number };
  /** Bobbing height (px, up). */
  private lift = 0;

  /** (ox, oy): screen position of the world origin; (x, y): the key's world position. */
  constructor(scene: Phaser.Scene, ox: number, oy: number, x: number, y: number) {
    const cx = ox + wx(x);
    const cy = oy + wy(y);
    this.base = { x: cx, y: cy };
    this.image = scene.add.image(cx, cy, 'key').setDisplaySize(wu(KEY_SIZE.w), wu(KEY_SIZE.h)).setTint(KEY_TINT);
    scene.tweens.add({
      targets: this,
      lift: wu(BOB.height),
      onUpdate: () => this.image.setPosition(this.base.x, this.base.y - this.lift),
      duration: BOB.ms,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    this.circles = TOUCH.map(([dx, dy, r]) => new Phaser.Geom.Circle(cx + wx(dx), cy + wy(dy), wu(r)));
  }

  /** Moves along with what it lies on (a key on a floating deck), by screen px. */
  move(dx: number, dy: number) {
    this.base.x += dx;
    this.base.y += dy;
    for (const c of this.circles) c.setPosition(c.x + dx, c.y + dy);
    this.image.setPosition(this.base.x, this.base.y - this.lift);
  }

  touches(rect: Phaser.Geom.Rectangle) {
    return this.shown && !this.picked && this.circles.some((c) => Phaser.Geom.Intersects.CircleToRectangle(c, rect));
  }

  setShown(on: boolean) {
    this.shown = on;
    if (!this.picked) this.image.setVisible(on);
  }

  /** KeyScript.Picked: key sound, shrinks away. */
  pick() {
    if (this.picked) return;
    this.picked = true;
    playSound('key');
    this.image.scene.tweens.killTweensOf(this);
    this.image.scene.tweens.add({
      targets: this.image,
      scale: 0,
      duration: PICK_MS,
      ease: 'Linear',
      onComplete: () => this.image.setVisible(false),
    });
  }
}
