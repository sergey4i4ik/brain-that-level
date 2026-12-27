import Phaser from 'phaser';
import { playSound } from '../audio';
import { boundsOf, staticPolygon, type MBody } from '../physics';
import { wu, wx, wy } from '../world';
import type { Boy } from './Boy';

// Teleport.prefab: a doorway drawn in code (Frame: dark blue, 0.9 x 1.15; Bg: black, 0.8 x 1.05,
// both 0.15 above the root) standing on a button base (Button.png#Button_0 at 0.85 scale, 0.4
// below the root), which is solid. Standing on the base near its centre (Teleport.CheckInCenter:
// within 0.51 of it) sends the boy to the paired teleport: he fades out (0.3 s), appears on the
// other base and fades in (0.3 s). The other one does not send him back until he steps off it.

const FRAME = { y: 0.15, w: 0.9, h: 1.15, color: 0x003464 };
// Teleport.SetColors: a cloner's frame is dark green, its and its target's inside dark grey.
const CLONER = { frame: 0x014d00, bg: 0x242424 };
const BG = { y: 0.15, w: 0.8, h: 1.05, color: 0x000000, alpha: 0.96 };
const BASE = { y: -0.4, scale: 0.85, w: 1.34, h: 0.13 };
/** Its picture goes this much on into what it stands on, as a button's does (FloorButton). */
const SUNK = 0.03;
// Button_0's PolygonCollider2D, around its centre (y up), before its scale.
const BASE_POLY = [
  [-0.63, 0.063],
  [-0.67, -0.065],
  [0.67, -0.065],
  [0.63, 0.063],
];
const CENTRE_RANGE = 0.51;
// A hollow one has nothing to stand on: no base, it hangs on a nail like a picture (the owner's choice).
const HANGER = { x: 0.3, rise: 0.27, line: 0.035, nail: 0.055, eye: 0.04 };
const FADE_MS = 300;
const STAND_TOLERANCE = 4;

export interface TeleportPlacement {
  x: number;
  y: number;
  /** Base offset below the root when a level moves it (default -0.4). */
  baseY?: number;
  /** Not there until the level shows it (an inactive GameObject: Level40.ShowTeleport). */
  hidden?: boolean;
  /** Only a picture, hung on the wall: a boy who comes out of it falls straight down. */
  hollow?: boolean;
  /** Index of the paired teleport in the level's list (none: it only receives). */
  target?: number;
  /**
   * A cloner (clonnerType Boy): a boy standing in it is not sent but copied: a new boy appears on
   * the target, if nothing stands there, and takes the controls (Teleport.Clone).
   */
  cloner?: true | 'box';
}

export class Teleport {
  target?: Teleport;
  private scene: Phaser.Scene;
  /** Centre of the base and its top edge (screen px). */
  private base: { x: number; y: number; top: number; halfW: number };
  /** Boys just sent here: not sent back until they step off. */
  private arrived = new Set<Boy>();
  /** Boys on their way out (fading). */
  private static busy = new Set<Boy>();
  private parts: Phaser.GameObjects.Components.Visible[] = [];
  private body: MBody;
  private hollow: boolean;
  private frame: Phaser.GameObjects.Rectangle;
  private bg: Phaser.GameObjects.Rectangle;
  readonly cloner: boolean;
  /** Copies boxes instead of boys (clonnerType MovingObject). */
  readonly clonesBoxes: boolean;
  /** Set by the level for a cloner: makes the copy standing on `at` (of `box` for a box cloner). */
  onClone?: (at: Teleport, box?: MBody) => void;
  private arrivedBoxes = new Set<MBody>();
  active = true;

  /** (ox, oy): screen position of the world origin. */
  constructor(scene: Phaser.Scene, ox: number, oy: number, p: TeleportPlacement) {
    this.scene = scene;
    const cx = ox + wx(p.x);
    this.cloner = !!p.cloner;
    this.clonesBoxes = p.cloner === 'box';
    this.frame = scene.add.rectangle(cx, oy + wy(p.y + FRAME.y), wu(FRAME.w), wu(FRAME.h), this.cloner ? CLONER.frame : FRAME.color);
    this.bg = scene.add.rectangle(cx, oy + wy(p.y + BG.y), wu(BG.w), wu(BG.h), this.cloner ? CLONER.bg : BG.color, this.cloner ? 1 : BG.alpha);
    this.parts.push(this.frame, this.bg);
    if (p.hollow) this.hang(cx, oy + wy(p.y + FRAME.y + FRAME.h / 2));
    const by = oy + wy(p.y + (p.baseY ?? BASE.y));
    const sunk = wu(SUNK * BASE.scale);
    if (!p.hollow) this.parts.push(scene.add.image(cx, by + sunk / 2, 'button-base').setDisplaySize(wu(BASE.w * BASE.scale), wu(BASE.h * BASE.scale) + sunk));
    const body = (this.body = staticPolygon(
      scene,
      BASE_POLY.map(([px, py]) => ({ x: cx + wx(px * BASE.scale), y: by + wy(py * BASE.scale) })),
      'teleport',
    ));
    this.base = { x: cx, y: by, top: body.bounds.min.y, halfW: (body.bounds.max.x - body.bounds.min.x) / 2 };
    Teleport.busy.clear();
    this.hollow = !!p.hollow;
    if (this.hollow) this.body.collisionFilter.mask = 0;
    if (p.hidden) this.setActive(false);
  }

