import Phaser from 'phaser';
import { playSound, setWalkingSound } from '../audio';
import { STEP_MS } from '../fixedStep';
import { tapFeedback } from '../haptics';
import { Body, boundsOf, contactsOf, GRAVITY, type MBody, mv } from '../physics';
import { SPIKE_CATEGORY } from './Spike';
import { wu, wx, wy } from '../world';
import {
  animKey,
  BOY_TEXTURE,
  type ClipName,
  createBoyAnimations,
  createBoyParts,
  FRAME,
  type PartName,
  PARTS,
  PARTS_TEXTURE,
  TEX_SCALE,
} from './boyRig';

// The original frames: 65 x 90 px at 100 px/unit, centred on the boy's position.
const SIZE = { w: FRAME.w / 100, h: FRAME.h / 100 };
// Boy.prefab BoxCollider2D: much narrower than the picture (feet and body only).
const BODY = { w: 0.225, h: 0.81 };
/** How much a ball's surface carries him along (1: as if he could not slip on it). */
const BALL_GRIP = 1;
/** An idle boy (BoyScript.freezeMaterial, linear damping 10). */
const IDLE = { friction: 0.4, frictionStatic: 0.5, damping: 10 };
/** How hard his weight rolls a ball: u/s² for each unit he stands off its top. */
const BALL_LEAN = 12;
// BoyScript: walking speed, jump velocity (units/s); at the start he walks in at speed + 0.5
// until he is 1 unit past the spawn point.
const SPEED = 1.65;
const JUMP = 5.7;
const WALK_IN = { speed: SPEED + 0.5, distance: 1 };
// A jump only starts from the ground while barely moving vertically (BoyScript: |vy| < 0.5).
const JUMP_MAX_VY = 0.5;
// Contacts can drop out for a physics step while walking; for the animation he still counts as
// on the ground this long after the last one (ms).
const GROUND_GRACE_MS = 80;
/** A jump pressed this long after stepping off an edge still goes off. */
const COYOTE_MS = 100;
/** Out of contact this short a time (ms) and this slow (px per step) he still counts as standing: isSettled. */
const SETTLE_MS = 200;
const SETTLE_VY = 1.5;
// Boy.prefab Rigidbody2D mass; his material has no friction (Boy.physicsMaterial2D).
const MASS = 2;
// Death: he bursts into pieces that fly out, fall and fade; then the level restarts (Unity: a
// 0.3 s puff of clouds, restart 0.1 s after). burst: each part's launch speed (units/s, x
// forward and y up, before a little randomness).
const DEATH = {
  burst: {
    head: [0.6, 5.2],
    body: [-0.3, 2.6],
    armL: [-2.6, 3.6],
    armR: [2.6, 3.6],
    legL: [-1.6, 2.4],
    legR: [1.6, 2.4],
  } as Record<PartName, [number, number]>,
  fadeAfterMs: 650,
  fadeMs: 350,
  restartMs: 1100,
};

/**
 * Animation for a walking direction and vertical state (Boy.controller's blend tree):
 * vertical 1 rising, -1 falling, 0 on the ground.
 */
function clipFor(x: number, y: number): ClipName {
  if (y === 0) return x === 0 ? 'idle' : 'walk';
  if (y > 0) return x === 0 ? 'jump' : 'walkJump';
  return x === 0 ? 'down' : 'walkDown';
}

/** On a rope: the rope is this far in front of his middle (units), as in the hang clip. */
const ROPE_FRONT = 0.275;
/** How fast he settles onto the rope he caught, s. */
const CATCH_S = 0.05;
/** Flung off a rope he keeps his speed in the air; the arrow against it slows him (units/s²). */
const AIR_BRAKE = 7;

/** Slipping off a slanting mirror (units/s). */
const SLIP_SPEED = 1.3;

/** How fast his picture follows the bottom of a hollow, ms. */
const DIP_MS = 35;

