import Phaser from 'phaser';
import { wu, wx, wy } from '../world';

// Lazer.prefab (LazerScript): a small emitter (Unity's built-in triangle sprite, 0.15 units,
// tinted crimson) and its ray (the built-in square, 0.0225 units thick, red) that grows out of
// it to width x 0.15 units along the emitter's local up (InQuad, 0.3 s) and shrinks back when
// switched off (OutQuad). Touching the ray kills the boy (BoyScript: tag Lazer). Drawn in code.

const EMITTER = { size: 0.15, color: 0xb20045 }; // rgba(0.698, 0, 0.27)
const RAY = { thick: 0.15 * 0.15, color: 0x9f0f00 }; // rgba(0.62, 0.06, 0)
const UNITS_PER_WIDTH = 0.15;
const SWITCH_MS = 300;

export interface LaserPlacement {
  x: number;
  y: number;
  /** Rotation in degrees, counter-clockwise like Unity; 0 shoots straight up. */
  angle?: number;
  /** LazerScript.width: the ray is width x 0.15 units long. */
  width?: number;
  /**
   * Travels back and forth along x (Level29.MoveLazer): waits 0.5 s, moves to `to` over
   * `duration` s, waits 0.2 s, switches off for 1.5 s, back on, and the same way back.
   */
  sweep?: { to: number; duration: number };
  /** Starts with the ray out (LazerScript.autoStart, default on). */
  autoStart?: boolean;
}

const SWEEP = { waitMs: 500, endMs: 200, offMs: 1500 };

export class Laser {
  /** Current ray length (px). */
  length = 0;
  isActive = false;
  /** Tween target for the ray's length (apart from the sweep, which moves x). */
  private grow = { length: 0 };
  private scene: Phaser.Scene;
  private x: number;
  private y: number;
  /** Unit vector along the ray, screen space. */
  private dir: { x: number; y: number };
  private full: number;
  private ray: Phaser.GameObjects.Image[];
  private emitter: Phaser.GameObjects.Graphics;

  /** (ox, oy): screen position of the world origin. */
  constructor(scene: Phaser.Scene, ox: number, oy: number, p: LaserPlacement) {
    this.scene = scene;
    this.x = ox + wx(p.x);
    this.y = oy + wy(p.y);
    const a = Phaser.Math.DegToRad(p.angle ?? 0);
    // Local up turned counter-clockwise by the angle, then y flipped for the screen.
    this.dir = { x: -Math.sin(a), y: -Math.cos(a) };
    this.full = wu((p.width ?? 50) * UNITS_PER_WIDTH);
    const rotation = Math.atan2(this.dir.y, this.dir.x);

    // Ray: a soft glow, the red beam and a hot core, each a stretched white texture starting
    // at the emitter.
    const t = wu(RAY.thick);
    const strip = (thick: number, color: number, alpha: number, blend = Phaser.BlendModes.NORMAL) =>
      scene.add
        .image(this.x, this.y, '__WHITE')
        .setOrigin(0, 0.5)
        .setRotation(rotation)
        .setDisplaySize(0, thick)
        .setTint(color)
        .setAlpha(alpha)
        .setBlendMode(blend);
    this.ray = [
      strip(t * 4, 0xff2a12, 0.18, Phaser.BlendModes.ADD),
      strip(t, RAY.color, 1),
      strip(t * 0.35, 0xff7a5a, 0.9, Phaser.BlendModes.ADD),
    ];

    // Emitter: the triangle pointing along the ray, over its root.
    const s = wu(EMITTER.size);
    const g = (this.emitter = scene.add.graphics({ x: this.x, y: this.y })).setRotation(rotation + Math.PI / 2);
    g.fillStyle(EMITTER.color).fillTriangle(0, -s / 2, s / 2, s / 2, -s / 2, s / 2);
    g.lineStyle(1, 0x000000, 0.5).strokeTriangle(0, -s / 2, s / 2, s / 2, -s / 2, s / 2);

    if (p.autoStart ?? true) this.on();
    if (p.sweep) this.sweep(this.x, ox + wx(p.sweep.to), p.sweep.duration * 1000);
  }

  private sweep(from: number, to: number, ms: number) {
    const time = this.scene.time;
    time.delayedCall(SWEEP.waitMs, () =>
      this.scene.tweens.add({
        targets: this,
        x: to,
        duration: ms,
        ease: 'Linear',
        onUpdate: () => this.place(),
        onComplete: () =>
          time.delayedCall(SWEEP.endMs, () => {
            this.off();
            time.delayedCall(SWEEP.offMs, () => {
              this.on();
              this.sweep(to, from, ms);
            });
          }),
      }),
    );
  }

  private place() {
    for (const r of this.ray) r.x = this.x;
    this.emitter.x = this.x;
  }

  /** LazerScript.On: the ray grows to full length. */
  on() {
    this.isActive = true;
    this.tweenTo(this.full, 'Quad.easeIn');
  }

  /** LazerScript.Off: the ray shrinks back into the emitter. */
  off() {
    this.isActive = false;
    this.tweenTo(0, 'Quad.easeOut');
  }

  private tweenTo(length: number, ease: string) {
    this.scene.tweens.killTweensOf(this.grow);
    this.scene.tweens.add({
      targets: this.grow,
      length,
      duration: SWITCH_MS,
      ease,
      onUpdate: () => {
        this.length = this.grow.length;
        this.ray.forEach((r) => (r.displayWidth = this.length));
      },
    });
  }

  /** Whether a screen-space rectangle touches the ray (as long as any of it is out). */
  touches(rect: Phaser.Geom.Rectangle) {
    if (this.length <= 0) return false;
    const half = wu(RAY.thick) / 2;
    const r = new Phaser.Geom.Rectangle(rect.x - half, rect.y - half, rect.width + 2 * half, rect.height + 2 * half);
    const line = new Phaser.Geom.Line(this.x, this.y, this.x + this.dir.x * this.length, this.y + this.dir.y * this.length);
    return Phaser.Geom.Intersects.LineToRectangle(line, r);
  }
}
