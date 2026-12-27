import Phaser from 'phaser';
import { playSound } from '../audio';
import { STEP_MS } from '../fixedStep';
import { Body, boundsOf, contactsOf, type MBody, mv } from '../physics';
import { wu, wx, wy } from '../world';
import type { Boy } from './Boy';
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
// woods/wood_27_moving.prefab: a loose plank, the same dynamic MovingObject (its collider
// 0.8113 x 0.1969 at the prefab's 1.05 x 1.5; levels stretch it).
const PLANK = { w: 0.8113, h: 0.1969, x: -0.0056, y: 0.0009, scale: [1.05, 1.5] as [number, number] };
const MASS = 10;
// MovingObjectScript with canPickUp: the special key picks the box up when its centre is within
// 0.7 of the boy's (beside him, not under him); held, it shrinks to 0.4 and rides at his middle
// (0.12 below his centre), with no collider. Put down, it is back to full size under his feet,
// lifting him onto it.
const PICK = { range: 0.7, scale: 0.4, dy: -0.12 };
/** A heavy stone rolls no quicker than he walks (px a step). */
const PUSHED_VX = mv(1.65);
/** `settles`: how far from flat (radians) it may come down and still land flat. */
const FLAT = Phaser.Math.DegToRad(4);
const MATERIAL = { friction: 0.4, frictionStatic: 0.5, restitution: 0, frictionAir: 0 };

export interface CratePlacement {
  x: number;
  y: number;
  /** A rolling ball (wood_47) instead of the box; scale like its localScale. */
  ball?: {
    scale?: number;
    /** Linear damping (default 0.35). */ damping?: number;
    /** Rigidbody2D gravityScale (default 1). */ gravity?: number;
    /** Rigidbody2D mass (default 10). */ mass?: number;
    /** Bounciness (BoucingObject material: 0.8; default 0). */ bounce?: number;
    /** A heavy stone: goes sideways only as far as it is pushed, losing that speed this fast (1/s, default not at all), and flies straight up and down. */ drag?: number;
  };
  /** Rigidbody2D mass of a box (default 10). */
  mass?: number;
  /** Linear damping of a box (default 0). */
  damping?: number;
  /** localScale of the box (default 1). */
  scale?: number;
  /** The special key picks it up and puts it down (canPickUp, a box only). */
  pickable?: boolean;
  /** Rigidbody2D gravityScale of a box (default 1; -1 falls up). */
  gravity?: number;
  /** A box with a mirror in it (Optics), open at the top and on the right. */
  mirror?: boolean;
  /** Come down flat on two spikes, it stays lying on them, as in Unity (see settle()). */
  settles?: boolean;
  /** Never turns (Rigidbody2D constraints: freeze rotation). */
  noRotate?: boolean;
  /** Hung from the ceiling on a rope that a laser burns through, or a blast tears. */
  hung?: boolean;
  /** So light that a fan in the floor lifts it. */
  light?: boolean;
  /** A loose plank (wood_27_moving) instead, at this localScale.x (default 1.05). */
  plank?: { scaleX?: number };
}

