import Phaser from 'phaser';
import { button, label } from '../ui';

/*
 * Left side of the main menu: the items on wooden boards hanging one under another, black
 * against a faint light like the levels' woods. Canvas units from the screen centre, on the
 * boards' axis.
 */

export interface MenuItem {
  text: string;
  onClick: () => void;
}

/** Two widths: the wide one for languages with a word that does not fit the standard one. */
const WIDTH = { standard: 740, wide: 930 };
/** Least room left beside a word, both sides together. */
const MARGIN = 100;
// Whole boards for the 1st and 3rd (settings, where the longest words are), cracked ones between.
// h: drawn height; tilt in degrees.
const BOARDS = [
  { key: 'menu-board-d', y: -375, h: 145, tilt: -1.2, flip: false },
  { key: 'menu-board-a', y: -135, h: 138, tilt: 1, flip: false },
  { key: 'menu-board-d', y: 105, h: 145, tilt: -0.8, flip: true },
  { key: 'menu-board-a', y: 345, h: 138, tilt: 1.3, flip: true },
];
const TEXT = { size: 84, alpha: 0.88, padding: 32 };
/** Ropes: distance from the boards' ends, thickness. */
const ROPE = { inset: 78, width: 7 };
/** backlight.svg: its size, its centre line, for the standard width. */
const LIGHT = { w: 1300, h: 1500, centre: 765 };
// Grass on the boards: distance inwards from the right (side 1) or left (-1) rope.
const GRASS = [
  { board: 0, key: 'wood-grass-2', side: 1, inward: 57, w: 62, h: 51 },
  { board: 2, key: 'wood-grass-1', side: -1, inward: 70, w: 56, h: 63 },
];
/** The boards' upper edge, from their middle (grass stands a little inside it). */
const EDGE = -61;

export function preloadMenuBoards(load: Phaser.Loader.LoaderPlugin) {
  load.svg('menu-backlight', 'assets/objects/menu/backlight.svg', { width: LIGHT.w / 2, height: LIGHT.h / 2 });
  // The levels' planks, sharper: they are drawn much larger here.
  for (const n of ['a', 'd']) load.svg(`menu-board-${n}`, `assets/objects/wood/plank-long-${n}.svg`, { scale: 6 });
}

/** x: the boards' axis; cy: the screen's centre line. */
export function addMenuBoards(scene: Phaser.Scene, x: number, cy: number, items: MenuItem[]) {
  const { add } = scene;
  const light = add.image(x, cy, 'menu-backlight').setOrigin(0.5, LIGHT.centre / LIGHT.h);
  const ropes = add.graphics();

  const boards = BOARDS.map((b) => add.image(x, cy + b.y, b.key).setAngle(b.tilt).setFlipX(b.flip));
  const texts = items.map((item, i) =>
    label(scene, x, cy + BOARDS[i].y, item.text, TEXT.size).setAngle(BOARDS[i].tilt).setAlpha(TEXT.alpha),
  );

  const longest = Math.max(...texts.map((t) => t.width - TEXT.padding));
  const width = longest + MARGIN > WIDTH.standard ? WIDTH.wide : WIDTH.standard;
  const ropeX = width / 2 - ROPE.inset;
  light.setDisplaySize(LIGHT.w * (width / WIDTH.standard), LIGHT.h);
  boards.forEach((img, i) => img.setDisplaySize(width * 1.017, BOARDS[i].h));
  for (const t of texts) t.setScale(Math.min(1, (width - MARGIN) / (t.width - TEXT.padding)));

  /** A point on board i, (dx, dy) from its middle along its tilt. */
  const on = (i: number, dx: number, dy: number) => {
    const p = new Phaser.Math.Vector2(dx, dy).rotate(Phaser.Math.DegToRad(BOARDS[i].tilt));
    return p.add({ x, y: cy + BOARDS[i].y });
  };

  ropes.lineStyle(ROPE.width, 0x000000);
  for (const side of [-1, 1]) {
    // From the top edge, however tall the screen is, behind every board.
    const points = [new Phaser.Math.Vector2(x + side * ropeX, -10), ...BOARDS.map((_, i) => on(i, side * ropeX, 0))];
    ropes.strokePoints(points);
  }
  for (const g of GRASS) {
    const p = on(g.board, g.side * (ropeX - g.inward), EDGE);
    add.image(p.x, p.y, g.key).setOrigin(0.5, 1).setDisplaySize(g.w, g.h).setAngle(BOARDS[g.board].tilt);
  }
  items.forEach((item, i) => button(scene, x, cy + BOARDS[i].y, width, 170, item.onClick, [texts[i]]));
}
