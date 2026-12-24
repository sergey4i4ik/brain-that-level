import Phaser from 'phaser';
import { playClick, setMagnetSound } from '../audio';
import { haloTexture } from '../halo';
import { Body, type MBody, staticRect } from '../physics';
import { wu, wx, wy } from '../world';

// Magnet.prefab, drawn in code, in units from its root: a black track under the ceiling
// (Line: 3 x 0.2, 0.22 up) with a grey groove (2.85 x 0.03, 0.24 up); hanging from it the
// magnet: a black rope (Canat: 0.2 wide, 0.27 long, centred on the head's centre) and a red
// head (Handle: 0.4 x 0.1, 0.14 below), solid (0.366 x 0.082).
//
// Magnet.cs: left and right it glides along the track (up to 1.3 either side: half the track
// less the rope's width), the whole way in 4 s; it stops when the arrow is let go. Down, it
// drops (gravity 0.5) until it hits something, the rope paying out, and goes back up as long as
// it fell. Landing on a ball (a MovingObject) within 0.13 of its centre, it picks it up and
// carries it; the next press lets it fall.

const TRACK = { y: 0.22, w: 3, h: 0.2 };
const GROOVE = { y: 0.24, w: 2.85, h: 0.03, color: 0x8c8b8e };
const ROPE = { w: 0.2, h: 0.27 };
const HEAD = { y: -0.14, w: 0.4, h: 0.1, color: 0x9e0d00 };
const HEAD_BODY = { y: -0.1389, w: 0.3663, h: 0.0823 };
const WAY = TRACK.w / 2 - ROPE.w;
const FULL_MS = 4000;
const GRAVITY = 9.81 * 0.5;
// Unity grabbed within 0.13 of the ball's centre; tighter here (the ball's radius is 0.32): only a
// drop nearly onto its middle catches it, otherwise the magnet just winds back up.
const GRAB = 0.07;
// Share of the ball's sideways offset kept once it is held (0: right under the head's centre).
const PULL_IN = 0;

// LevelControls.prefab: the magnet's own controls, shown in the level while the boy touches the
// joystick: grey-rimmed white arrows left and right (1 either side) and a circle between them
// (the drop button), drawn over everything.
// The white icons (Unity's inner shapes); the grey rim is now the shared soft halo.
// Over the grey level the controls' usual grey would blend in: here halo and pressed fill are
// near-black instead.
const DARK = { color: 0x1c1c1e, css: '#1c1c1e' };
const PANEL = { arrow: { w: 0.775 * 0.82, h: 0.71 * 0.82 }, circle: { r: 0.3 } };

// Joystick.prefab: joystick.png at 0.7 (0.68 x 1.02), solid; touching it shows the controls
// (ButtonsPanel: toggles them on touching and on leaving). joystick.svg: the PNG traced.
const STICK = { w: 0.68 * 0.7, h: 1.02 * 0.7 };

export function preloadMagnet(load: Phaser.Loader.LoaderPlugin) {
  load.svg('joystick', 'assets/objects/joystick.svg', { scale: 3 });
}

export interface MagnetPlacement {
  x: number;
  y: number;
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
  private gfx: Phaser.GameObjects.Graphics;
  private panel: Phaser.GameObjects.Container;
  private joystick: Phaser.GameObjects.Rectangle;
  private state: 'idle' | 'side' | 'falling' | 'rising' = 'idle';
  private fallStart = 0;
  private vy = 0;
  private holding?: { body: MBody; dx: number; dy: number };
  private move?: Phaser.Tweens.Tween;

  constructor(scene: Phaser.Scene, ox: number, oy: number, p: MagnetPlacement) {
    this.scene = scene;
    this.x = ox + wx(p.x);
    this.y = oy + wy(p.y);
    this.home = { x: this.x, topY: this.y };
    // Silent while the game is paused and once the level is left (update stops being called).
    const hush = () => setMagnetSound(undefined);
    scene.events.on('pause', hush);
    scene.events.once('shutdown', () => {
      hush();
      scene.events.off('pause', hush);
    });
    this.gfx = scene.add.graphics();
    const track = scene.add.graphics();
    const rect = (g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, color: number) =>
      g.fillStyle(color).fillRect(x - wu(w) / 2, y - wu(h) / 2, wu(w), wu(h));
    rect(track, this.x, this.y + wy(TRACK.y), TRACK.w, TRACK.h, 0x000000);
    rect(track, this.x, this.y + wy(GROOVE.y), GROOVE.w, GROOVE.h, GROOVE.color);
    this.head = staticRect(scene, this.x, this.y + wy(HEAD_BODY.y), wu(HEAD_BODY.w), wu(HEAD_BODY.h), 'magnet');

    this.joystick = this.buildJoystick(ox + wx(p.joystick.x), oy + wy(p.joystick.y));
    this.panel = this.buildPanel(ox + wx(p.panel.x), oy + wy(p.panel.y));
    this.draw();
  }

