import Phaser from 'phaser';
import { wu, wx, wy } from '../world';

// Lance.prefab: the whole Lance.png (300 x 263 px at 100 px/unit), scale 0.5, spinning clockwise
// (LanceScript: one turn per rotateSpeed seconds). Some levels make it vanish and come back:
// it shows for startHideTime, fades out (0.5 s), comes back showBackTime after the fade-out
// began, fading in (0.5 s), shows for 2 s, and so on. Unity kills all through the fade-out and
// not at all during the fade-in; here it follows what the player sees: fading out it stops
// killing below KILL_ALPHA.out, fading in it starts above KILL_ALPHA.in.
// The SVG has 4 px of room around it for the shadow.
const VIEW = { w: 308, h: 271 };
const FADE_MS = 500;
const SHOW_AGAIN_MS = 2000;
const KILL_ALPHA = { out: 0.36, in: 0.65 };

// Touch area in the picture's pixels (centre 0, 0): the core inside the bites between the
// blades, and each blade's head (shoulder, tip, shoulder), repeated every 60°.
const CORE_R = 52;
const BLADE: [number, number][] = [[80.6, -30.3], [149.5, 0], [80.6, 30.3]];

export interface ShurikenPlacement {
  x: number;
  y: number;
  scale?: number;
  /** Seconds per turn (rotateSpeed). */
  turn?: number;
  /**
   * Vanishes and comes back (isHidding): seconds shown first, seconds away. onCall: not by itself,
   * only once each time the level says so (hideSelf). slow: all of it this many times slower.
   */
  hiding?: { start?: number; away?: number; onCall?: boolean; slow?: number };
  /**
   * Carried back and forth (a LanceMover: FloatingDeckScript): x (or y when vertical) runs to
   * `to` first, then between `from` and `to`, seconds per run.
   */
  move?: { from: number; to: number; duration: number; vertical?: boolean };
}

export function preloadShuriken(load: Phaser.Loader.LoaderPlugin) {
  load.svg('shuriken', 'assets/objects/shuriken.svg', { scale: 2 });
}

/** A spinning shuriken (Lance): touching it kills the boy. */
export class Shuriken {
  private timer?: Phaser.Time.TimerEvent;
  private awayMs = 2000;
  private slow = 1;
  private onCall = false;
  private scene!: Phaser.Scene;
  readonly image: Phaser.GameObjects.Image;
  /** Can kill: shown, or fading out. */
  private active = true;
  private degPerMs: number;
  private k: number;

  /** (ox, oy): screen position of the world origin. */
  constructor(scene: Phaser.Scene, ox: number, oy: number, p: ShurikenPlacement) {
    const s = p.scale ?? 0.5;
    this.k = wu(s / 100);
    this.degPerMs = 360 / ((p.turn ?? 1.5) * 1000);
    this.image = scene.add
      .image(ox + wx(p.x), oy + wy(p.y), 'shuriken')
      .setDisplaySize(wu((VIEW.w / 100) * s), wu((VIEW.h / 100) * s));
    if (p.move) {
      const m = p.move;
      const key = m.vertical ? 'y' : 'x';
      const at = (v: number) => (m.vertical ? oy + wy(v) : ox + wx(v));
      const from = at(m.from);
      const to = at(m.to);
      const ms = m.duration * 1000;
      const first = (Math.abs(this.image[key] - to) / Math.abs(to - from)) * ms;
      scene.tweens.add({
        targets: this.image,
        [key]: to,
        duration: first,
        ease: 'Linear',
        // Then back to the start and out again, for ever.
        onComplete: () => scene.tweens.add({ targets: this.image, [key]: from, duration: ms, ease: 'Linear', yoyo: true, repeat: -1 }),
      });
    }
    this.slow = p.hiding?.slow ?? 1;
    this.awayMs = (p.hiding?.away ?? 2) * 1000 * this.slow;
    this.scene = scene;
    this.onCall = !!p.hiding?.onCall;
    if (p.hiding && !this.onCall) this.hideAfter(scene, (p.hiding.start ?? 2) * 1000 * this.slow, this.awayMs);
  }

  /** LanceScript.HideSelf: fades away now (Level53's lever), back after its usual time away. */
  hideSelf() {
    if (!this.active) return;
    this.timer?.remove();
    this.scene.tweens.killTweensOf(this.image);
    this.hideAfter(this.scene, 0, this.awayMs);
  }

  /** Harmless at once, and fades away for good. */
  vanish(onGone?: () => void) {
    this.active = false;
    this.timer?.remove();
    this.scene.tweens.killTweensOf(this.image);
    this.scene.tweens.add({ targets: this.image, alpha: 0, duration: FADE_MS, onComplete: () => onGone?.() });
  }

  /** Shown for showMs, then fades out, stays away for awayMs, fades back in, and repeats (unless onCall). */
  private hideAfter(scene: Phaser.Scene, showMs: number, awayMs: number) {
    const fadeMs = FADE_MS * this.slow;
    this.timer = scene.time.delayedCall(showMs, () => {
      scene.tweens.add({
        targets: this.image,
        alpha: 0,
        duration: fadeMs,
        onUpdate: () => (this.active = this.image.alpha >= KILL_ALPHA.out),
        onComplete: () => {
          this.active = false;
          // showBackTime counts from the start of the fade-out (LanceScript.HideSelf).
          this.timer = scene.time.delayedCall(Math.max(0, awayMs - fadeMs), () => {
            scene.tweens.add({
              targets: this.image,
              alpha: 1,
              duration: fadeMs,
              onUpdate: () => (this.active = this.image.alpha > KILL_ALPHA.in),
              onComplete: () => {
                this.active = true;
                if (!this.onCall) this.hideAfter(scene, SHOW_AGAIN_MS * this.slow, awayMs);
              },
            });
          });
        },
      });
    });
  }

  update(dtMs: number) {
    this.image.angle += this.degPerMs * dtMs;
  }

  /** Whether a screen-space rectangle touches it. */
  touches(rect: Phaser.Geom.Rectangle) {
    if (!this.active) return false;
    const { x: cx, y: cy, rotation } = this.image;
    if (Phaser.Geom.Intersects.CircleToRectangle(new Phaser.Geom.Circle(cx, cy, CORE_R * this.k), rect)) return true;
    for (let i = 0; i < 6; i++) {
      const a = rotation + (i * Math.PI) / 3;
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      const [p, q, r] = BLADE.map(([x, y]) => [cx + (x * cos - y * sin) * this.k, cy + (x * sin + y * cos) * this.k]);
      if (Phaser.Geom.Intersects.RectangleToTriangle(rect, new Phaser.Geom.Triangle(p[0], p[1], q[0], q[1], r[0], r[1]))) return true;
    }
    return false;
  }
}
