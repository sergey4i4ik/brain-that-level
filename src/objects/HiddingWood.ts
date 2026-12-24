import Phaser from 'phaser';
import { type MBody, staticRect } from '../physics';
import { wu, wx, wy } from '../world';
import type { Boy } from './Boy';
import { addWood, type WoodName, type WoodPlacement } from './wood';

// Hidding.cs (Level39: woods tagged Hidding): a block that is not there until it starts. Started,
// it appears startTime s later, fading in over 0.5 s (solid at once), stays 2 s, then stops being
// solid and fades out over 0.5 s. With autoStart it does that over and over from the level's
// start (2 s away between). Landing on one starts its nextTarget, which appears 0.3 s later.

const FADE_MS = 500;
const STAY_MS = 2000;
const AWAY_MS = 2000;
const NEXT_DELAY = 0.3;

export interface HiddingWoodPlacement {
  wood: [WoodName, WoodPlacement];
  /** Starts by itself, startTime s after the level does, and keeps coming back (autoStart). */
  auto?: boolean;
  /** Seconds before it first appears (startTime, default 1). */
  start?: number;
  /** Index of the block landing on this one starts (nextTarget). */
  next?: number;
}

export class HiddingWood {
  next?: HiddingWood;
  private scene: Phaser.Scene;
  private image: Phaser.GameObjects.Image;
  private body: MBody;
  private auto: boolean;
  private solid = false;
  private timers: Phaser.Time.TimerEvent[] = [];
  /** Boys standing on it last frame. */
  private on = new Set<Boy>();

  constructor(scene: Phaser.Scene, ox: number, oy: number, p: HiddingWoodPlacement) {
    this.scene = scene;
    const [name, w] = p.wood;
    this.image = addWood(scene, ox, oy, name, w).setAlpha(0);
    const [bw, bh, bx = 0, by = 0] = w.body ?? [0, 0];
    const [sx, sy] = (w.scale ?? [1, 1]).map(Math.abs);
    this.body = staticRect(scene, ox + wx(w.x + bx * sx), oy + wy(w.y + by * sy), wu(bw * sx), wu(bh * sy), 'hidding');
    this.setSolid(false);
    this.auto = !!p.auto;
    if (this.auto) this.begin(p.start ?? 1);
  }

  /** Hidding.Begin: gone, then back in `time` s. */
  begin(time: number) {
    this.timers.forEach((t) => t.remove());
    this.scene.tweens.killTweensOf(this.image);
    this.image.setAlpha(0);
    this.setSolid(false);
    this.later(time * 1000, () => this.show());
  }

  private show() {
    this.setSolid(true);
    this.scene.tweens.add({
      targets: this.image,
      alpha: 1,
      duration: FADE_MS,
      onComplete: () => this.later(STAY_MS, () => this.hide()),
    });
  }

  private hide() {
    this.setSolid(false);
    this.scene.tweens.add({
      targets: this.image,
      alpha: 0,
      duration: FADE_MS,
      onComplete: () => {
        if (this.auto) this.later(AWAY_MS, () => this.show());
      },
    });
  }

  private later(ms: number, fn: () => void) {
    this.timers.push(this.scene.time.delayedCall(ms, fn));
  }

  private setSolid(solid: boolean) {
    this.solid = solid;
    this.body.collisionFilter.mask = solid ? 0xffffffff : 0;
  }

  /** Called every frame: a boy landing on it starts the next one. */
  update(boys: Boy[]) {
    const now = new Set(boys.filter((b) => b.alive && this.solid && b.ground.includes(this.body)));
    if (this.next) for (const b of now) if (!this.on.has(b)) this.next.begin(NEXT_DELAY);
    this.on = now;
  }
}
