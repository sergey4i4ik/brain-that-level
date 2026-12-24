import Phaser from 'phaser';
import { playSound } from '../audio';
import { wu, wx, wy } from '../world';
import type { Boy } from './Boy';
import type { Door } from './Door';
import { KEY_SIZE, KEY_TINT, WRONG_KEY_TINT } from './Key';

// KeyScript with canPickUp: a key that is not collected by touching it but carried, like a box.
// The special key picks it up when it is within 0.41 of the boy's centre (KeyScript.IsNear); he
// holds it low in front of him (0.062 ahead, 0.213 below his centre, turned 45°). Putting it down
// sends it back where it was (KeyScript.PutDown: Reset). Brought to the door, the right key
// (isCorrectPickUp) opens it and is gone; a wrong one turns red (wrongChoiseSprite) until it is
// put down.

const PICK_RANGE = 0.41;
const HOLD = { x: 0.062, y: -0.213, angle: 45 };
// In the levels the keys lie mirrored (localScale.x -1) and turned 45° clockwise.
const REST_ANGLE = 45;

export interface CarryKeyPlacement {
  x: number;
  y: number;
  /** Opens the door (isCorrectPickUp). */
  correct?: boolean;
}

export class CarryKey {
  readonly image: Phaser.GameObjects.Image;
  readonly correct: boolean;
  holder?: Boy;
  /** Used on the door: gone for good. */
  used = false;
  private home: { x: number; y: number };

  constructor(scene: Phaser.Scene, ox: number, oy: number, p: CarryKeyPlacement) {
    this.correct = !!p.correct;
    this.home = { x: ox + wx(p.x), y: oy + wy(p.y) };
    // Always in front of the boy (drawn at depth 0), lying or held.
    this.image = scene.add.image(this.home.x, this.home.y, 'key').setDisplaySize(wu(KEY_SIZE.w), wu(KEY_SIZE.h)).setDepth(1);
    this.reset();
  }

  isNear(boy: Boy) {
    if (this.used || this.holder) return false;
    const b = boy.body.position;
    return Math.hypot(this.image.x - b.x, this.image.y - b.y) < wu(PICK_RANGE);
  }

  pickUp(boy: Boy) {
    this.holder = boy;
    playSound('special-up');
    this.follow();
  }

  putDown() {
    playSound('special-down');
    this.holder = undefined;
    this.reset();
  }

  /** Called every frame: rides with the boy holding it, and tries the door. */
  update(door?: Door) {
    if (!this.holder || this.used) return;
    if (!this.holder.alive) return;
    this.follow();
    if (!door || door.opened) return;
    const k = this.image.getBounds();
    const d = door.solid.bounds;
    if (k.right < d.min.x || k.left > d.max.x || k.bottom < d.min.y || k.top > d.max.y) return;
    if (this.correct) {
      this.used = true;
      this.holder = undefined;
      this.image.setVisible(false);
      door.open();
    } else {
      this.image.setTint(WRONG_KEY_TINT);
    }
  }

  private follow() {
    const boy = this.holder!;
    const dir = boy.sprite.flipX ? -1 : 1;
    // Upside down, his hands are above his centre and everything mirrors top to bottom.
    const up = boy.antigravity ? -1 : 1;
    const p = boy.body.position;
    this.image.setPosition(p.x + wx(HOLD.x * dir), p.y + wy(HOLD.y) * up);
    // Unity turns it 45° counter-clockwise in his frame; facing left mirrors that.
    this.image.setFlipX(dir > 0).setFlipY(up < 0).setAngle(-HOLD.angle * dir * up);
  }

  /** Back where it lay, in its own colour (KeyScript.Reset). */
  /** Level49: straight from one boy's hands into another's. */
  handTo(boy: Boy) {
    playSound('special');
    this.holder = boy;
    this.follow();
  }

  private reset() {
    this.image.setPosition(this.home.x, this.home.y).setFlipX(true).setFlipY(false).setAngle(REST_ANGLE).setTint(KEY_TINT).setVisible(true);
  }
}
