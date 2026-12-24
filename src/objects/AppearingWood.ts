import Phaser from 'phaser';
import { prefabData } from '../levels/common';
import { type MBody, staticRect } from '../physics';
import { wu, wx, wy } from '../world';
import { addWood, type WoodName } from './wood';

// Level11.disapearWoods: blocks that are not there at first. Each appears at its time (solid at
// once, fading in over 0.3 s), stays 2.5 s, then fades out over 0.2 s (InQuad) and is gone.

const FADE_IN_MS = 300;
const STAY_MS = 2500;
const FADE_OUT_MS = 200;

export class AppearingWood {
  private image: Phaser.GameObjects.Image;
  private body: MBody;
  private scene: Phaser.Scene;
  private inWorld = false;

  /** (ox, oy): screen position of the world origin; appears atMs after the level starts. */
  constructor(scene: Phaser.Scene, ox: number, oy: number, name: WoodName, x: number, y: number, atMs: number) {
    this.scene = scene;
    const { scale, body } = prefabData(name);
    const [w, h, bx, by] = body;
    this.image = addWood(scene, ox, oy, name, { x, y, scale }).setAlpha(0);
    this.body = staticRect(scene, ox + wx(x + bx * scale[0]), oy + wy(y + by * scale[1]), wu(w * scale[0]), wu(h * scale[1]));
    // Not solid until it appears.
    scene.matter.world.remove(this.body);
    scene.time.delayedCall(atMs, () => this.appear());
  }

  private appear() {
    this.scene.matter.world.add(this.body);
    this.inWorld = true;
    this.scene.tweens.add({
      targets: this.image,
      alpha: 1,
      duration: FADE_IN_MS,
      onComplete: () =>
        this.scene.time.delayedCall(STAY_MS, () =>
          this.scene.tweens.add({
            targets: this.image,
            alpha: 0,
            duration: FADE_OUT_MS,
            ease: 'Quad.easeIn',
            onComplete: () => this.vanish(),
          }),
        ),
    });
  }

  private vanish() {
    if (!this.inWorld) return;
    this.inWorld = false;
    this.scene.matter.world.remove(this.body);
  }
}