  private buildJoystick(x: number, y: number) {
    const w = wu(STICK.w);
    const h = wu(STICK.h);
    this.scene.add.image(x, y, 'joystick').setDisplaySize(w, h);
    staticRect(this.scene, x, y, w, h, 'joystick');
    // Its area, a little larger, to tell when he touches it.
    return this.scene.add.rectangle(x, y, w + 6, h + 6).setVisible(false);
  }

  private buildPanel(x: number, y: number) {
    const s = this.scene;
    const c = s.add.container(x, y).setDepth(2).setVisible(false);
    // White icons with the same soft halo as the level controls (near-black here), turning
    // near-black while pressed.
    const button = (bx: number, key: string, w: number, h: number, path: (g: CanvasRenderingContext2D | Phaser.GameObjects.Graphics) => void) => {
      const bg = s.add.image(bx, 0, haloTexture(s, key, w, h, (ctx) => path(ctx), DARK.css));
      const fg = s.add.graphics({ x: bx, y: 0 });
      const draw = (pressed: boolean) => {
        fg.clear().fillStyle(pressed ? DARK.color : 0xffffff, 1);
        path(fg);
      };
      draw(false);
      const zone = s.add.zone(bx, 0, w + wu(0.2), h + wu(0.2)).setInteractive();
      c.add([bg, fg, zone]);
      return { zone, draw };
    };
    const aw = wu(PANEL.arrow.w);
    const ah = wu(PANEL.arrow.h);
    for (const dir of [-1, 1] as const) {
      const tri = (g: CanvasRenderingContext2D | Phaser.GameObjects.Graphics) => {
        const p = [(dir * aw) / 2, 0, (-dir * aw) / 2, -ah / 2, (-dir * aw) / 2, ah / 2];
        if (g instanceof Phaser.GameObjects.Graphics) g.fillTriangle(p[0], p[1], p[2], p[3], p[4], p[5]);
        else {
          g.beginPath();
          g.moveTo(p[0], p[1]);
          g.lineTo(p[2], p[3]);
          g.lineTo(p[4], p[5]);
          g.closePath();
        }
      };
      const { zone, draw } = button(wx(dir), dir < 0 ? 'magnet-halo-left' : 'magnet-halo-right', aw, ah, tri);
      const release = () => {
        draw(false);
        this.stopSide();
      };
      zone.on('pointerdown', () => {
        draw(true);
        this.moveSide(dir);
      });
      zone.on('pointerup', release);
      zone.on('pointerout', (p: Phaser.Input.Pointer) => p.isDown && release());
    }
    const r = wu(PANEL.circle.r);
    const round = (g: CanvasRenderingContext2D | Phaser.GameObjects.Graphics) => {
      if (g instanceof Phaser.GameObjects.Graphics) g.fillCircle(0, 0, r);
      else {
        g.beginPath();
        g.arc(0, 0, r, 0, Math.PI * 2);
        g.closePath();
      }
    };
    const drop = button(0, 'magnet-halo-circle', r * 2, r * 2, round);
    drop.zone.on('pointerdown', () => drop.draw(true));
    drop.zone.on('pointerout', (p: Phaser.Input.Pointer) => p.isDown && drop.draw(false));
    drop.zone.on('pointerup', () => {
      drop.draw(false);
      playClick();
      this.drop();
    });
    return c;
  }

  /** Called every frame: shows the controls while the boy touches the joystick, moves the magnet. */
  update(delta: number, boyRect: Phaser.Geom.Rectangle | undefined, bodies: MBody[]) {
    const touching = !!boyRect && Phaser.Geom.Rectangle.Overlaps(this.joystick.getBounds(), boyRect);
    if (touching !== this.panel.visible) {
      if (!touching) this.stopSide();
      this.panel.setVisible(touching);
    }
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
    const target = this.home.x + wx(dir * WAY);
    if (this.x === target) return;
    this.state = 'side';
    this.move = this.scene.tweens.add({
      targets: this,
      x: target,
      duration: (Math.abs(this.x - target) / wu(WAY * 2)) * FULL_MS,
      ease: 'Linear',
      onComplete: () => (this.state = 'idle'),
    });
  }

  private stopSide() {
    if (this.state !== 'side') return;
    this.move?.stop();
    this.state = 'idle';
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
    if (bodies.includes(hit) && hit.label === 'ball' && Math.abs(hit.position.x - this.x) <= wu(GRAB)) {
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
    const g = this.gfx.clear();
    // The rope from the track down to the head.
    const top = this.home.topY - wu(ROPE.h) / 2;
    const bottom = this.y + wu(ROPE.h) / 2;
    g.fillStyle(0x000000).fillRect(this.x - wu(ROPE.w) / 2, top, wu(ROPE.w), bottom - top);
    g.fillStyle(HEAD.color).fillRect(this.x - wu(HEAD.w) / 2, this.y + wy(HEAD.y) - wu(HEAD.h) / 2, wu(HEAD.w), wu(HEAD.h));
  }
}
