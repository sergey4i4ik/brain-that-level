import Phaser from 'phaser';
import { Body, type MBody } from '../physics';
import { wu, wx, wy } from '../world';
import { addWood } from './wood';

// woods/wood_17.prefab (tag MovingObject, MovingObjectScript): a hollow wooden box with a
// dynamic Rigidbody2D (mass 10, MovingObject.physicsMaterial2D: friction 0.4, no bounce). It
// falls, slides, tips over edges and tumbles on its own; the boy (mass 2, set to walking speed
// every frame) shoves it along, and can stand on it.

const BODY = { w: 0.8082, h: 0.7841, x: -0.0112, y: 0.0042 };
// woods/wood_47.prefab: the same kind of object but round (CircleCollider2D radius 0.19 at
// scale 1.7 by default), with linear and angular damping 0.35. It rolls; the boy can stand on
// it and walk it along, balancing.
const BALL = { radius: 0.19, scale: 1.7, damping: 0.35 };
const MASS = 10;
const MATERIAL = { friction: 0.4, frictionStatic: 0.5, restitution: 0, frictionAir: 0 };

export interface CratePlacement {
  x: number;
  y: number;
  /** A rolling ball (wood_47) instead of the box; scale like its localScale. */
  ball?: { scale?: number };
}

export class Crate {
  readonly image: Phaser.GameObjects.Image;
  readonly body: MBody;
  /** Collider centre relative to the picture's centre (px, unrotated). */
  private offset: { x: number; y: number };

  constructor(scene: Phaser.Scene, ox: number, oy: number, p: CratePlacement) {
    if (p.ball) {
      const k = p.ball.scale ?? BALL.scale;
      this.image = addWood(scene, ox, oy, 'wood_47', { x: p.x, y: p.y, scale: [k, k] });
      this.offset = { x: 0, y: 0 };
      // Unity damping d slows by 1 / (1 + d dt) a step; Matter's frictionAir by (1 - f).
      this.body = scene.matter.add.circle(this.image.x, this.image.y, wu(BALL.radius * k), {
        label: 'ball',
        ...MATERIAL,
        frictionAir: BALL.damping / 60,
      }, 160);
    } else {
      this.image = addWood(scene, ox, oy, 'wood_17', { x: p.x, y: p.y });
      this.offset = { x: wx(BODY.x), y: wy(BODY.y) };
      this.body = scene.matter.add.rectangle(this.image.x + this.offset.x, this.image.y + this.offset.y, wu(BODY.w), wu(BODY.h), {
        label: 'crate',
        ...MATERIAL,
      });
    }
    Body.setMass(this.body, MASS);
  }

  /** Every frame after the physics step: the picture follows the body, turned with it. */
  update() {
    const a = this.body.angle;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const { x, y } = this.offset;
    this.image
      .setPosition(this.body.position.x - (x * cos - y * sin), this.body.position.y - (x * sin + y * cos))
      .setRotation(a);
  }
}
