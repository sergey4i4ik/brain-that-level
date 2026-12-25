import Phaser from 'phaser';
import { playSound } from '../audio';
import { Bodies, Body, contactsOf, GRAVITY, type MBody, mv, staticPolygon } from '../physics';
import { wu, wx, wy } from '../world';
import type { Boy } from './Boy';
import { SPIKE_CATEGORY } from './Spike';

// A seesaw (new in the port, not from Unity): a board on a stand, tipped by whatever is on it.
//
// The board is a real body in the physics that can turn but never move: no inverse mass, only
// inertia, and put back on its axle every step. Boxes weigh on it through their contacts, so a heavy
// one at one end holds the other up. The boys do not collide with it: with no friction and an upright
// body they would hop and slip on a slope. The board carries them instead (carry): it keeps their
// feet on it, takes their weight and landings, and lets them go when it throws them up.

/** Half the board's length, its thickness in the middle (it thins out to the tips), units. */
const LENGTH = 4.6;
const THICK = 0.24;
/** The tips' own thickness. */
const TIP = 0.05;
/** How far it tips before the lower end is on the floor. */
const TILT = Phaser.Math.DegToRad(18);
/** How far past that a load may press it (rad). */
const SINK = 0.002;
/** The board's weight as far as turning goes (the boy is 2, a box 10). */
const MASS = 3;
const DAMPING = 0.012;
const MATERIAL = { friction: 0.9, frictionStatic: 1.2, restitution: 0 };
/** A box on it creeping slower than this along the slope stays put (units/s). */
const HOLD_SPEED = 0.35;
const LOOK = { color: 0x000000, axle: 0xd21b08, shine: 0xff8a70, axleR: 0.075 };
/** An end landing on the floor makes a sound from this speed (rad/s). */
const THUD_SPEED = 0.35;
/** Feet this far under the top still step onto it, this far over it still stay on (units). */
const STEP_UP = 0.3;
const STICK = 0.05;
/** Going up faster than the board by this, he leaves it (a jump, or thrown up; units/s). */
const LEAVE_SPEED = 0.7;

export interface SeesawPlacement {
  x: number;
  /** The floor it stands on (its top): the room's floor by default. */
  y?: number;
  /** The board's length (default 4.6). */
  length?: number;
  /** Which end is down at the start. */
  down?: 'left' | 'right';
}

export class Seesaw {
  readonly body: MBody;
  private board: Phaser.GameObjects.Graphics;
  private axle: { x: number; y: number };
  /** The angle with an end on the floor. */
  private limit: number;
  private half: number;
  private thick: number;
  private boys: Boy[] = [];
  private riders = new Set<Boy>();
  private lastSpin = 0;
  private landed = true;

  constructor(scene: Phaser.Scene, ox: number, oy: number, p: SeesawPlacement) {
    const half = wu((p.length ?? LENGTH) / 2);
    const thick = wu(THICK);
    const floor = oy + wy(p.y ?? -2.465);
    // High enough for the upper corner of the tip to come down exactly to the floor's level.
    const height = half * Math.sin(TILT) - (thick / 2 - wu(TIP)) * Math.cos(TILT);
    this.axle = { x: ox + wx(p.x), y: floor - height };
    this.limit = TILT;
    this.half = half;
    this.thick = thick;

    this.buildStand(scene, floor, height, thick);
    this.board = scene.add.graphics({ x: this.axle.x, y: this.axle.y });
    this.drawBoard(half, thick);

    // Flat on top, thinning out underneath towards the tips, so that he walks onto it from the floor.
    const t = thick / 2;
    const points = [
      { x: -half, y: -t },
      { x: half, y: -t },
      { x: half, y: -t + wu(TIP) },
      { x: half * 0.35, y: t },
      { x: -half * 0.35, y: t },
      { x: -half, y: -t + wu(TIP) },
    ] as MatterJS.Vector[];
    this.body = Bodies.fromVertices(this.axle.x, this.axle.y, [points], {
      label: 'seesaw',
      ...MATERIAL,
      frictionAir: DAMPING,
      // The boys' masks leave the spikes' category out: they pass through.
      collisionFilter: { category: SPIKE_CATEGORY, mask: 0xffffffff, group: 0 },
    }) as unknown as MBody;
    const body = this.body as MBody & { ignoreGravity: boolean; inverseInertia: number };
    // The axle is the middle of the outline, a little off its centre of mass.
    const centre = { x: this.axle.x, y: this.axle.y + (body.position.y - (body.bounds.min.y + t)) };
    body.ignoreGravity = true;
    body.mass = Infinity;
    body.inverseMass = 0;
    body.inertia = (MASS * (half * 2) ** 2) / 12;
    body.inverseInertia = 1 / body.inertia;
    scene.matter.world.add(body);
    const pin = () => {
      const a = body.angle;
      const off = centre.y - this.axle.y;
      Body.setPosition(body, { x: this.axle.x - Math.sin(a) * off, y: this.axle.y + Math.cos(a) * off });
      Body.setVelocity(body, { x: 0, y: 0 });
    };
    Body.setAngle(body, p.down === 'right' ? this.limit : -this.limit);
    pin();
    scene.matter.world.on('beforeupdate', pin);
    scene.matter.world.on('afterupdate', () => {
      // The floor stops the ends; what still sinks in under a load is put right here.
      if (Math.abs(body.angle) > this.limit + SINK) {
        Body.setAngle(body, Math.sign(body.angle) * (this.limit + SINK));
        Body.setAngularVelocity(body, 0);
      }
      pin();
      this.holdBoxes(scene);
      for (const boy of this.boys) this.carry(boy);
    });
    this.place();
  }

