import Phaser from 'phaser';
import { playSound } from '../audio';
import { Body, boundsOf, type MBody, mv } from '../physics';
import { wu, wx, wy } from '../world';
import type { Boy } from './Boy';

// Jumper.prefab: a spring drawn from simple shapes. A black foot (Bottom: 0.63 x 0.1, 0.171
// below the root), two black legs (0.085 wide, 0.12 either side) and a red cap on top
// (Button.png#Button_1 at half width: 0.62 x 0.1, 0.13 above the root). Its Rigidbody2D is
// dynamic (mass 10, MovingObject's material), so it falls and the boy can push it along.
//
// Landing on the cap from above (Jumper.OnCollisionEnter2D: a near-vertical contact) carries
// the one who landed down with the cap (0.199 in 0.05 s), then up past its rest (0.095 in
// 0.04 s), throws him up at 9.5 units/s with the jump sound, and the cap settles back (0.035 s).

const FOOT = { y: -0.171, w: 0.63, h: 0.1 };
const LEGS = { x: 0.12, w: 0.085 };
const CAP = { y: 0.13, w: 0.62, h: 0.1 };
// Colliders: the foot's box (0.08 high, 0.01 above its centre) and the cap's; one box from the
// foot's bottom to the cap's top stands in for both (nothing fits in the gap between them).
const BODY = { bottom: FOOT.y + 0.01 - 0.04, top: CAP.y + CAP.h / 2, w: FOOT.w };
const MASS = 10;
const MATERIAL = { friction: 0.4, frictionStatic: 0.5, restitution: 0, frictionAir: 0 };
const PRESS = { down: -0.199, downMs: 50, up: 0.095, upMs: 40, backMs: 35 };
const THROW = 9.5;
// How close (px) a body's bottom must be to the cap's top to count as landing on it.
const STAND_TOLERANCE = 4;
const SINK_TOLERANCE = 12;

export interface JumperPlacement {
  x: number;
  y: number;
  /** Wider foot and cap (localScale.x of Bottom, default 0.63, and of the cap, default 0.5). */
  wide?: { foot: number; cap: number };
  /** Throw speed (jumpForce, default 9.5). */
  force?: number;
  /** Upside down under the ceiling (localScale.y -1, gravityScale -1): throws down. */
  flip?: boolean;
}

export class Jumper {
  readonly body: MBody;
  private scene: Phaser.Scene;
  private foot: Phaser.GameObjects.Rectangle;
  private legs: Phaser.GameObjects.Rectangle[];
  private cap: Phaser.GameObjects.Image;
  /** Root position relative to the body's centre (px). */
  private rootDy: number;
  /** The cap's offset from its rest (units, up). */
  private press = { y: 0 };
  /** Being thrown: the one riding it down and up. */
  private rider?: MBody;
  private riderBoy?: Boy;
  /** Bodies resting on it last frame (a landing is a new one). */
  private on = new Set<MBody>();

  private force: number;
  /** 1, or -1 upside down: every height is turned over. */
  private s: number;

  constructor(scene: Phaser.Scene, ox: number, oy: number, p: JumperPlacement) {
    this.force = p.force ?? THROW;
    this.scene = scene;
    const s = (this.s = p.flip ? -1 : 1);
    const x = ox + wx(p.x);
    const rootY = oy + wy(p.y);
    const cy = rootY + s * wy((BODY.top + BODY.bottom) / 2);
    this.rootDy = rootY - cy;
    this.legs = [-1, 1].map((s) => scene.add.rectangle(x + wx(s * LEGS.x), rootY, wu(LEGS.w), 1, 0x000000));
    const footW = p.wide?.foot ?? FOOT.w;
    const capW = p.wide ? p.wide.cap * 1.24 : CAP.w;
    this.foot = scene.add.rectangle(x, rootY + s * wy(FOOT.y), wu(footW), wu(FOOT.h), 0x000000);
    this.cap = scene.add.image(x, rootY + s * wy(CAP.y), 'button-top').setDisplaySize(wu(capW), wu(CAP.h)).setFlipY(s < 0);
    this.body = scene.matter.add.rectangle(x, cy, wu(footW), wu(BODY.top - BODY.bottom), { label: 'jumper', ...MATERIAL });
    Body.setMass(this.body, MASS);
    // It slides but never tips over.
    Body.setInertia(this.body, Infinity);
    if (s < 0) this.body.gravityScale = { x: 1, y: -1 };
    this.draw();
  }

  /**
   * Called every frame after the physics step with what can land on it (bodies, and the boys
   * to move their pictures with the cap).
   */
  update(bodies: MBody[], boys: Boy[]) {
    if (this.rider) {
      // Riding the cap: held on it (his picture follows the cap) until thrown.
      const vy = this.rider.velocity.y;
      Body.setVelocity(this.rider, { x: this.rider.velocity.x, y: this.s > 0 ? Math.min(vy, 0) : Math.max(vy, 0) });
      if (this.riderBoy) this.riderBoy.sink = -wu(this.press.y);
    } else {
      const now = new Set(bodies.filter((b) => this.isOn(b)));
      const landed = [...now].find((b) => !this.on.has(b));
      this.on = now;
      if (landed) this.throwUp(landed, boys.find((b) => b.body === landed));
    }
    this.draw();
  }

  private isOn(body: MBody) {
    if (body.velocity.y * this.s < -0.5) return false;
    const b = boundsOf(body);
    // Upside down: what presses up against its underside.
    const gap = this.s > 0 ? this.body.bounds.min.y - b.bottom : b.top - this.body.bounds.max.y;
    // Anywhere on the cap's top, even standing on its edge (a few px overlap, not a corner).
    const c = this.body.bounds;
    const overlap = Math.min(b.right, c.max.x) - Math.max(b.left, c.min.x);
    return gap <= STAND_TOLERANCE && gap >= -SINK_TOLERANCE && overlap > 3;
  }

  private throwUp(rider: MBody, boy?: Boy) {
    this.rider = rider;
    this.riderBoy = boy;
    const tweens = this.scene.tweens;
    tweens.killTweensOf(this.press);
    tweens.chain({
      targets: this.press,
      tweens: [
        { y: PRESS.down, duration: PRESS.downMs },
        {
          y: PRESS.up,
          duration: PRESS.upMs,
          onComplete: () => {
            playSound('jump');
            Body.setVelocity(rider, { x: rider.velocity.x, y: -mv(this.force) * this.s });
            if (this.riderBoy) this.riderBoy.sink = 0;
            this.rider = this.riderBoy = undefined;
            this.on.clear();
          },
        },
        { y: 0, duration: PRESS.backMs },
      ],
    });
  }

  private draw() {
    const x = this.body.position.x;
    const rootY = this.body.position.y + this.rootDy;
    const capY = rootY + this.s * wy(CAP.y + this.press.y);
    const footY = rootY + this.s * wy(FOOT.y);
    this.cap.setPosition(x, capY);
    this.foot.setPosition(x, footY);
    // The legs stretch from the foot to the cap, so the spring squashes and stretches.
    for (const [i, leg] of this.legs.entries()) {
      leg.setPosition(x + wx((i === 0 ? -1 : 1) * LEGS.x), (capY + footY) / 2);
      leg.setSize(wu(LEGS.w), Math.max(1, Math.abs(footY - capY)));
    }
  }
}