  /** The cord from the frame's top edge up to a nail over its middle. */
  private hang(cx: number, top: number) {
    const g = this.scene.add.graphics();
    const nail = top - wu(HANGER.rise);
    g.lineStyle(wu(HANGER.line), 0x000000).fillStyle(0x000000);
    g.beginPath().moveTo(cx - wu(HANGER.x), top).lineTo(cx, nail).lineTo(cx + wu(HANGER.x), top).strokePath();
    g.fillCircle(cx, nail, wu(HANGER.nail));
    for (const side of [-1, 1]) g.fillCircle(cx + side * wu(HANGER.x), top, wu(HANGER.eye));
    this.parts.push(g);
  }

  /** A cloner's target: dark grey inside. */
  markClonerTarget() {
    this.bg.setFillStyle(CLONER.bg, 1);
  }

  /** Where a boy appears on it: centre x and the base's top (screen px). */
  get landing() {
    return { x: this.base.x, top: this.base.top };
  }

  /** Teleport.SomethingOn: a boy (or a box) standing on it. */
  occupied(boys: Boy[], boxes: MBody[] = []) {
    return boys.some((b) => b.alive && this.isStandingOn(b)) || boxes.some((b) => this.bodyOn(b));
  }

  /**
   * A box cloner, every frame: a box set down in its middle is copied onto the target; taken off
   * and set down again, copied again. boxes: those not in someone's hands.
   */
  updateBoxes(boxes: MBody[], boys: Boy[]) {
    if (!this.active || !this.clonesBoxes || !this.target?.active) return;
    for (const b of this.arrivedBoxes) if (!boxes.includes(b) || !this.bodyOn(b)) this.arrivedBoxes.delete(b);
    for (const b of boxes) {
      if (!this.bodyOn(b)) continue;
      if (this.arrivedBoxes.has(b)) continue;
      if (Math.hypot(b.position.x - this.base.x, b.position.y - this.base.y) / wu(1) >= CENTRE_RANGE + 0.2) continue;
      this.arrivedBoxes.add(b);
      if (!this.target.occupied(boys, boxes)) this.onClone?.(this.target, b);
    }
  }

  private bodyOn(body: MBody) {
    const b = boundsOf(body);
    return Math.abs(b.bottom - this.base.top) <= STAND_TOLERANCE + 2 && b.right > this.base.x - this.base.halfW && b.left < this.base.x + this.base.halfW;
  }

  /** GameObject.SetActive: hidden, it neither shows, stands, sends nor receives. */
  setActive(on: boolean) {
    if (on === this.active) return;
    this.active = on;
    for (const o of this.parts) o.setVisible(on);
    this.body.collisionFilter.mask = on ? 0xffffffff : 0;
  }

  /** Every frame after the boys' update: sends a boy standing in the middle of it away. */
  update(boys: Boy[]) {
    if (!this.active || this.clonesBoxes) return;
    for (const boy of boys) {
      const on = boy.alive && this.isStandingOn(boy);
      if (!on) {
        this.arrived.delete(boy);
        continue;
      }
      if (!this.target?.active || this.arrived.has(boy) || Teleport.busy.has(boy)) continue;
      const dx = (boy.body.position.x - this.base.x) / wu(1);
      const dy = (boy.body.position.y - this.base.y) / wu(1);
      if (Math.hypot(dx, dy) >= CENTRE_RANGE) continue;
      if (!this.cloner) this.send(boy);
      else {
        // Once per stepping on; nothing comes out where someone already stands.
        this.arrived.add(boy);
        if (!this.target.occupied(boys)) this.onClone?.(this.target);
      }
    }
  }

  private isStandingOn(boy: Boy) {
    const b = boundsOf(boy.body);
    return Math.abs(b.bottom - this.base.top) <= STAND_TOLERANCE && b.right > this.base.x - this.base.halfW && b.left < this.base.x + this.base.halfW;
  }

  /** Teleport.Disappear: fade out, then the target takes him (Appear). */
  private send(boy: Boy) {
    const target = this.target;
    if (!target) return;
    Teleport.busy.add(boy);
    playSound('teleport');
    this.scene.tweens.add({
      targets: boy.sprite,
      alpha: 0,
      duration: FADE_MS,
      onComplete: () => {
        Teleport.busy.delete(boy);
        if (boy.alive) target.receive(boy);
      },
    });
  }

  /** Teleport.Appear: put him on this base, centred, and fade him in. */
  private receive(boy: Boy) {
    this.arrived.add(boy);
    const b = boundsOf(boy.body);
    boy.carry(this.base.x - boy.body.position.x, this.base.top - b.bottom);
    // Nothing under his feet: no jumping off the air in the first moment.
    if (this.hollow) boy.doomed = true;
    this.scene.tweens.add({ targets: boy.sprite, alpha: 1, duration: FADE_MS });
  }
}