/** The player character: walks in at the start, then walks and jumps on the controls. */
export class Boy {
  readonly sprite: Phaser.GameObjects.Sprite;
  /** Rigid body (Matter): the BoxCollider2D, kept upright. */
  readonly body: MBody;
  /** What he stood on after the last physics step. */
  ground: MBody[] = [];
  /** Done walking in; controls work from here on. */
  started = false;
  /**
   * Standing on a floor button (set by the button each frame). While the cap sinks he falls
   * after it and is not "blocked" below, but he still counts as on the ground: in Unity he
   * was parented to the button and moved down with it.
   */
  onButton = false;
  /** Riding a floating deck (set by the deck each frame): counts as on the ground. */
  onDeck = false;
  /** On a seesaw's board, which carries him (set by the Seesaw): counts as on the ground. */
  onBoard = false;
  /** What a wind adds to his walking, units/s (a Fan sets it every frame). */
  wind = 0;
  /** Walking speed and jump velocity (units/s): BoyScript.moveSpeed / jumpForce, some levels change them. */
  private speed = SPEED;
  private jumpSpeed = JUMP;
  /** How far (px) his picture is drawn below his body (riding a spring's cap down). */
  sink = 0;
  /** How deep (px) the floor looks under him (Rock's hollows): his picture goes down into it. */
  dipAt?: (x: number, feetY: number) => number;
  private dip = 0;
  /** Falling upwards, upside down, standing on ceilings (BoyScript.ToggleGravity). */
  antigravity = false;
  /** His gravity scale (a level may change it). */
  private gravity = 1;
  /** Takes the controls (false: an idle boy waiting for his turn). */
  private controlled = true;
  private frozen = false;
  /** Cannot jump any more (stepped on a plank that drops: nothing saves him). */
  doomed = false;
  private move: -1 | 0 | 1 = 0;
  private wantJump = false;
  /** Jumps in the air too (BoyScript.canMultiJump: LevelScript.canBoyMultiJump). */
  multiJump = false;
  /** Stands still whatever the controls say (BoyScript.Freeze: Level71 while it records). */
  held = false;
  /** Reaching the exit finishes the level (BoyScript.canFinish: Level76 leaves it to the other boy). */
  canFinish = true;
  /** The last time he stood where he could jump from. */
  private lastCouldJump = -Infinity;
  private endX: number;
  private clip?: ClipName;
  private scene: Phaser.Scene;
  /** Picture centre above the body centre (px). */
  private lift: number;
  private dragging = false;
  /** Dev: the finger holding him, and where on him it is (px). */
  private grip?: { pointer: Phaser.Input.Pointer; dx: number; dy: number };
  private lastGrounded = 0;
  /** Holding a rope: which side of him it is on, and how far (px) he still is from his place on it. */
  private hanging?: { side: -1 | 1; dx: number; dy: number; fresh: boolean };
  /** Speed (px per step) kept in the air after letting go of a rope. */
  private airVx = 0;

  /** (ox, oy): screen position of the world origin; (x, y): spawn position in world units. */
  constructor(scene: Phaser.Scene, ox: number, oy: number, x: number, y: number, walkIn = true) {
    // (x, y) is where Unity puts the body's centre; the picture's centre is higher, since the body
    // ends at the soles but stops short of the top of the head.
    this.scene = scene;
    this.lift = wu((SIZE.h - BODY.h) / 2);
    createBoyAnimations(scene);
    const bx = ox + wx(x);
    const by = oy + wy(y);
    this.sprite = scene.add.sprite(bx, by - this.lift, BOY_TEXTURE, 'idle-0');
    // The texture has TEX_SCALE px per original frame pixel (0.01 units), plus PAD around.
    this.sprite.setScale(wu(0.01) / TEX_SCALE);
    this.body = scene.matter.add.rectangle(bx, by, wu(BODY.w), wu(BODY.h), {
      label: 'boy',
      friction: 0,
      frictionStatic: 0,
      frictionAir: 0,
      restitution: 0,
      // Slightly rounded corners, so he does not snag on the seams between pieces.
      chamfer: { radius: 1.5 },
      // Passes into spikes' solids, so touching them kills him (Spike).
      collisionFilter: { category: 1, mask: 0xffffffff ^ SPIKE_CATEGORY },
    });
    Body.setMass(this.body, MASS);
    Body.setInertia(this.body, Infinity);
    this.endX = bx + wu(WALK_IN.distance);
    if (walkIn) {
      this.setVelocity(mv(WALK_IN.speed), 0);
      this.animate(1, 0);
    } else {
      this.started = true;
      this.animate(0, 0);
    }
  }

  /** Standing on something (BoyScript.isGrounded). */
  get isGrounded() {
    return this.ground.length > 0 || this.onButton || this.onDeck || this.onBoard;
  }

