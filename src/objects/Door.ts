import Phaser from 'phaser';
import { playSound } from '../audio';
import { Body, type MBody, staticRect } from '../physics';
import { wu } from '../world';
import { addWood } from './wood';

// Door.prefab: the wood_33 pole at 0.83 scale, with a BoxCollider2D of 0.29 x 2.32 (pole units).
// DoorScript.Open: over 1 s (linear) the door shrinks to nothing towards its top edge (moves up
// by half its height while its y-scale goes to 0), so it looks like it slides up into the
// platform above. Its collider shrinks with it.
const SCALE = 0.83;
const BODY = { w: 0.29, h: 2.32 };
const OPEN_MS = 1000;

export function preloadDoor(load: Phaser.Loader.LoaderPlugin) {
  load.audio('door', 'assets/sounds/door.mp3');
}

export class Door {
  readonly sprite: Phaser.GameObjects.Image;
  /** Solid body (Matter). */
  readonly solid: MBody;
  opened = false;
  private scene: Phaser.Scene;
  private fullScaleY: number;
  private bodyH = wu(BODY.h * SCALE);
  /** Current collider height (px) and its top edge, which stays put. */
  private h = this.bodyH;
  private top: number;

  /** (ox, oy): screen position of the world origin; (x, y): the door's world position. */
  constructor(scene: Phaser.Scene, ox: number, oy: number, x: number, y: number) {
    this.scene = scene;
    this.sprite = addWood(scene, ox, oy, 'wood_33', { x, y, scale: [SCALE, SCALE] });
    // Pin the top edge so shrinking the height lifts the bottom.
    this.sprite.setOrigin(0.5, 0).setY(this.sprite.y - this.sprite.displayHeight / 2);
    this.fullScaleY = this.sprite.scaleY;

    this.top = this.sprite.y + (this.sprite.displayHeight - this.bodyH) / 2;
    this.solid = staticRect(scene, this.sprite.x, this.top + this.bodyH / 2, wu(BODY.w * SCALE), this.bodyH, 'door');
  }

  open() {
    if (this.opened) return;
    this.opened = true;
    playSound('door');
    this.scene.tweens.add({
      targets: this.sprite,
      scaleY: 0,
      duration: OPEN_MS,
      ease: 'Linear',
      onUpdate: () => this.syncBody(),
      onComplete: () => this.scene.matter.world.remove(this.solid),
    });
  }

  /** The collider shrinks towards the top along with the picture. */
  private syncBody() {
    const k = this.sprite.scaleY / this.fullScaleY;
    const h = Math.max(1, this.bodyH * k);
    Body.scale(this.solid, 1, h / this.h);
    this.h = h;
    Body.setPosition(this.solid, { x: this.solid.position.x, y: this.top + h / 2 });
  }
}
