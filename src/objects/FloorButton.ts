import Phaser from 'phaser';
import { playSound } from '../audio';
import { Body, boundsOf, type MBody, staticPolygon } from '../physics';
import { wu, wx, wy } from '../world';

// Button.prefab, in world units from the prefab's origin: a red cap (Button.png#Button_1,
// 1.24 x 0.10) resting on a black base (#Button_0, 1.34 x 0.13). Pressing slides the cap down
// behind the base (ButtonScript: height - 0.03 in 0.2 s, back up in 0.1 s).
const TOP = { y: -2.29, w: 1.24, h: 0.1 };
const BASE = { y: -2.4, w: 1.34, h: 0.13 };
/** The base's picture goes this much on into what it stands on, so that no light shows between them. */
const SUNK = 0.03;
const TRAVEL = TOP.h - 0.03;
// Solid parts: the cap's and base's PolygonCollider2D trapezoids (points around each part's
// centre, y up). Their sloped sides let the boy walk up onto the button.
const TOP_POLY = [
  [-0.5717, 0.05],
  [-0.6171, -0.05],
  [0.6146, -0.05],
  [0.5598, 0.05],
];
const BASE_POLY = [
  [-0.6097, 0.063],
  [-0.6743, -0.063],
  [0.6717, -0.063],
  [0.6056, 0.063],
];
// How close (px) a body's bottom must be to the cap's top to count as resting on it. Generous
// enough that the boy, falling after the sinking cap, still counts as on it.
const STAND_TOLERANCE = 4;
// How far (px) a body may be pressed into the cap and still count as on it: landing from a
// height it sinks in for a frame before the physics pushes it out (dropped from mid-screen it
// falls ~17 px a frame), and that must not let the button up and press it again (a doubled
// click). About the cap and base together.
const SINK_TOLERANCE = 24;
// And it lets up only once nothing has been on it for this many frames in a row, so a single
// frame lost in a landing cannot do it either.
const OFF_FRAMES = 3;

/** SVG textures, rasterised at 3x their 1px-per-Unity-pixel viewBox so they stay sharp. */
export function preloadFloorButton(load: Phaser.Loader.LoaderPlugin) {
  load.svg('button-top', 'assets/objects/button-top.svg', { scale: 3 });
  load.svg('button-base', 'assets/objects/button-base.svg', { scale: 3 });
}

/**
 * The red floor button. Standing on it pushes the cap down; only once it is fully down does it
 * fire onPressed (ButtonScript.PressedDown, which calls the level's function, e.g. OpenDoor).
 * Stepping off lets the cap back up. While locked (keys still to collect) stepping on does
 * nothing; step off and on again once it is unlocked (ButtonScript.MoveDown: AllKeysPicked).
 */
export class FloorButton {
  readonly top: Phaser.GameObjects.Image;
  readonly base: Phaser.GameObjects.Image;

  /** Fully pushed down. */
  pressed = false;
  /** Stays down once pressed (ButtonScript.blockMoveUpIfPressed, set by some levels). */
  blockUp = false;
  private scene: Phaser.Scene;
  private upY: number;
  private cap: MBody;
  private capDy: number;
  private onPressed: (button: FloorButton) => void;
  private locked: () => boolean;
  private occupied = false;
  /** Frames in a row with nothing on it while occupied. */
  private offFrames = 0;
  /** Its click has played for this press: set when fully down, cleared once fully back up. */
  private clicked = false;
  private baseBody: MBody;
  /** Hung from the ceiling (localScale.y -1): pressed from below, the cap sliding up. */
  private flip: boolean;
  /** Shown and solid (GameObject.SetActive). */
  active = true;