  /**
   * Standing, for the special button. Having landed he still trembles for a moment, out of contact
   * for some frames at a time, and a press just then must not be lost.
   */
  get isSettled() {
    return this.isGrounded || (this.scene.time.now - this.lastGrounded < SETTLE_MS && Math.abs(this.body.velocity.y) < SETTLE_VY);
  }

  /** Axis-aligned box of his collider. */
  get rect() {
    return boundsOf(this.body);
  }

  private setVelocity(x: number, y: number) {
    Body.setVelocity(this.body, { x, y });
  }

  /** His size against the usual (Level77 shrinks him to half). */
  private size = 1;

  /**
   * Grows or shrinks him (transform.localScale: Level77), his feet staying where they are.
   */
  setSize(k: number) {
    const f = k / this.size;
    if (f === 1) return;
    const up = this.antigravity ? -1 : 1;
    const h = this.body.bounds.max.y - this.body.bounds.min.y;
    Body.scale(this.body, f, f);
    Body.setMass(this.body, MASS);
    Body.setInertia(this.body, Infinity);
    Body.translate(this.body, { x: 0, y: (up * (h - h * f)) / 2 });
    this.lift *= f;
    this.sprite.setScale((wu(0.01) / TEX_SCALE) * k);
    this.size = k;
  }

  /** -1 left, 1 right, 0 stop (from the arrows). */
  setMove(dir: -1 | 0 | 1) {
    this.move = dir;
  }

  /** A level's own walking speed, jump and gravity (Level32: moveSpeed, jumpForce, gravityScale). */
  tune(t: { speed?: number; jump?: number; gravity?: number }) {
    if (t.speed !== undefined) this.speed = t.speed;
    if (t.jump !== undefined) this.jumpSpeed = t.jump;
    if (t.gravity !== undefined) {
      this.gravity = t.gravity;
      this.body.gravityScale = { x: t.gravity, y: t.gravity * (this.antigravity ? -1 : 1) };
    }
  }

  /** BoyScript.ToggleGravity: gravity pulls him up instead (or back down), and he turns over. */
  toggleGravity() {
    this.antigravity = !this.antigravity;
    this.body.gravityScale = { x: this.gravity, y: this.gravity * (this.antigravity ? -1 : 1) };
    this.sprite.setFlipY(this.antigravity);
  }

  /** Jump on the next update, if standing on something. */
  jump() {
    if (this.started) this.wantJump = true;
  }

  /** Stops and hides the boy (BoyScript.ForceFreeze: on reaching the exit). */
  freeze() {
    this.frozen = true;
    this.scene.matter.world.remove(this.body);
    this.sprite.setVisible(false);
    setWalkingSound(false);
  }

  /** Dev: hold him with the mouse or a finger and drop him anywhere. */
  enableDrag() {
    const sprite = this.sprite;
    sprite.setInteractive({ draggable: true, useHandCursor: true });
    const body = this.body as MBody & { ignoreGravity: boolean };
    sprite.on('dragstart', (pointer: Phaser.Input.Pointer) => {
      if (!this.alive) return;
      const at = pointer.positionToCamera(this.scene.cameras.main) as Phaser.Math.Vector2;
      this.grip = { pointer, dx: sprite.x - at.x, dy: sprite.y - at.y };
      this.dropRope();
      this.airVx = 0;
      this.started = true;
      this.doomed = false;
      this.dragging = true;
      body.ignoreGravity = true;
    });
    sprite.on('drag', () => this.followFinger());
    sprite.on('dragend', () => {
      this.dragging = false;
      this.grip = undefined;
      body.ignoreGravity = false;
      this.setVelocity(0, 0);
    });
  }

  /** Dev: the finger dragging him, if any. */
  get draggedBy() {
    return this.grip?.pointer;
  }

  /** Dev: under the finger holding him, wherever the camera is now. */
  followFinger() {
    if (!this.grip || !this.alive) return;
    const { pointer, dx, dy } = this.grip;
    const at = pointer.positionToCamera(this.scene.cameras.main) as Phaser.Math.Vector2;
    Body.setPosition(this.body, { x: at.x + dx, y: at.y + dy + this.lift });
    this.setVelocity(0, 0);
  }

  /** Can hold a rope: in play, at the controls and the right way up. */
  get canHang() {
    return !this.frozen && this.started && this.controlled && !this.held && !this.dragging && !this.antigravity;
  }

  get isHanging() {
    return !!this.hanging;
  }

