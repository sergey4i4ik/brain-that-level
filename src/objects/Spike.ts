import Phaser from 'phaser';
import { Body, type MBody, staticPolygon } from '../physics';
import { wu, wx, wy } from '../world';

// Lance.png#Lance_1 (Peak / PeakV prefabs): a blade pointing right, 96 x 69 px at 100 px/unit,
// centred on its position; levels rotate it (PeakV: 90°, pointing up out of the floor). The SVG
// has 4 px of room around it for the shadow.
const VIEW = { x: -4, y: -4, w: 104, h: 77 };
const CENTRE = { x: 48, y: 34.5 };

// Touch area (the prefab's polygon collider), as triangles in the picture's pixels: the
// pointed head and the neck it grows from.
const TRIANGLES: [number, number][][] = [
  [[26.6, 5.7], [95.5, 36], [26.6, 66.3]],
  [[0, 16.6], [26.6, 16.6], [26.6, 55.4]],
  [[0, 16.6], [26.6, 55.4], [0, 55.4]],
];

export interface SpikePlacement {
  x: number;
  y: number;
  /** Unity rotation in degrees, counter-clockwise. 0 points right. */
  angle?: number;
  scale?: number;
  /**
   * Sinks into the floor and shoots back up, over and over (PeakVHidding: HiddingPeakScript).
   * Seconds: move = sinking (linear), waitDown before sinking, waitUp before rising (0.1 s).
   * sink: which way it goes in (default down; PeakHidding: left, or right with rotate;
   * PeakVHidding with rotate hangs from the ceiling and goes up).
   */
  hiding?: { move?: number; waitUp?: number; waitDown?: number; sink?: 'down' | 'up' | 'left' | 'right'; /** Stays up until forceHide (autoStart off). */ auto?: boolean };
}

const RISE_MS = 100;

// The prefab's collider is solid (not a trigger): balls and boxes rest on and are pushed by it.
// The boy passes into it instead, so the touch test above still kills him rather than the solid
// stopping him at its edge: spikes have their own collision category, left out of the boy's mask.
// (Not a shared negative group: that would also keep two boys from colliding, Level40.)
export const SPIKE_CATEGORY = 0x0002;

export function preloadSpike(load: Phaser.Loader.LoaderPlugin) {
  load.svg('spike', 'assets/objects/spike.svg', { scale: 3 });
}

/** A spike: touching it kills the boy (BoyScript: tags Lance / Peak). */
export class Spike {
  readonly image: Phaser.GameObjects.Image;
  private triangles: Phaser.Geom.Triangle[];
  private scene: Phaser.Scene;
  private base: { x: number; y: number };
  /** Screen direction it sinks in. */
  private sinkDir = { x: 0, y: 1 };
  /** How far it has sunk (screen px, along sinkDir). */
  private drop = 0;
  /** Hiding spikes: how deep they sink (px) and how long that takes (ms). */
  private depth = 0;
  private moveMs = 0;
  private timer?: Phaser.Time.TimerEvent;
  private forced = false;
  /** Solid parts (one per triangle) and where they rest when standing up. */
  private solids: { body: MBody; x: number; y: number }[];
  /** Screen px per picture px. */
  private k: number;
  /** Moved along with what it hangs from (Level46's ceiling), screen px. */
  private shift = { x: 0, y: 0 };

  /** (ox, oy): screen position of the world origin. */
  constructor(scene: Phaser.Scene, ox: number, oy: number, p: SpikePlacement) {
    this.scene = scene;
    const s = p.scale ?? 1;
    const angle = p.angle ?? 0;
    const cx = ox + wx(p.x);
    const cy = oy + wy(p.y);
    this.base = { x: cx, y: cy };
    this.image = scene.add
      .image(cx, cy, 'spike')
      .setDisplaySize(wu((VIEW.w / 100) * s), wu((VIEW.h / 100) * s))
      .setAngle(-angle);

    // Picture pixels to screen: centre, scale, rotate counter-clockwise (screen y is down).
    const r = Phaser.Math.DegToRad(angle);
    const cos = Math.cos(r);
    const sin = Math.sin(r);
    const k = (this.k = wu(s / 100));
    const toScreen = ([px, py]: [number, number]) => {
      const lx = (px - CENTRE.x) * k;
      const ly = (py - CENTRE.y) * k;
      return [cx + lx * cos + ly * sin, cy - lx * sin + ly * cos] as const;
    };
    this.triangles = TRIANGLES.map((t) => {
      const [a, b, c] = t.map(toScreen);
      return new Phaser.Geom.Triangle(a[0], a[1], b[0], b[1], c[0], c[1]);
    });
    this.solids = this.triangles.map((t) => {
      const body = staticPolygon(scene, [{ x: t.x1, y: t.y1 }, { x: t.x2, y: t.y2 }, { x: t.x3, y: t.y3 }], 'spike');
      body.collisionFilter.category = SPIKE_CATEGORY;
      return { body, x: body.position.x, y: body.position.y };
    });

    if (p.hiding) {
      // Sinks by its full size along the way it goes plus 0.1 (HiddingPeakScript: bounds + margin).
      const h = p.hiding;
      const sink = h.sink ?? 'down';
      this.sinkDir = { down: { x: 0, y: 1 }, up: { x: 0, y: -1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } }[sink];
      const bw = Math.abs(((VIEW.w - 8) / 100) * s * Math.cos(r)) + Math.abs(((VIEW.h - 8) / 100) * s * Math.sin(r));
      const bh = Math.abs(((VIEW.w - 8) / 100) * s * Math.sin(r)) + Math.abs(((VIEW.h - 8) / 100) * s * Math.cos(r));
      const height = sink === 'down' || sink === 'up' ? bh : bw;
      this.depth = wu(height + 0.1);
      this.moveMs = (h.move ?? 1.75) * 1000;
      if (h.auto !== false) this.sinkAfter((h.waitDown ?? 0.5) * 1000, wu(height + 0.1), (h.move ?? 1.75) * 1000, (h.waitUp ?? 0.5) * 1000, (h.waitDown ?? 0.5) * 1000);
    }
  }

