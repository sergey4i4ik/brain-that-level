import Phaser from 'phaser';
import { Body, type MBody, Query, staticRect } from '../physics';
import { wu, wx, wy } from '../world';

// ArrowGun.prefab: a little black tube (0.2 x 0.12) with a red slot along it, fixed to a wall or the
// ceiling. New in the port: its own picture, a little longer, that glows up before a shot it makes
// by itself and jumps back as it shoots (looks only). ArrowGun.cs: startTime s after the start it shoots an arrow (Arrow.prefab)
// right at 13 units/s (left with inverseX), or straight down at 10 units/s when not horizontal.
// The arrow flies under a tenth of gravity, tip first; the tip hitting anything stops it there,
// stuck, and a boy it hits dies (Arrow.OnCollisionEnter2D). Stuck, its shaft becomes a solid you
// can stand on (Main). 0.5 s after it sticks it is gone and the gun reloads for reloadTime s.
//
// Arrow.prefab (drawn here as arrow.svg): arrow.png (5.06 x 0.55) at a quarter size (1.265 x 0.1375 units); the tip's
// collider (Pick) 0.5025 ahead of the middle, the shaft's (Main) 1.0825 long, 0.0225 thick,
// 0.0775 behind the middle. Speeds like these would carry a body through a thin plank in one
// physics step, so the flight is traced here along a ray each step instead.

// arrow-gun.svg: its size in units and where along it the arrow starts.
const GUN = { w: 0.34, h: 0.2, origin: 120 / 340, warnMs: 450, coolMs: 300, kick: 0.05 };
const ARROW = { w: 1.265, h: 0.1375, tip: 0.5375, shaft: { len: 1.0825, thick: 0.0225, back: -0.0775 } };
const SPEED = { horizontal: 13, vertical: 10 };
const GRAVITY = 9.81 * 0.1;
const STUCK_MS = 500;

export interface ArrowGunPlacement {
  x: number;
  y: number;
  /** Shoots down (horizontal off: the gun hangs from the ceiling, turned 90°). */
  vertical?: boolean;
  /** Shoots left (inverseX). */
  left?: boolean;
  /** Seconds before the first shot (startTime, default 2). */
  start?: number;
  /** Seconds between an arrow going and the next shot (reloadTime, default 1). */
  reload?: number;
  /** Shoots by itself (default); off, only when the level says (Level44). */
  autoStart?: boolean;
  /** Its arrows' speed against the usual (default 1). */
  force?: number;
}

export function preloadArrowGun(load: Phaser.Loader.LoaderPlugin) {
  load.svg('arrow', 'assets/objects/arrow.svg', { scale: 2 });
  load.svg('arrow-gun', 'assets/objects/arrow-gun.svg', { scale: 0.35 });
  load.svg('arrow-gun-hot', 'assets/objects/arrow-gun-hot.svg', { scale: 0.35 });
}

interface Flying {
  image: Phaser.GameObjects.Image;
  /** Tip position and velocity (screen px, px per s). */
  x: number;
  y: number;
  vx: number;
  vy: number;
  shaft?: MBody;
}

export class ArrowGun {
  private scene: Phaser.Scene;
  private pos: { x: number; y: number };
  private dir: { x: number; y: number };
  private arrow?: Flying;
  private reloadMs: number;
  private auto: boolean;
  private force: number;
  private tube: Phaser.GameObjects.Image;
  private hot: Phaser.GameObjects.Image;
  /** When it will next shoot by itself (scene time), and how much of the last shot's heat is left (1 to 0). */
  private nextShot = Infinity;
  private heat = 0;

  constructor(scene: Phaser.Scene, ox: number, oy: number, p: ArrowGunPlacement) {
    this.scene = scene;
    this.pos = { x: ox + wx(p.x), y: oy + wy(p.y) };
    this.dir = p.vertical ? { x: 0, y: 1 } : { x: p.left ? -1 : 1, y: 0 };
    const part = (name: string) =>
      scene.add
        .image(this.pos.x, this.pos.y, name)
        .setOrigin(GUN.origin, 0.5)
        .setDisplaySize(wu(GUN.w), wu(GUN.h))
        .setRotation(Math.atan2(this.dir.y, this.dir.x))
        .setDepth(1);
    this.tube = part('arrow-gun');
    this.hot = part('arrow-gun-hot').setAlpha(0);
    this.reloadMs = (p.reload ?? 1) * 1000;
    this.auto = p.autoStart ?? true;
    this.force = p.force ?? 1;
    if (this.auto) this.shootIn((p.start ?? 2) * 1000);
  }