  /** Catches a rope on this side of him: from now on it moves him (Rope). */
  catchRope(side: -1 | 1) {
    this.hanging = { side, dx: 0, dy: 0, fresh: true };
    this.airVx = 0;
    this.wantJump = false;
    this.lastCouldJump = -Infinity;
    this.setVelocity(0, 0);
    (this.body as MBody & { ignoreGravity: boolean }).ignoreGravity = true;
    setWalkingSound(false);
    this.sprite.setFlipX(side < 0);
    this.clip = 'hang';
    this.sprite.play(animKey('hang'));
  }

  /** His body's place when his hands are at (x, y) on a rope at this angle (0 down, + right). */
  placeOnRope(x: number, y: number, angle: number) {
    const h = this.hanging;
    if (!h) return;
    const d = -h.side * wu(ROPE_FRONT);
    const tx = x + d * Math.cos(angle);
    const ty = y - d * Math.sin(angle);
    if (h.fresh) {
      h.dx = this.body.position.x - tx;
      h.dy = this.body.position.y - ty;
      h.fresh = false;
    }
    this.placeBody(tx + h.dx, ty + h.dy);
  }

  placeBody(x: number, y: number) {
    Body.setPosition(this.body, { x, y });
    this.setVelocity(0, 0);
  }

  /** Every frame on a rope: his place on it, his picture leaning with it. */
  hangAt(x: number, y: number, angle: number, dt: number) {
    const h = this.hanging;
    if (!h) return;
    const k = Math.exp(-dt / CATCH_S);
    h.dx *= k;
    h.dy *= k;
    this.placeOnRope(x, y, angle);
    this.sprite.setRotation(-angle);
  }

  /** A jump pressed since the last call (on a rope: let go). */
  takeJump() {
    const j = this.wantJump;
    this.wantJump = false;
    return j;
  }

  /** Lets go of the rope at this speed (px per step). */
  leaveRope(vx: number, vy: number) {
    this.dropRope();
    this.airVx = vx;
    this.setVelocity(vx, vy);
  }

  private dropRope() {
    if (!this.hanging) return;
    this.hanging = undefined;
    (this.body as MBody & { ignoreGravity: boolean }).ignoreGravity = false;
    this.sprite.setRotation(0);
  }

  /** Carried up or down by a wind, at this speed (px per step). */
  blowUp(vy: number) {
    this.setVelocity(this.body.velocity.x, vy);
  }

  /** Which way he is trying to walk. */
  get moving() {
    return this.move;
  }

  /**
   * Moves him along with what he stands on (a floating deck): in Unity he was parented to it,
   * since his frictionless feet would not grip it.
   */
  carry(dx: number, dy: number) {
    Body.translate(this.body, { x: dx, y: dy });
  }

  /** Still in play: not dead and not gone through the exit. */
  get alive() {
    return !this.frozen;
  }

  /**
   * Drawn into a black hole (BlackWhole.SuckBoy): out of play, he glides to (x, y) in 1 s and
   * shrinks away (InExpo), then done().
   */
  suck(x: number, y: number, done: () => void) {
    if (this.frozen) return;
    this.frozen = true;
    this.scene.matter.world.remove(this.body);
    setWalkingSound(false);
    const s = this.sprite;
    s.anims.stop();
    s.scene.tweens.add({ targets: s, x, y, duration: 1000, ease: 'Linear' });
    s.scene.tweens.add({ targets: s, scale: 0, duration: 1000, ease: 'Expo.easeIn', onComplete: done });
  }

