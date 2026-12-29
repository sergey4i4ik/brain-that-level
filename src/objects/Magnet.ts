import Phaser from 'phaser';
import { setMagnetSound } from '../audio';
import { JoystickPanel, panelX, preloadJoystick } from './Joystick';
import { Crane } from './Rails';
import { Body, type MBody, staticRect } from '../physics';
import { wu, wx, wy } from '../world';

// Magnet.prefab, in units from its root: a track under the ceiling (Line: 3 x 0.2, 0.22 up) and the
// magnet hanging from it, its head solid (0.366 x 0.082, 0.14 below). Its looks are in Rails.ts.
//
// Magnet.cs: left and right it glides along the track (up to 1.3 either side: half the track
// less the rope's width), the whole way in 4 s; it stops when the arrow is let go. Down, it
// drops (gravity 0.5) until it hits something, the rope paying out, and goes back up as long as
// it fell. Landing on a ball (a MovingObject) within 0.13 of its centre, it picks it up and
// carries it; the next press lets it fall.

const TRACK = { y: 0.22, w: 3, h: 0.2 };
const ROPE = { w: 0.2, h: 0.27 };
const HEAD_BODY = { y: -0.1389, w: 0.3663, h: 0.0823 };
const FULL_MS = 4000;
const GRAVITY = 9.81 * 0.5;
// Unity grabbed within 0.13 of the ball's centre; tighter here (the ball's radius is 0.32): only a
// drop nearly onto its middle catches it, otherwise the magnet just winds back up.
const GRAB = 0.07;
// Share of the ball's sideways offset kept once it is held (0: right under the head's centre).
const PULL_IN = 0;

export function preloadMagnet(load: Phaser.Loader.LoaderPlugin) {
  preloadJoystick(load);
}

export interface MagnetPlacement {
  x: number;
  y: number;
  /** Track (Line) width in units, the Track parent's scale included (default 3). */
  track?: { w: number };
  /** Seconds for the whole way along the track (moveSpead, default 4). */
  fullTime?: number;
  joystick: { x: number; y: number };
  panel: { x: number; y: number };
}

export class Magnet {
  private scene: Phaser.Scene;
  /** The head's centre (screen px); x rests along the track, y drops. */
  private x: number;
  private y: number;
  private home: { x: number; topY: number };
  private head: MBody;
  private view: Crane;
  readonly controls: JoystickPanel;
  private state: 'idle' | 'side' | 'falling' | 'rising' = 'idle';
  private fallStart = 0;
  private vy = 0;
  private holding?: { body: MBody; dx: number; dy: number };
  private move?: Phaser.Tweens.Tween;
  private way: number;
  private fullMs: number;

  constructor(scene: Phaser.Scene, ox: number, oy: number, p: MagnetPlacement) {
    this.scene = scene;
    this.x = ox + wx(p.x);
    this.y = oy + wy(p.y);
    this.home = { x: this.x, topY: this.y };
    const track = p.track ?? TRACK;
    this.way = track.w / 2 - ROPE.w;
    this.fullMs = (p.fullTime ?? FULL_MS / 1000) * 1000;
    // Silent while the game is paused and once the level is left (update stops being called).
    const hush = () => setMagnetSound(undefined);
    scene.events.on('pause', hush);
    scene.events.once('shutdown', () => {
      hush();
      scene.events.off('pause', hush);
    });
    this.view = new Crane(scene, this.x, this.y + wy(TRACK.y), wu(track.w));
    this.head = staticRect(scene, this.x, this.y + wy(HEAD_BODY.y), wu(HEAD_BODY.w), wu(HEAD_BODY.h), 'magnet');

    this.controls = new JoystickPanel(scene, ox + wx(p.joystick.x), oy + wy(p.joystick.y), ox + wx(panelX(p.panel.x)), oy + wy(p.panel.y), {
      side: (dir) => this.moveSide(dir),
      stop: () => this.stopSide(),
      middle: () => this.drop(),
    });
    this.draw();
  }