  /** The angle, clockwise (right end down) above 0. */
  get angle() {
    return this.body.angle;
  }

  /** Called every frame after the physics step, before the boys' own update. */
  update(boys: Boy[]) {
    this.boys = boys;
    this.place();
    const spin = this.body.angularVelocity * 60;
    const down = Math.abs(this.body.angle) > this.limit - 0.02;
    if (down && !this.landed && Math.abs(this.lastSpin) > THUD_SPEED) playSound('thud');
    this.landed = down;
    this.lastSpin = spin;
  }

  /** The board's top at this distance from the axle (px), as a screen y. */
  private topAt(dx: number) {
    const a = this.body.angle;
    return this.axle.y + dx * Math.tan(a) - this.thick / 2 / Math.cos(a);
  }

  /** After every physics step: a boy on the board stays on it and weighs on it. */
  private carry(boy: Boy) {
    const { body } = boy;
    const was = this.riders.delete(boy);
    if (was) boy.onBoard = false;
    if (!boy.alive || boy.isHanging || boy.antigravity) return;
    const dx = body.position.x - this.axle.x;
    const reach = this.half * Math.cos(this.body.angle);
    if (Math.abs(dx) > reach + wu(0.06)) return this.keepOut(boy, dx, reach);
    const top = this.topAt(dx);
    const over = top - body.bounds.max.y;
    if (over < -wu(STEP_UP)) return this.keepOut(boy, dx, reach);
    if (over > (was ? wu(STICK) : 0)) return;
    // How fast the board goes under him (px per step, down), with his own way along the slope.
    const spin = this.body.angularVelocity;
    const under = spin * dx + body.velocity.x * Math.tan(this.body.angle);
    if (body.velocity.y < under - mv(LEAVE_SPEED)) return;

    // His weight, and his speed when he comes down on it, turn the two of them together.
    const inertia = (this.body as MBody & { inertia: number }).inertia + body.mass * dx * dx;
    const hit = was ? 0 : Math.max(0, body.velocity.y - under);
    const pull = mv(GRAVITY / 60) * Math.cos(this.body.angle);
    let next = spin + (body.mass * dx * (hit + pull)) / inertia;
    // Down on the floor already: nowhere to go.
    if (Math.abs(this.body.angle) >= this.limit - 0.002 && next * this.body.angle > 0) next = 0;
    Body.setAngularVelocity(this.body, next);
    Body.setPosition(body, { x: body.position.x, y: body.position.y + over });
    Body.setVelocity(body, { x: body.velocity.x, y: next * dx + body.velocity.x * Math.tan(this.body.angle) });
    this.riders.add(boy);
    boy.onBoard = true;
  }