  /**
   * (ox, oy): screen position of the world origin; (x, y): the prefab's world position. Flipped,
   * everything mirrors around y.
   */
  constructor(scene: Phaser.Scene, ox: number, oy: number, x: number, y: number, onPressed: (button: FloorButton) => void, locked = () => false, flip = false) {
    this.scene = scene;
    this.flip = flip;
    const d = flip ? -1 : 1;
    this.onPressed = onPressed;
    this.locked = locked;
    const sx = ox + wx(x);
    this.upY = oy + wy(y + TOP.y * d);
    // Cap first: the base is drawn over it, hiding the cap as it sinks.
    this.top = scene.add.image(sx, this.upY, 'button-top').setDisplaySize(wu(TOP.w), wu(TOP.h)).setFlipY(flip);
    const baseY = oy + wy(y + BASE.y * d);
    this.base = scene.add.image(sx, baseY + (wu(SUNK) / 2) * d, 'button-base').setDisplaySize(wu(BASE.w), wu(BASE.h + SUNK)).setFlipY(flip);

    const poly = (pts: number[][], cy: number) => pts.map(([px, py]) => ({ x: sx + wx(px), y: cy + wy(py * d) }));
    this.cap = staticPolygon(scene, poly(TOP_POLY, this.upY), 'button');
    this.baseBody = staticPolygon(scene, poly(BASE_POLY, baseY), 'button');
    this.capDy = this.cap.position.y - this.upY;
  }

  /**
   * Called every frame after the physics step with the bodies that can press it (the boy, and
   * boxes): moves the cap's body with the picture and checks what rests on it. Returns which of
   * them rest on it.
   */
  update(bodies: MBody[]) {
    if (!this.active) return [];
    Body.setPosition(this.cap, { x: this.cap.position.x, y: this.top.y + this.capDy });

    const on = bodies.filter((b) => this.isOn(b));
    this.offFrames = on.length > 0 ? 0 : this.offFrames + 1;
    const occupied = on.length > 0 || (this.occupied && this.offFrames < OFF_FRAMES);
    const stuck = this.pressed && this.blockUp;
    if (occupied && !this.occupied && !this.locked() && !stuck) this.pushDown();
    else if (!occupied && this.occupied && !stuck) this.letUp(); // stepped or jumped off, even mid-press
    this.occupied = occupied;
    return on;
  }

  private isOn(body: MBody) {
    // Moving away (jumping off) does not count.
    const d = this.flip ? -1 : 1;
    if (body.velocity.y * d < -0.5) return false;
    const b = boundsOf(body);
    const c = this.cap.bounds;
    const gap = this.flip ? b.top - c.max.y : c.min.y - b.bottom;
    return gap <= STAND_TOLERANCE && gap >= -SINK_TOLERANCE && b.right > c.min.x && b.left < c.max.x;
  }

  private pushDown() {
    this.scene.tweens.killTweensOf(this.top);
    this.scene.tweens.add({
      targets: this.top,
      y: this.upY + wu(TRAVEL) * (this.flip ? -1 : 1),
      duration: 200,
      ease: 'Linear',
      onComplete: () => {
        // One click per press, however he landed: only when fully down, and not again until
        // it has been fully up.
        if (!this.clicked) playSound('button');
        this.clicked = true;
        this.pressed = true;
        this.onPressed(this);
      },
    });
  }

  /** GameObject.SetActive: hidden, it is not there at all; shown again, it starts up. */
  setActive(on: boolean) {
    if (on === this.active) return;
    this.active = on;
    this.top.setVisible(on);
    this.base.setVisible(on);
    const world = this.scene.matter.world;
    if (on) {
      this.reset();
      this.occupied = false;
      world.add([this.cap, this.baseBody]);
    } else {
      world.remove([this.cap, this.baseBody]);
    }
  }

  /** ButtonScript.Reset: back up at once, released and unblocked. */
  reset() {
    this.scene.tweens.killTweensOf(this.top);
    this.top.y = this.upY;
    this.pressed = false;
    this.clicked = false;
    this.blockUp = false;
  }

  private letUp() {
    this.pressed = false;
    this.scene.tweens.killTweensOf(this.top);
    this.scene.tweens.add({
      targets: this.top,
      y: this.upY,
      duration: 100,
      ease: 'Linear',
      onComplete: () => (this.clicked = false),
    });
  }
}
