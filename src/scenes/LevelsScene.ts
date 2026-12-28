import Phaser from 'phaser';
import { levelName, TOTAL_LEVELS } from '../levels';
import { prefs } from '../storage';
import { BOARD, boardScreen, plate } from '../objects/HangingBoard';
import { type DragScroll, dragScroll } from '../scroll';
import { button, label, UIScene } from '../ui';
import { needs } from './WarmupScene';

// The scrolling part of the board, from the screen centre.
const VIEW = { x: BOARD.left + 10, y: BOARD.top + 8, w: 1590, h: BOARD.bottom - BOARD.top - 16 };
const COLS = 10;
const CELL = { w: 114, h: 112, stepX: 153, stepY: 142 };
/** Middle of the first plate, inside the view. */
const FIRST = { x: 117, y: 84 };
const PAD_BOTTOM = 28;
const NUMBER_SIZE = 62;
/** Three digits are too wide for a plate: the first keeps its size, the rest are smaller, at mid-height (the owner's choice). */
const SMALL_DIGITS = { size: 40, gap: 1 };
const NUMBER_COLOR = { plain: '#e2e2e2', glow: '#ffffff', dim: '#48484c', skipped: '#e27466' };
/** Rows sink into the dark at the edges where there is more to scroll to. */
const FADE = 112;
const BAR = { x: BOARD.right - 34, y: BOARD.top + 40, w: 8, h: 610 };

/** Where the grid stands in the world, away from the rest. */
const GRID_X = 100000;

export class LevelsScene extends UIScene {
  private gridCam?: Phaser.Cameras.Scene2D.Camera;
  private scrollY = 0;
  private maxScroll = 0;
  private fades: Phaser.GameObjects.Graphics[] = [];
  private bar?: Phaser.GameObjects.Graphics;
  private drag?: DragScroll;

  constructor() {
    super('Levels');
  }

  init() {
    this.chosen = undefined;
    this.drag = undefined;
  }

  preload() {
    needs(this, 'screens');
  }

  protected build() {
    const main = this.cameras.main;
    const cx = main.centerX;
    const cy = main.centerY;

    boardScreen(this, 'levels', () => this.scene.start('Menu'));
    this.add
      .graphics()
      .fillStyle(0x232326)
      .fillRoundedRect(cx + BAR.x - BAR.w / 2, cy + BAR.y, BAR.w, BAR.h, BAR.w / 2);
    this.bar = this.add.graphics({ x: cx + BAR.x, y: cy + BAR.y });
    const frameObjects = [...this.children.list];

    // The grid lives in its own world area (far right) and is shown through a
    // second camera whose viewport is the scroll view: that clips it and lets us scroll.
    const ox = GRID_X;
    const reached = Math.min(prefs.reachedLevel, TOTAL_LEVELS);
    const skipped = new Set(prefs.skipped);
    const rows = Math.ceil(TOTAL_LEVELS / COLS);
    const contentH = FIRST.y + (rows - 1) * CELL.stepY + CELL.h / 2 + PAD_BOTTOM;
    const barH = BAR.h * Math.min(1, VIEW.h / contentH);
    this.bar.fillStyle(0x9a9a9e).fillRoundedRect(-BAR.w / 2, 0, BAR.w, barH, BAR.w / 2);
    this.bar.setData('travel', BAR.h - barH);
    this.maxScroll = Math.max(0, contentH - VIEW.h);
    this.scrollY = Phaser.Math.Clamp(this.scrollY, 0, this.maxScroll);

    const gridObjects: Phaser.GameObjects.GameObject[] = [];
    for (let i = 1; i <= TOTAL_LEVELS; i++) {
      const col = (i - 1) % COLS;
      const row = Math.floor((i - 1) / COLS);
      const x = ox + FIRST.x + col * CELL.stepX;
      const y = FIRST.y + row * CELL.stepY;

      const state = skipped.has(levelName(i)) ? 'skipped' : i === reached ? 'glow' : i > reached ? 'dim' : 'plain';
      const frame = plate(this, x, y, CELL.w, CELL.h, state, i);
      const num = this.levelNumber(x, y, i, NUMBER_COLOR[state]);
      gridObjects.push(frame, ...num);
      if (i > reached) continue;

      const zone = button(this, x, y, CELL.w + 20, CELL.h + 20, () => this.playLevel(i), [frame, ...num], {
        canClick: () => !this.drag?.dragged,
      });
      gridObjects.push(zone);
    }
    // Fixed to the view, over the plates.
    this.fades = [0, 1].map((bottom) =>
      this.add
        .graphics()
        .fillGradientStyle(0, 0, 0, 0, 1 - bottom, 1 - bottom, bottom, bottom)
        .fillRect(0, bottom * (VIEW.h - FADE), VIEW.w, FADE)
        .setScrollFactor(0),
    );
    gridObjects.push(...this.fades);

    if (this.gridCam) this.cameras.remove(this.gridCam);
    this.gridCam = this.cameras.add(cx + VIEW.x, cy + VIEW.y, VIEW.w, VIEW.h);
    this.gridCam.setScroll(ox, 0);
    this.setScroll(this.scrollY);
    this.gridCam.ignore(frameObjects);
    main.ignore(gridObjects);

    this.drag?.stop();
    const area = new Phaser.Geom.Rectangle(cx + VIEW.x, cy + VIEW.y, VIEW.w, VIEW.h);
    this.drag = dragScroll(this, area, () => this.scrollY, (y) => this.setScroll(y));
  }