  /** Dies (BoyScript.Die): sound, the soul animation, then done() (the level restarts). */
  die(done: () => void) {
    if (this.frozen) return;
    this.frozen = true;
    this.scene.matter.world.remove(this.body);
    setWalkingSound(false);
    playSound('die');

    const s = this.sprite;
    const scene = s.scene;
    s.anims.stop();
    tapFeedback();

    // He bursts apart: head, body, arms and legs fly out of where he stood, spinning, fall,
    // bounce on the ground he stood on and fade.
    createBoyParts(scene);
    s.setVisible(false);
    const k = wu(0.01);
    const flip = s.flipX ? -1 : 1;
    // The frame's centre (the sprite's origin) and the soles, in frame units.
    const cx = FRAME.w / 2;
    const cy = FRAME.h / 2;
    const ground = s.y + (FRAME.h - cy) * k;
    const g = wu(GRAVITY);
    const rnd = Phaser.Math.FloatBetween;
    const pieces = (Object.keys(PARTS) as PartName[]).map((name) => {
      const part = PARTS[name];
      const [vx, vy] = DEATH.burst[name];
      const img = scene.add
        .image(s.x + (part.x - cx) * k * flip, s.y + (part.y - cy) * k, PARTS_TEXTURE, name)
        .setScale(s.scaleX)
        .setDepth(s.depth);
      return {
        img,
        vx: wu(vx * flip + rnd(-0.4, 0.4)),
        vy: -wu(vy + rnd(-0.5, 0.5)),
        spin: rnd(360, 900) * (Math.random() < 0.5 ? -1 : 1),
        // Rough resting half-height, so a piece lies on the ground rather than in it.
        rest: (Math.min(part.w, part.h) / 2) * k,
      };
    });
    const step = (_t: number, dtMs: number) => {
      const dt = Math.min(dtMs, 50) / 1000;
      for (const p of pieces) {
        p.vy += g * dt;
        p.img.x += p.vx * dt;
        p.img.y += p.vy * dt;
        p.img.angle += p.spin * dt;
        if (p.img.y > ground - p.rest && p.vy > 0) {
          p.img.y = ground - p.rest;
          p.vy *= -0.3;
          p.vx *= 0.55;
          p.spin *= 0.5;
        }
      }
    };
    scene.events.on('update', step);
    scene.tweens.add({ targets: pieces.map((p) => p.img), alpha: 0, delay: DEATH.fadeAfterMs, duration: DEATH.fadeMs });
    scene.events.once('shutdown', () => scene.events.off('update', step));

    scene.time.delayedCall(DEATH.restartMs, done);
  }

  /** Plays the clip for this state from its start, if it changed (BoyScript.SetAnimPosition). */
  private animate(x: number, y: number) {
    const clip = clipFor(x, y);
    if (clip === this.clip) return;
    this.clip = clip;
    this.sprite.play(animKey(clip));
  }

  /**
   * Whether he takes the controls. Several boys taking turns (multiBoys Switching): the idle
   * ones ignore them and stay put (BoyScript.Freeze: the box material with friction, linear
   * damping 10) and are drawn behind.
   */
  setControlled(on: boolean) {
    this.controlled = on;
    this.move = 0;
    this.wantJump = false;
    this.body.friction = on ? 0 : IDLE.friction;
    this.body.frictionStatic = on ? 0 : IDLE.frictionStatic;
    this.body.frictionAir = on ? 0 : IDLE.damping / 60;
    if (!on) this.animate(0, 0);
  }

