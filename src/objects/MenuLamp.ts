import Phaser from 'phaser';
import { BoredBoy } from './BoredBoy';
import { preloadWood } from './wood';

/*
 * Right side of the main menu: the brain as a light bulb shining on the bored boy, with dust
 * sinking slowly through the light. Canvas units from the screen centre, on the lamp's axis.
 */

const BRAIN = { y: -240, w: 840, h: 720 };
const SOCKET = { top: -479, w: 56, h: 66 };
const WIRE = 6;
const FLOOR = 410;
/** light.svg: its size, and where the floor is in it. */
const LIGHT = { w: 1000, h: 700, floor: 630 };
const GRASS = [
  { key: 'wood-grass-1', x: -255, w: 80, h: 90 },
  { key: 'wood-grass-2', x: 184, w: 92, h: 76 },
];
const BOY_SCALE = 2.9;
// Dust: falls from behind the brain to the floor, spreading with the beam (half its width is
// `half` at the top and grows by `spread` per px), swaying, fading in and out at both ends.
const DUST = { count: 46, top: -90, bottom: FLOOR - 6, half: 175, spread: 0.36, fade: 80, speed: [12, 30], sway: 14 };

interface Speck {
  dot: Phaser.GameObjects.Arc;
  /** Place across the beam, -1..1. */
  across: number;
  y: number;
  speed: number;
  alpha: number;
  phase: number;
}

export function preloadMenuLamp(load: Phaser.Loader.LoaderPlugin) {
  // 1.5x the size on the canvas; the light is all blur, so 1x is enough.
  load.svg('menu-brain', 'assets/objects/menu/brain.svg', { width: BRAIN.w * 1.5, height: BRAIN.h * 1.5 });
  load.svg('menu-socket', 'assets/objects/menu/socket.svg', { width: SOCKET.w * 2, height: SOCKET.h * 2 });
  load.svg('menu-light', 'assets/objects/menu/light.svg', { width: LIGHT.w, height: LIGHT.h });
  preloadWood(load, ['wood_1', 'wood_2']);
}

export class MenuLamp {
  private readonly specks: Speck[];
  private readonly boy: BoredBoy;
  private time = 0;
  private readonly x: number;
  private readonly cy: number;

  /** x: the lamp's axis; cy: the screen's centre line. */
  constructor(scene: Phaser.Scene, x: number, cy: number) {
    this.x = x;
    this.cy = cy;
    const { add } = scene;
    add.image(x, cy + FLOOR, 'menu-light').setOrigin(0.5, LIGHT.floor / LIGHT.h).setDisplaySize(LIGHT.w, LIGHT.h);
    this.specks = Array.from({ length: DUST.count }, () => ({
      dot: add.circle(0, 0, Phaser.Math.FloatBetween(1.5, 4.5), 0xffffff),
      across: Phaser.Math.FloatBetween(-1, 1),
      y: Phaser.Math.FloatBetween(DUST.top, DUST.bottom),
      speed: Phaser.Math.FloatBetween(DUST.speed[0], DUST.speed[1]),
      alpha: Phaser.Math.FloatBetween(0.25, 0.75),
      phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
    }));
    // The wire comes from the top edge, however tall the screen is.
    add.rectangle(x, 0, WIRE, cy + SOCKET.top + 2, 0xffffff).setOrigin(0.5, 0);
    add.image(x, cy + SOCKET.top, 'menu-socket').setOrigin(0.5, 0).setDisplaySize(SOCKET.w, SOCKET.h);
    add.image(x, cy + BRAIN.y, 'menu-brain').setDisplaySize(BRAIN.w, BRAIN.h);
    for (const g of GRASS) add.image(x + g.x, cy + FLOOR + 1, g.key).setOrigin(0.5, 1).setDisplaySize(g.w, g.h);
    this.boy = new BoredBoy(scene, x, cy + FLOOR + 2, BOY_SCALE);
    this.update(0);
  }

  /** delta: ms since the last frame. */
  update(delta: number) {
    const dt = Math.min(delta, 100) / 1000;
    this.time += dt;
    for (const s of this.specks) {
      s.y += s.speed * dt;
      if (s.y > DUST.bottom) {
        s.y = DUST.top;
        s.across = Phaser.Math.FloatBetween(-1, 1);
      }
      const half = DUST.half + (s.y - DUST.top) * DUST.spread;
      s.dot.setPosition(this.x + s.across * half + DUST.sway * Math.sin(this.time * 0.6 + s.phase), this.cy + s.y);
      s.dot.setAlpha(s.alpha * Math.min(1, (s.y - DUST.top) / DUST.fade, (DUST.bottom - s.y) / DUST.fade));
    }
    this.boy.update(dt);
  }
}