  /** The furthest level open. */
  protected firstChoice(buttons: Phaser.GameObjects.Zone[]) {
    return buttons.length - 1;
  }

  /** "Back" comes after the last row, however far the grid is scrolled. */
  protected place(b: Phaser.GameObjects.Zone) {
    return b.x < GRID_X ? { x: b.x, y: GRID_X } : { x: b.x - GRID_X + this.gridCam!.x, y: b.y };
  }

  /** Scrolls to the chosen level, clear of the dark edges. */
  protected onChosen(b: Phaser.GameObjects.Zone) {
    if (b.x < GRID_X) return;
    this.tweens.killAll(); // a fling
    const room = b.height / 2 + FADE / 2;
    this.setScroll(Phaser.Math.Clamp(this.scrollY, b.y + room - VIEW.h, b.y - room));
  }

  private levelNumber(x: number, y: number, n: number, color: string) {
    const text = String(n);
    if (text.length < 3) return [label(this, x, y, text, NUMBER_SIZE, { bold: false, color })];
    const first = label(this, x, y, text[0], NUMBER_SIZE, { bold: false, color });
    const rest = label(this, x, y, text.slice(1), SMALL_DIGITS.size, { bold: false, color });
    const inkWidth = (t: Phaser.GameObjects.Text) => t.width - (t.padding.left ?? 0) - (t.padding.right ?? 0);
    const left = x - (inkWidth(first) + SMALL_DIGITS.gap + inkWidth(rest)) / 2;
    first.x = left + inkWidth(first) / 2;
    rest.x = left + inkWidth(first) + SMALL_DIGITS.gap + inkWidth(rest) / 2;
    return [first, rest];
  }

  private setScroll(y: number) {
    this.scrollY = Phaser.Math.Clamp(y, 0, this.maxScroll);
    this.gridCam?.setScroll(this.gridCam.scrollX, this.scrollY);
    const left = this.maxScroll - this.scrollY;
    this.fades[0]?.setAlpha(Math.min(1, this.scrollY / FADE));
    this.fades[1]?.setAlpha(Math.min(1, left / FADE));
    if (this.bar && this.maxScroll) {
      const top = this.scale.height / 2 + BAR.y;
      this.bar.y = top + (this.bar.getData('travel') * this.scrollY) / this.maxScroll;
    }
  }

  private playLevel(level: number) {
    this.scene.start('Level', { level });
  }
}
