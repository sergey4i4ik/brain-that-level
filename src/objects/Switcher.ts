import Phaser from 'phaser';
import { playSound } from '../audio';
import { Bodies, Body, type MBody, Vertices } from '../physics';
import { wu, wx, wy } from '../world';

// Switcher.prefab (SwitcherScript): a lever on the wall, scale 0.6, solid. Anything bumping
// into it flips it on (mirrored top to bottom) and runs the level's function; it stays on
// (twoSides false, autoTurnOnTime 0 in the levels so far).

const SCALE = 0.6;
// switcher.svg: the 93 x 117 px picture with 3 px around it for the shadow.
const VIEW = { x: -3, y: -3, w: 99, h: 123 };
const SIZE = { w: 93, h: 117 };
// Solid parts in picture pixels, matching the drawing: the wall plate, the half ring, the arm
// and the knob (the prefab's PolygonCollider2D traces the same outline).
const PLATE = { x: 0, y: 0, w: 19.5, h: 117 };
const RING = { x: 19.5, y: 58.5, r: 33 };
const ARM = { from: [44, 43], to: [79, 13], w: 6.5 };
const KNOB = { x: 80, y: 12, r: 11.5 };

export interface SwitcherPlacement<A extends string = string> {
  x: number;
  y: number;
  /** What switching it on does (SwitcherScript.gameManagerFunction). */
  action: A;
  /** Mirrored left to right (negative x scale): on a right-hand wall. */
  mirror?: boolean;
}

export function preloadSwitcher(load: Phaser.Loader.LoaderPlugin) {
  load.svg('switcher', 'assets/objects/switcher.svg', { scale: 3 });
}

export class Switcher {
  readonly image: Phaser.GameObjects.Image;
  isOn = false;
  private scene: Phaser.Scene;
  private off: MBody;
  private on: MBody;
  private onSwitched: () => void;
  private mirror: boolean;

  /** (ox, oy): screen position of the world origin; (x, y): the prefab's position (its centre). */
  constructor(scene: Phaser.Scene, ox: number, oy: number, x: number, y: number, onSwitched: () => void, mirror = false) {
    this.scene = scene;
    this.onSwitched = onSwitched;
    this.mirror = mirror;
    const cx = ox + wx(x);
    const cy = oy + wy(y);
    this.image = scene.add.image(cx, cy, 'switcher').setDisplaySize(wu((VIEW.w / 100) * SCALE), wu((VIEW.h / 100) * SCALE))
      .setFlipX(mirror);
    // The picture's centre is the prefab's position; the view box adds 3 px on every side.
    const k = wu(SCALE / 100);
    this.off = this.buildBody(cx, cy, k, false);
    this.on = this.buildBody(cx, cy, k, true);
    scene.matter.world.add(this.off);

    const onCollide = (e: { pairs: { bodyA: MBody; bodyB: MBody }[] }) => {
      if (this.isOn) return;
      const hit = e.pairs.some((p) => p.bodyA.parent === this.off || p.bodyB.parent === this.off);
      if (hit) this.switchOn();
    };
    scene.matter.world.on('collisionstart', onCollide);
    // The world may already be gone when the scene shuts down (it drops its listeners itself).
    scene.events.once('shutdown', () => scene.matter.world?.off('collisionstart', onCollide));
  }

  /** The lever's solid shape, as drawn (or mirrored top to bottom when on). */
  private buildBody(cx: number, cy: number, k: number, flipped: boolean) {
    const pt = (px: number, py: number) => ({
      x: cx + (this.mirror ? SIZE.w / 2 - px : px - SIZE.w / 2) * k,
      y: cy + (flipped ? SIZE.h / 2 - py : py - SIZE.h / 2) * k,
    });
    const poly = (pts: { x: number; y: number }[]) => {
      const c = Vertices.centre(pts as MatterJS.Vector[]);
      return Bodies.fromVertices(c.x, c.y, [pts as MatterJS.Vector[]]) as unknown as MBody;
    };
    const plate = pt(PLATE.x + PLATE.w / 2, PLATE.y + PLATE.h / 2);
    const ring: { x: number; y: number }[] = [];
    for (let i = 0; i <= 8; i++) {
      const a = -Math.PI / 2 + (Math.PI * i) / 8;
      ring.push(pt(RING.x + RING.r * Math.cos(a), RING.y + RING.r * Math.sin(a)));
    }
    const [x1, y1] = ARM.from;
    const [x2, y2] = ARM.to;
    const len = Math.hypot(x2 - x1, y2 - y1);
    const nx = (-(y2 - y1) / len) * (ARM.w / 2);
    const ny = ((x2 - x1) / len) * (ARM.w / 2);
    const arm = [pt(x1 + nx, y1 + ny), pt(x2 + nx, y2 + ny), pt(x2 - nx, y2 - ny), pt(x1 - nx, y1 - ny)];
    const knob = pt(KNOB.x, KNOB.y);
    const parts = [
      Bodies.rectangle(plate.x, plate.y, PLATE.w * k, PLATE.h * k) as unknown as MBody,
      poly(ring),
      poly(arm),
      Bodies.circle(knob.x, knob.y, KNOB.r * k) as unknown as MBody,
    ];
    const body = Body.create({ parts, label: 'switcher', friction: 0.4, restitution: 0 }) as unknown as MBody;
    Body.setStatic(body, true);
    return body;
  }

  /** SwitcherScript.Switch(true): flip, click, run the level's function. */
  private switchOn() {
    this.isOn = true;
    this.image.setFlipY(true);
    this.scene.matter.world.remove(this.off);
    this.scene.matter.world.add(this.on);
    playSound('button');
    this.onSwitched();
  }
}