  /** The engine lets a box creep down even a slope its friction should hold it on: it stays. */
  private holdBoxes(scene: Phaser.Scene) {
    const spin = this.body.angularVelocity;
    const cos = Math.cos(this.body.angle);
    const sin = Math.sin(this.body.angle);
    for (const { other } of contactsOf(scene, this.body)) {
      if (other.isStatic) continue;
      // Its speed along the slope against the board's, all but taken away.
      const vx = other.velocity.x + spin * (other.position.y - this.axle.y);
      const vy = other.velocity.y - spin * (other.position.x - this.axle.x);
      const along = vx * cos + vy * sin;
      if (Math.abs(along) > mv(HOLD_SPEED) || Math.abs(other.angularVelocity - spin) > 0.01) continue;
      Body.setVelocity(other, { x: other.velocity.x - along * cos, y: other.velocity.y - along * sin });
    }
  }

  /** Under a raised end or against its tip: he goes no further in than his head fits. */
  private keepOut(boy: Boy, dx: number, reach: number) {
    const { body } = boy;
    const side = Math.sign(dx) || 1;
    const half = (body.bounds.max.x - body.bounds.min.x) / 2;
    const inner = Math.abs(dx) - half;
    // Nor does a low end stop him: he steps onto it.
    if (inner >= reach || this.topAt(reach * side) > body.bounds.max.y - wu(STEP_UP)) return;
    // The underside where his inner side is, and where it would clear his head.
    const slope = Math.tan(this.body.angle) * side; // down towards the tip above 0
    const under = (r: number) => this.topAt(r * side) + wu(TIP) + ((this.thick - wu(TIP)) * Math.max(0, 1 - r / reach)) / 0.65;
    const head = body.bounds.min.y;
    if (under(Math.max(0, inner)) <= head) return;
    let r = Math.max(0, inner);
    if (slope < 0) while (r < reach && under(r) > head) r += 1;
    else r = reach;
    Body.setPosition(body, { x: this.axle.x + side * (r + half), y: body.position.y });
    if (body.velocity.x * side < 0) Body.setVelocity(body, { x: 0, y: body.velocity.y });
  }

  private place() {
    this.board.setRotation(this.body.angle);
  }

  /** The stand: a stump widening to the floor, its top just under the board. */
  private buildStand(scene: Phaser.Scene, floor: number, height: number, thick: number) {
    const { x } = this.axle;
    const top = floor - height + thick / 2 + 3;
    const at = (dx: number, y: number) => ({ x: x + wu(dx), y });
    const h = floor - top;
    const solid = [at(-0.1, top), at(0.1, top), at(0.42, floor + 4), at(-0.42, floor + 4)];
    // Not for the board itself (the spikes' category), which turns close above it.
    staticPolygon(scene, solid).collisionFilter.mask = 0xffffffff ^ SPIKE_CATEGORY;
    const outline = [
      at(-0.1, top - 8), at(0.09, top - 8), at(0.15, top + h * 0.22), at(0.2, top + h * 0.3), at(0.25, top + h * 0.62),
      at(0.34, top + h * 0.7), at(0.45, floor + 4), at(-0.43, floor + 4), at(-0.36, top + h * 0.78), at(-0.27, top + h * 0.7),
      at(-0.21, top + h * 0.36), at(-0.14, top + h * 0.26),
    ];
    scene.add.graphics().fillStyle(LOOK.color).fillPoints(outline as Phaser.Math.Vector2[], true);
  }

  /** The board like the other planks: black, chipped ends and a crack; a red pin for the axle. */
  private drawBoard(half: number, thick: number) {
    const t = thick / 2;
    const tip = -t + wu(TIP);
    const g = this.board.fillStyle(LOOK.color);
    const side = (s: 1 | -1) => [
      { x: s * half, y: -t },
      { x: s * half, y: tip },
      { x: s * half * 0.93, y: tip + 2 },
      { x: s * half * 0.9, y: tip + (t - tip) * 0.3 },
      { x: s * half * 0.66, y: tip + (t - tip) * 0.5 },
      { x: s * half * 0.63, y: tip + (t - tip) * 0.72 },
      { x: s * half * 0.35, y: t },
    ];
    g.fillPoints([...side(1), ...side(-1).reverse()] as Phaser.Math.Vector2[], true);
    const r = wu(LOOK.axleR);
    g.fillStyle(LOOK.axle).fillCircle(0, 0, r);
    g.fillStyle(LOOK.shine, 0.85).fillCircle(-r * 0.3, -r * 0.35, r * 0.28);
  }
}