  /** Called every frame after the physics step (BoyScript.Update). */
  update() {
    if (this.frozen) return;
    const up = this.antigravity ? -1 : 1;
    if (this.hanging) {
      this.ground = [];
      const a = this.sprite.rotation;
      this.dip = 0;
      this.sprite.setPosition(this.body.position.x + this.lift * Math.sin(a), this.body.position.y - this.lift * Math.cos(a));
      return;
    }
    // Eased, so that jumping out of a hollow or landing in one does not make the picture jerk.
    if (this.dipAt && !this.antigravity) {
      const depth = this.dipAt(this.body.position.x, this.body.bounds.max.y);
      this.dip += (depth - this.dip) * (1 - Math.exp(-STEP_MS / DIP_MS));
    } else this.dip = 0;
    this.sprite.setPosition(this.body.position.x, this.body.position.y - (this.lift - this.sink - this.dip) * up);
    const contacts = contactsOf(this.scene, this.body);
    // What he stands on (BoyScript.ChechColliding: normal.y > 0.85, |normal.x| < 0.55).
    // Upside down: what is above him (normal.y < -0.85).
    this.ground = contacts.filter((c) => c.ny * up > 0.85 && Math.abs(c.nx) < 0.55).map((c) => c.other);
    if (!this.started) {
      if (this.body.position.x > this.endX) {
        this.setVelocity(0, this.body.velocity.y);
        this.started = true;
        this.animate(0, 0);
      }
      return;
    }

    // An idle boy keeps whatever speed he has (it dies down) and stays still.
    if (!this.controlled) return;
    if (this.held) {
      this.move = 0;
      this.wantJump = false;
      this.setVelocity(0, this.body.velocity.y);
      setWalkingSound(false);
      this.animate(0, 0);
      return;
    }
    const grounded = this.isGrounded;
    if (this.move !== 0) this.sprite.setFlipX(this.move < 0);

    let vy = this.dragging ? 0 : this.body.velocity.y;
    // Unity jumps only on the very frame he stands. Touch input and the eye lag a few frames, so
    // a press just after he steps off an edge still jumps (COYOTE_MS). A press in the air does
    // nothing: he must land first.
    const now = this.scene.time.now;
    if (grounded && (this.onButton || this.onDeck || this.onBoard || Math.abs(vy) < mv(JUMP_MAX_VY))) this.lastCouldJump = now;
    if (this.wantJump && !this.doomed && (this.multiJump || now - this.lastCouldJump <= COYOTE_MS)) {
      this.lastCouldJump = -Infinity;
      vy = -mv(this.jumpSpeed) * up;
      playSound('jump');
    }
    this.wantJump = false;

    setWalkingSound(grounded && this.move !== 0);
    let vx = this.move * mv(this.speed);
    // Flung off a rope: he flies on until he lands or hits a wall.
    if (this.airVx && (grounded || contacts.some((c) => c.nx * this.airVx > 0 && Math.abs(c.nx) > 0.5))) this.airVx = 0;
    if (this.airVx) {
      if (this.move * this.airVx < 0) {
        const left = Math.abs(this.airVx) - mv(AIR_BRAKE) * (STEP_MS / 1000);
        this.airVx = left > 0 ? Math.sign(this.airVx) * left : 0;
        if (left > 0) vx = this.airVx;
      } else if (Math.abs(this.airVx) > Math.abs(vx)) vx = this.airVx;
    }
    vx += mv(this.wind);
    // Come down on a slanting mirror, he slips off it instead of hanging there.
    const slope = this.move === 0 && !grounded && contacts.find((c) => c.other.label === 'mirror' && c.ny > 0.5 && Math.abs(c.nx) > 0.5);
    if (slope) vx = -Math.sign(slope.nx) * mv(SLIP_SPEED);
    // Walking into a loose body (a box): in Unity his velocity is set every frame and each
    // contact shares momentum by mass (2 against the box's 10), so a box picks up speed
    // gradually and friction holds it below his walking pace. Matter would just shove it at his
    // speed, so the exchange is done here and he moves on with the box.
    const pushed = contacts.find((c) => !c.other.isStatic && c.nx * this.move > 0.5);
    if (pushed?.other.label === 'bomb') {
      // Too heavy to roll along with his feet: he stops at it, to jump over it or pick it up.
      const o = pushed.other;
      vx = 0;
      if (o.velocity.x * this.move > 0) Body.setVelocity(o, { x: 0, y: o.velocity.y });
    } else if (pushed) {
      const o = pushed.other;
      vx = (MASS * vx + o.mass * o.velocity.x) / (MASS + o.mass);
      Body.setVelocity(o, { x: vx, y: o.velocity.y });
    }
    // Standing on a ball: his material has no friction (so he never sticks to walls), which
    // makes him slip off a rolling ball at once. Here the ball's surface carries him as if
    // there were friction between them, so he can keep his balance near its edge.
    const ball = contacts.find((c) => c.other.label === 'ball' && c.ny > 0.85 && Math.abs(c.nx) < 0.55);
    if (ball) {
      const o = ball.other;
      // Surface velocity where he touches it: v + ω × r, with r = -n R (screen axes).
      const r = (o.bounds.max.x - o.bounds.min.x) / 2;
      vx += BALL_GRIP * (o.velocity.x + o.angularVelocity * ball.ny * r);
      // His weight rolls it away from the side he stands on, in proportion to how far he is
      // off its top, even within the width of his feet (where the physics alone feels
      // nothing): a little left of the top sends it gently right.
      const off = (this.body.position.x - o.position.x) / wu(1);
      const accel = -BALL_LEAN * off; // u/s²
      Body.setVelocity(o, { x: o.velocity.x + mv(accel) / 60, y: o.velocity.y });
    }
    this.setVelocity(vx, vy);
    // As in BoyScript: on the ground the walk/idle clips, in the air rising or falling. Resting
    // contacts leave a tiny vy jitter, so rising means clearly moving up (screen y grows down).
    if (grounded) this.lastGrounded = now;
    const vyUp = vy * up;
    const rising = vyUp < -mv(JUMP_MAX_VY);
    const onGround = !rising && now - this.lastGrounded <= GROUND_GRACE_MS;
    this.animate(this.move, onGround ? 0 : vyUp < 0 ? 1 : -1);
  }
}