  /** An arrow of this gun is in the air (ArrowGun.arrow != null). */
  get flying() {
    return !!this.arrow;
  }

  private shootIn(ms: number) {
    this.nextShot = this.scene.time.now + ms;
    this.scene.time.delayedCall(ms, () => this.shoot());
  }

  /** The glow before and after a shot, and the jump back. */
  private show(delta: number) {
    this.heat = Math.max(0, this.heat - delta / GUN.coolMs);
    const left = this.nextShot - this.scene.time.now;
    const warm = left > 0 && left < GUN.warnMs ? 1 - left / GUN.warnMs : 0;
    this.hot.setAlpha(Math.max(warm, this.heat));
    const back = wu(GUN.kick) * this.heat * this.heat;
    for (const i of [this.tube, this.hot]) i.setPosition(this.pos.x - this.dir.x * back, this.pos.y - this.dir.y * back);
  }

  /** ArrowGun.Shoot (one arrow at a time here). */
  shoot() {
    if (this.arrow) return;
    this.heat = 1;
    const speed = wu(this.dir.y ? SPEED.vertical : SPEED.horizontal) * this.force;
    const image = this.scene.add.image(0, 0, 'arrow').setDisplaySize(wu(ARROW.w), wu(ARROW.h));
    this.arrow = { image, x: this.pos.x, y: this.pos.y, vx: this.dir.x * speed, vy: this.dir.y * speed };
    this.place(this.arrow);
  }

  /** No more shots; an arrow in the air fades away harmlessly. */
  stop() {
    this.auto = false;
    const a = this.arrow;
    if (!a || a.shaft) return;
    this.arrow = undefined;
    this.scene.tweens.add({ targets: a.image, alpha: 0, duration: 250, onComplete: () => a.image.destroy() });
  }

  /** The picture behind its tip, along its flight. */
  private place(a: Flying) {
    const angle = Math.atan2(a.vy, a.vx);
    const back = wu(ARROW.tip);
    a.image.setPosition(a.x - Math.cos(angle) * back, a.y - Math.sin(angle) * back).setRotation(angle);
  }

  /**
   * Called every frame: flies the arrow on to where its tip hits something (among `bodies`, the
   * solids), and reports whether its tip went into `boyRect` this frame.
   */
  update(delta: number, bodies: MBody[], boyRect?: Phaser.Geom.Rectangle) {
    this.show(delta);
    const a = this.arrow;
    if (!a || a.shaft) return false;
    const dt = Math.min(delta, 50) / 1000;
    a.vy += wu(GRAVITY) * dt;
    const from = { x: a.x, y: a.y };
    const to = { x: a.x + a.vx * dt, y: a.y + a.vy * dt };
    // The boy first: the tip reaching him kills him and stops there.
    if (boyRect && Phaser.Geom.Intersects.LineToRectangle(new Phaser.Geom.Line(from.x, from.y, to.x, to.y), boyRect)) {
      a.x = to.x;
      a.y = to.y;
      this.place(a);
      this.stick(a);
      return true;
    }
    const hits = Query.ray(bodies, from, to, 2);
    if (hits.length === 0) {
      a.x = to.x;
      a.y = to.y;
      this.place(a);
      return false;
    }
    // Where along the way it first meets something (halving the step).
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 8; i++) {
      const mid = (lo + hi) / 2;
      const p = { x: from.x + (to.x - from.x) * mid, y: from.y + (to.y - from.y) * mid };
      if (Query.ray(bodies, from, p, 2).length > 0) hi = mid;
      else lo = mid;
    }
    a.x = from.x + (to.x - from.x) * hi;
    a.y = from.y + (to.y - from.y) * hi;
    this.place(a);
    this.stick(a);
    return false;
  }

  /** Arrow.Stop: stuck, its shaft solid; gone 0.5 s later, and the next one after reloadTime. */
  private stick(a: Flying) {
    const angle = a.image.rotation;
    const c = { x: a.image.x + Math.cos(angle) * wu(ARROW.shaft.back), y: a.image.y + Math.sin(angle) * wu(ARROW.shaft.back) };
    a.shaft = staticRect(this.scene, c.x, c.y, wu(ARROW.shaft.len), wu(ARROW.shaft.thick), 'arrow');
    Body.setAngle(a.shaft, angle);
    this.scene.time.delayedCall(STUCK_MS, () => {
      a.image.destroy();
      if (a.shaft) this.scene.matter.world.remove(a.shaft);
      this.arrow = undefined;
      if (this.auto) this.shootIn(this.reloadMs);
    });
  }
}