  /** Waits, sinks by depth over moveMs, waits, pops back up, and starts over. */
  private sinkAfter(delayMs: number, depth: number, moveMs: number, waitUpMs: number, waitDownMs: number) {
    const set = () => this.place();
    this.timer = this.scene.time.delayedCall(delayMs, () => {
      this.scene.tweens.add({
        targets: this,
        drop: depth,
        duration: moveMs,
        ease: 'Linear',
        onUpdate: set,
        onComplete: () =>
          (this.timer = this.scene.time.delayedCall(waitUpMs, () =>
            this.scene.tweens.add({
              targets: this,
              drop: 0,
              duration: RISE_MS,
              ease: 'Linear',
              onUpdate: set,
              onComplete: () => this.sinkAfter(waitDownMs, depth, moveMs, waitUpMs, waitDownMs),
            }),
          )),
      });
    });
  }

  /**
   * HiddingPeakScript.ForceHide: stop the cycle and sink all the way from wherever it is (taking
   * the usual time), staying down. Spikes that do not hide ignore it.
   */
  forceHide() {
    if (!this.depth || this.forced) return;
    this.forced = true;
    this.timer?.remove();
    this.scene.tweens.killTweensOf(this);
    this.scene.tweens.add({
      targets: this,
      drop: this.depth,
      duration: this.moveMs,
      ease: 'Linear',
      onUpdate: () => this.place(),
    });
  }

  private place() {
    const dx = this.sinkDir.x * this.drop + this.shift.x;
    const dy = this.sinkDir.y * this.drop + this.shift.y;
    this.image.setPosition(this.base.x + dx, this.base.y + dy);
    // Sinking, it goes into what it stands out of: the part past its base is cut off, so it does
    // not show through on the far side of a thin plank (a hanging one rising above its shelf).
    if (this.depth) {
      const frame = this.image.frame;
      const cut = Math.min(frame.width, (this.drop / this.k) * (frame.width / VIEW.w));
      if (cut > 0) this.image.setCrop(cut, 0, frame.width - cut, frame.height);
      else this.image.setCrop();
    }
    for (const s of this.solids) Body.setPosition(s.body, { x: s.x + dx, y: s.y + dy });
  }

  /** Shown and deadly (GameObject.SetActive). */
  shown = true;

  setShown(on: boolean) {
    if (on === this.shown) return;
    this.shown = on;
    this.image.setVisible(on);
    for (const s of this.solids) s.body.collisionFilter.mask = on ? 0xffffffff : 0;
  }

  /** Moves it by (x, y) screen px from where it was placed. */
  setShift(x: number, y: number) {
    this.shift = { x, y };
    this.place();
  }

  /** Whether a screen-space rectangle touches the blade. */
  touches(rect: Phaser.Geom.Rectangle) {
    if (!this.shown) return false;
    // All the way down it is harmless: a boy landing hard goes a little into the floor for a step.
    if (this.depth && this.drop >= this.depth) return false;
    // The triangles are where it stands up; test the rectangle shifted back by the sinking.
    const mx = this.sinkDir.x * this.drop + this.shift.x;
    const my = this.sinkDir.y * this.drop + this.shift.y;
    const r = mx || my ? new Phaser.Geom.Rectangle(rect.x - mx, rect.y - my, rect.width, rect.height) : rect;
    return this.triangles.some((t) => Phaser.Geom.Intersects.RectangleToTriangle(r, t));
  }
}