  /** Called every frame: shows the controls while the boy touches the joystick, moves the magnet. */
  update(delta: number, boyRect: Phaser.Geom.Rectangle | undefined, bodies: MBody[]) {
    this.controls.update(boyRect);
    // Its sound while it moves: trolley wheels sideways, belt rollers dropping or winding back up.
    setMagnetSound(this.state === 'idle' ? undefined : this.state === 'side' ? 'trolley' : 'belt');
    if (this.state === 'falling') this.fall(delta / 1000, bodies);
    if (this.holding) {
      const b = this.holding.body;
      Body.setPosition(b, { x: this.x + this.holding.dx, y: this.y + this.holding.dy });
      Body.setVelocity(b, { x: 0, y: 0 });
      Body.setAngularVelocity(b, 0);
    }
    Body.setPosition(this.head, { x: this.x, y: this.y + wy(HEAD_BODY.y) });
    this.draw();
  }

  private moveSide(dir: number) {
    if (this.state !== 'idle') return;
    const target = this.home.x + wx(dir * this.way);
    if (this.x === target) return;
    this.state = 'side';
    this.move = this.scene.tweens.add({
      targets: this,
      x: target,
      duration: (Math.abs(this.x - target) / wu(this.way * 2)) * this.fullMs,
      ease: 'Linear',
      onComplete: () => (this.state = 'idle'),
    });
  }

  private stopSide() {
    if (this.state !== 'side') return;
    this.move?.stop();
    this.state = 'idle';
  }

  /** Magnet.LetGo: whatever it carries falls. */
  letGo() {
    this.holding = undefined;
  }

  private drop() {
    if (this.holding) {
      this.holding = undefined;
      return;
    }
    if (this.state !== 'idle') return;
    this.state = 'falling';
    this.vy = 0;
    this.fallStart = this.scene.time.now;
  }

  private fall(dt: number, bodies: MBody[]) {
    this.vy += wu(GRAVITY) * dt;
    const step = this.vy * dt;
    const hw = wu(HEAD_BODY.w) / 2;
    const bottom = this.y + wy(HEAD_BODY.y) + wu(HEAD_BODY.h) / 2;
    // The first thing under the head within this step (bodies, then the rest of the world).
    const others = (this.scene.matter.world.getAllBodies() as MBody[]).filter((b) => b !== this.head && !b.isSensor);
    let hit: MBody | undefined;
    let hitTop = Infinity;
    for (const b of others) {
      const { min, max } = b.bounds;
      if (max.x <= this.x - hw || min.x >= this.x + hw) continue;
      if (min.y < bottom - 1 || min.y > bottom + step) continue;
      if (min.y < hitTop) {
        hitTop = min.y;
        hit = b;
      }
    }
    if (!hit) {
      this.y += step;
      return;
    }
    this.y += hitTop - bottom;
    // Magnet.OnCollisionEnter2D: a ball right under its centre is picked up.
    if (bodies.includes(hit) && (hit.label === 'ball' || hit.label === 'crate') && Math.abs(hit.position.x - this.x) <= wu(GRAB)) {
      Body.setAngle(hit, 0);
      this.holding = { body: hit, dx: hit.position.x - this.x, dy: hit.position.y - this.y };
      // Pulled a little in under the head (Unity kept the offset it landed with).
      this.scene.tweens.add({ targets: this.holding, dx: this.holding.dx * PULL_IN, duration: 150, ease: 'Sine.easeOut' });
    }
    this.state = 'rising';
    this.scene.tweens.add({
      targets: this,
      y: this.home.topY,
      duration: this.scene.time.now - this.fallStart,
      ease: 'Linear',
      onComplete: () => (this.state = 'idle'),
    });
  }

  private draw() {
    this.view.update(this.x, this.y);
  }
}
