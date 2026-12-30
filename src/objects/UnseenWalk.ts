import type Phaser from 'phaser';
import { playSound } from '../audio';
import { STEP_MS } from '../fixedStep';
import { boundsOf, GRAVITY, mv } from '../physics';
import { type Boy, COYOTE_MS, JUMP, SPEED } from './Boy';
import { SPIKE_CATEGORY } from './Spike';

/** Falling: what a step adds to the speed (px per step). */
const FALL = mv(GRAVITY) / 60;

/**
 * Where the boy would be by now if he were not held: he is walked by ear (record-replay). Steps,
 * silence in the air and jumps sound as they will when he really goes: walls and boxes count, and
 * a jump pressed in the air does nothing. Spikes give nothing away.
 */
export class UnseenWalk {
  private boy: Boy;
  private at: Phaser.Geom.Rectangle;
  private solids: Phaser.Geom.Rectangle[];
  private maxX: number;
  private vy = 0;
  private airMs = 0;
  private wantJump = false;
  private dir: -1 | 0 | 1 = 0;

  /** maxX: he goes no further (px), out of the room. */
  constructor(scene: Phaser.Scene, boy: Boy, maxX: number) {
    this.boy = boy;
    this.maxX = maxX;
    this.at = boundsOf(boy.body);
    this.solids = scene.matter.world
      .getAllBodies()
      .filter((b) => b.isStatic && !b.isSensor && b.collisionFilter.category !== SPIKE_CATEGORY)
      .map(boundsOf);
    // The engine lets him sink a little into what he stands on.
    const under = this.hit();
    if (under) this.at.y = under.top - this.at.height;
  }

  move(dir: -1 | 0 | 1) {
    this.dir = dir;
  }

  jump() {
    this.wantJump = true;
  }

  /** Every step of the level. */
  update() {
    const { at } = this;
    if (this.wantJump && this.airMs <= COYOTE_MS) {
      this.vy = -mv(JUMP);
      this.airMs = Infinity;
      playSound('jump');
    }
    this.wantJump = false;

    at.x = Math.min(at.x + this.dir * mv(SPEED), this.maxX);
    const wall = this.hit();
    if (wall) at.x = this.dir > 0 ? wall.left - at.width : wall.right;

    this.vy += FALL;
    at.y += this.vy;
    const floor = this.hit();
    if (floor) {
      at.y = this.vy > 0 ? floor.top - at.height : floor.bottom;
      this.airMs = this.vy > 0 ? 0 : this.airMs;
      this.vy = 0;
    } else this.airMs += STEP_MS;
    this.boy.unseenSteps = this.dir !== 0 && this.airMs === 0;
    this.boy.unseenAt = { x: at.centerX, y: at.centerY };
  }

  stop() {
    this.boy.unseenSteps = false;
    this.boy.unseenAt = undefined;
  }

  /** What he has run into; standing right against it is not that. */
  private hit() {
    const { left, right, top, bottom } = this.at;
    const e = 0.01;
    return this.solids.find((s) => right > s.left + e && left < s.right - e && bottom > s.top + e && top < s.bottom - e);
  }
}
