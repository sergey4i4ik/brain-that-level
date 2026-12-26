import Phaser from 'phaser';
import { Bodies, Body, MATTER_GRAVITY_Y, type MBody, Vertices } from '../physics';
import { wu, wx, wy } from '../world';
import type { Door } from './Door';
import { KEY_SIZE, KEY_TINT } from './Key';

// Level37: Key.prefab made a solid (isTrigger off) with a dynamic Rigidbody2D (mass 1, linear
// damping 0.1). Nobody can pick it up (no special key in the level): it falls, slides and is
// pushed about like a box. Touching the door it opens it and is gone (KeyScript.OnCollision,
// isCorrectPickUp).

// The PolygonCollider2D around the key picture (units, y up, around its centre); its convex
// hull stands in for it.
const OUTLINE: [number, number][] = [
  [0.0739, 0.2276], [-0.0003, 0.1826], [-0.0271, 0.1049], [-0.0189, 0.0468], [-0.2078, -0.1501],
  [-0.1963, -0.181], [-0.1647, -0.1948], [-0.1334, -0.1714], [-0.0789, -0.2247], [0.0048, -0.1397],
  [-0.0471, -0.0802], [0.0351, -0.0003], [0.083, -0.0139], [0.1642, 0.0121], [0.2055, 0.105], [0.1691, 0.1907],
];
const MASS = 1;
const DAMPING = 0.1;
// Box2D has only sliding friction (0.4): on the 22° slope (tan 0.406) the key slides off in about
// ten seconds, gathering speed. Matter's friction sticks a slow body in place, so the key would
// only creep and judder: Matter's is off for it, and update() applies Box2D's instead.
const FRICTION = 0.4;
const MATERIAL = { friction: 0, frictionStatic: 0, restitution: 0 };

export interface LooseKeyPlacement {
  x: number;
  y: number;
  /** Unity rotation, degrees counter-clockwise. */
  angle?: number;
  scale?: number;
  /** Pushed left of this x (a corner nobody can get it out of), it goes and falls from its start again. */
  lostLeftOf?: number;
}

export class LooseKey {
  readonly body: MBody;
  private image: Phaser.GameObjects.Image;
  /** The body's centre relative to the picture's, unrotated (px). */
  private centre: { x: number; y: number };
  private used = false;
  private going = false;
  /** Left of this (px) it is lost. */
  private lost: number;
  private start: { x: number; y: number; angle: number };
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene, ox: number, oy: number, p: LooseKeyPlacement) {
    this.scene = scene;
    const s = p.scale ?? 1;
    const x = ox + wx(p.x);
    const y = oy + wy(p.y);
    const a = -Phaser.Math.DegToRad(p.angle ?? 0);
    this.image = scene.add.image(x, y, 'key').setDisplaySize(wu(KEY_SIZE.w * s), wu(KEY_SIZE.h * s)).setRotation(a).setTint(KEY_TINT).setDepth(1);
    const local = OUTLINE.map(([px, py]) => ({ x: wx(px * s), y: wy(py * s) }));
    const hull = Vertices.hull(local as MatterJS.Vector[]);
    this.centre = Vertices.centre(hull);
    this.body = Bodies.fromVertices(x + this.centre.x, y + this.centre.y, [hull], { label: 'key', ...MATERIAL, frictionAir: DAMPING / 60 });
    Body.setMass(this.body, MASS);
    scene.matter.world.add(this.body);
    // Turned about the picture's centre, like the Unity transform.
    const c = this.centre;
    this.start = { x: x + c.x * Math.cos(a) - c.y * Math.sin(a), y: y + c.x * Math.sin(a) + c.y * Math.cos(a), angle: a };
    this.lost = p.lostLeftOf === undefined ? -Infinity : ox + wx(p.lostLeftOf);
    this.toStart();
  }

  private toStart() {
    Body.setAngle(this.body, this.start.angle);
    Body.setPosition(this.body, { x: this.start.x, y: this.start.y });
    Body.setVelocity(this.body, { x: 0, y: 0 });
    Body.setAngularVelocity(this.body, 0);
    this.draw();
  }

  /** Stuck in the corner: fades out and falls from its start again. */
  private comeBack() {
    this.going = true;
    this.scene.tweens.add({
      targets: this.image,
      alpha: 0,
      delay: 400,
      duration: 300,
      onComplete: () => {
        if (this.used) return;
        this.toStart();
        this.image.setAlpha(1);
        this.going = false;
      },
    });
  }

  /** Called every frame: the picture follows the body, and the door opens at its touch. */
  update(door?: Door) {
    if (this.used) return;
    this.rub();
    this.draw();
    if (!this.going && this.body.position.x < this.lost) this.comeBack();
    if (!door || door.opened) return;
    const k = this.body.bounds;
    const d = door.solid.bounds;
    if (k.max.x < d.min.x || k.min.x > d.max.x || k.max.y < d.min.y || k.min.y > d.max.y) return;
    this.used = true;
    this.image.setVisible(false);
    this.scene.matter.world.remove(this.body);
    door.open();
  }

  /** Coulomb friction along each surface it rests on: slows its sliding by mu g cos a step. */
  private rub() {
    const world = this.scene.matter.world;
    // Gravity's pull in a step, in Matter's units (px per step, each step).
    const g = MATTER_GRAVITY_Y * 0.001 * (1000 / 60) ** 2;
    for (const pair of world.engine.pairs.list) {
      if (!pair.isActive || (pair.bodyA.parent !== this.body && pair.bodyB.parent !== this.body)) continue;
      const other = pair.bodyA.parent === this.body ? pair.bodyB.parent : pair.bodyA.parent;
      if (other.isSensor) continue;
      const { x: nx, y: ny } = pair.collision.normal;
      // Along the surface, relative to it.
      const tx = -ny;
      const ty = nx;
      const v = this.body.velocity;
      const vt = (v.x - other.velocity.x) * tx + (v.y - other.velocity.y) * ty;
      const dv = Math.min(Math.abs(vt), FRICTION * g * Math.abs(ny));
      const k = -Math.sign(vt) * dv;
      Body.setVelocity(this.body, { x: v.x + k * tx, y: v.y + k * ty });
    }
  }

  private draw() {
    const a = this.body.angle;
    const { x: cx, y: cy } = this.centre;
    const pos = this.body.position;
    this.image.setPosition(pos.x - (cx * Math.cos(a) - cy * Math.sin(a)), pos.y - (cx * Math.sin(a) + cy * Math.cos(a)));
    this.image.setRotation(a);
  }
}