export class Crate {
  readonly image: Phaser.GameObjects.Image;
  readonly body: MBody;
  /** Collider centre relative to the picture's centre (px, unrotated). */
  private offset: { x: number; y: number };
  readonly pickable: boolean;
  /** The boy carrying it. */
  holder?: Boy;
  private scene: Phaser.Scene;
  private scale: { x: number; y: number };
  /** Box size against the prefab's (localScale). */
  private size = 1;
  /** How it was placed (to make copies: a box cloner). */
  readonly placement: CratePlacement;
  /** Where its body started (MovingObjectScript.Reset). */
  private start: { x: number; y: number };
  /** The rope it hangs on, its ends on the screen. */
  rope?: [{ x: number; y: number }, { x: number; y: number }];
  private ropeArt?: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, ox: number, oy: number, p: CratePlacement) {
    this.scene = scene;
    this.placement = p;
    this.pickable = !!p.pickable && !p.ball;
    if (p.ball) {
      const k = p.ball.scale ?? BALL.scale;
      this.image = addWood(scene, ox, oy, 'wood_47', { x: p.x, y: p.y, scale: [k, k] });
      this.offset = { x: 0, y: 0 };
      // Unity damping d slows by 1 / (1 + d dt) a step; Matter's frictionAir by (1 - f).
      this.body = scene.matter.add.circle(this.image.x, this.image.y, wu(BALL.radius * k), {
        label: 'ball',
        ...MATERIAL,
        frictionAir: (p.ball.damping ?? BALL.damping) / 60,
        restitution: p.ball.bounce ?? 0,
      }, 160);
    } else if (p.plank) {
      const sx = p.plank.scaleX ?? PLANK.scale[0];
      const sy = PLANK.scale[1];
      this.image = addWood(scene, ox, oy, 'wood_27', { x: p.x, y: p.y, scale: [sx, sy] });
      this.offset = { x: wx(PLANK.x * sx), y: wy(PLANK.y * sy) };
      this.body = scene.matter.add.rectangle(this.image.x + this.offset.x, this.image.y + this.offset.y, wu(PLANK.w * sx), wu(PLANK.h * sy), {
        label: 'crate',
        ...MATERIAL,
      });
    } else {
      const k = (this.size = p.scale ?? 1);
      this.image = addWood(scene, ox, oy, 'wood_17', { x: p.x, y: p.y, scale: [k, k] });
      if (p.mirror) this.image.setTexture('mirror-box').setDisplaySize(this.image.displayWidth, this.image.displayHeight);
      this.offset = { x: wx(BODY.x * k), y: wy(BODY.y * k) };
      this.body = scene.matter.add.rectangle(this.image.x + this.offset.x, this.image.y + this.offset.y, wu(BODY.w * k), wu(BODY.h * k), {
        label: 'crate',
        ...MATERIAL,
        frictionAir: (p.damping ?? 0) / 60,
      });
    }
    Body.setMass(this.body, p.ball?.mass ?? p.mass ?? MASS);
    if (p.noRotate) Body.setInertia(this.body, Infinity);
    const g = p.ball?.gravity ?? p.gravity;
    if (g !== undefined) this.body.gravityScale = { x: g, y: g };
    this.scale = { x: this.image.scaleX, y: this.image.scaleY };
    this.start = { x: this.body.position.x, y: this.body.position.y };
    if (p.hung) this.hang(oy + wy(3.52));
  }

  private hang(top: number) {
    const { x } = this.body.position;
    const y = this.body.bounds.min.y;
    this.rope = [{ x, y: top }, { x, y }];
    this.setFrozen(true);
    const g = (this.ropeArt = this.scene.add.graphics({ x, y: top }));
    const h = y - top;
    g.fillStyle(0x0a0a0b).fillRoundedRect(-11, -4, 22, 12, 4).fillRect(-3.5, 0, 7, h).fillRoundedRect(-10, h - 9, 20, 12, 4);
    g.lineStyle(1.6, 0x5a5a62);
    for (let s = 14; s < h - 10; s += 11) g.lineBetween(-2.5, s - 3, 2.5, s + 3);
  }

  /** Its rope gives way: it falls. */
  cut() {
    if (!this.rope) return;
    this.rope = undefined;
    this.setFrozen(false);
    if (this.placement.noRotate) Body.setInertia(this.body, Infinity);
    playSound('rope');
    this.scene.tweens.add({ targets: this.ropeArt, alpha: 0, scaleY: 0.3, duration: 260, ease: 'Quad.easeIn', onComplete: () => this.ropeArt?.destroy() });
  }

  /** Bouncing.FreezeState: held still in the air (static), or let go. */
  setFrozen(on: boolean) {
    Body.setStatic(this.body, on);
    if (!on) Body.setMass(this.body, this.placement.ball?.mass ?? this.placement.mass ?? MASS);
  }

  /** LevelScript.ToggleMovingObjectsGravity: falls the other way. */
  flipGravity() {
    const g = this.body.gravityScale;
    this.body.gravityScale = { x: g.x, y: -g.y };
  }

  /** MovingObjectScript.Reset: back where it started, still. */
  reset() {
    if (this.holder) return;
    Body.setPosition(this.body, this.start);
    Body.setAngle(this.body, 0);
    Body.setVelocity(this.body, { x: 0, y: 0 });
    Body.setAngularVelocity(this.body, 0);
    this.update();
  }

  /** Close enough for him to pick it up (MovingObjectScript.IsNear). */
  isNear(boy: Boy) {
    if (!this.pickable || this.holder) return false;
    const d = Math.hypot(this.image.x - boy.body.position.x, this.image.y - boy.body.position.y);
    return d < wu(PICK.range);
  }

  /** MovingObjectScript.PickUp: no collider, small, in his hands, drawn in front of him. */
  pickUp(boy: Boy) {
    playSound('special-up');
    this.holder = boy;
    this.scene.matter.world.remove(this.body);
    this.image.setScale((this.scale.x * PICK.scale) / this.size, (this.scale.y * PICK.scale) / this.size).setRotation(0);
    this.image.setDepth(boy.sprite.depth + 1);
    this.followHolder();
  }

  /** MovingObjectScript.PutDown: full size on the floor under him; he ends up standing on it. */
  putDown() {
    const boy = this.holder;
    if (!boy) return;
    playSound('special-down');
    this.holder = undefined;
    const feet = boundsOf(boy.body).bottom;
    const h = wu(BODY.h * this.size);
    boy.carry(0, -h);
    Body.setAngle(this.body, 0);
    Body.setVelocity(this.body, { x: 0, y: 0 });
    Body.setAngularVelocity(this.body, 0);
    Body.setPosition(this.body, { x: boy.body.position.x, y: feet - h / 2 });
    this.scene.matter.world.add(this.body);
    this.image.setScale(this.scale.x, this.scale.y).setDepth(0);
    this.update();
  }

  /** A heavy stone: goes as far as it is pushed and stops; in the air, straight up and down. */
  private keepInPlace() {
    const drag = this.placement.ball?.drag;
    const { body } = this;
    if (!drag || body.isStatic) return;
    const down = Math.sign(body.gravityScale?.y ?? 1);
    const k = Math.exp((-drag * STEP_MS) / 1000);
    const vx = Phaser.Math.Clamp(body.velocity.x * k, -PUSHED_VX, PUSHED_VX);
    Body.setVelocity(body, { x: vx, y: body.velocity.y });
    // Rolling, not sliding.
    Body.setAngularVelocity(body, (vx * down) / body.circleRadius!);
  }

  /**
   * Matter works out a hard landing on two points one after the other: the first one throws the
   * box over. Box2D takes them together, and a box that comes down flat stays flat.
   */
  private settle() {
    const { body } = this;
    if (!this.placement.settles || body.isStatic) return;
    const quarter = Math.PI / 2;
    const flat = Math.round(body.angle / quarter) * quarter;
    if (Math.abs(body.angle - flat) > FLAT) return;
    const down = Math.sign(body.gravityScale?.y ?? 1);
    const tips = contactsOf(this.scene, body).filter((c) => c.other.label === 'spike' && c.ny * down > 0.85);
    if (!tips.some((c) => c.other.position.x < body.position.x) || !tips.some((c) => c.other.position.x > body.position.x)) return;
    Body.setAngle(body, flat);
    Body.setAngularVelocity(body, 0);
    Body.setVelocity(body, { x: 0, y: 0 });
  }

  private followHolder() {
    const boy = this.holder!;
    this.image.setPosition(boy.body.position.x, boy.body.position.y - wu(PICK.dy)).setAlpha(boy.sprite.alpha);
  }

  /** Every frame after the physics step: the picture follows the body, turned with it. */
  update() {
    if (this.holder) return this.followHolder();
    this.keepInPlace();
    this.settle();
    const a = this.body.angle;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const { x, y } = this.offset;
    this.image
      .setPosition(this.body.position.x - (x * cos - y * sin), this.body.position.y - (x * sin + y * cos))
      .setRotation(a);
  }
}
