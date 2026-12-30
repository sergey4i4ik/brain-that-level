import Phaser from 'phaser';
import { playClick } from './audio';
import { FONT_WEIGHT, fontFor } from './fonts';
import { getLocale } from './i18n';
import { needsScuffs, scuff } from './scuffs';

/**
 * The Unity project renders in linear colour space, so a semi-transparent white over
 * black looks brighter there. Convert a Unity alpha to the alpha that looks the same here.
 */
export const linearAlpha = (a: number) => (a <= 0.0031308 ? 12.92 * a : 1.055 * Math.pow(a, 1 / 2.4) - 0.055);

/** Extra letter spacing (in em) that matches TMP bold text in the Unity build. */
const BOLD_SPACING = 0.09;

/** Scripts whose letters join up: spacing would tear the words apart. */
const JOINED = /[\u0600-\u06ff\u0900-\u097f\u0e00-\u0e7f]/;
const ARABIC = /[\u0600-\u06ff]/;

export interface LabelOptions {
  bold?: boolean; // TMP style 3 (bold + italic) is used almost everywhere; false = TMP style 0
  color?: string;
  alpha?: number; // Unity alpha (converted)
  originX?: number;
  lang?: string; // language of the text, if not the current one
}

export function label(scene: Phaser.Scene, x: number, y: number, text: string, size: number, o: LabelOptions = {}) {
  const spaced = o.bold !== false && !JOINED.test(text);
  // Right-to-left isolate, so that brackets end up on the proper side.
  const shown = ARABIC.test(text) ? `\u2067${text}\u2069` : text;
  const lang = o.lang ?? getLocale();
  const result = scene.add
    .text(x, y, shown, {
      fontFamily: fontFor(lang),
      fontSize: `${size}px`,
      // TextMeshPro "bold" on an SDF font mostly adds letter spacing; the browser's fake bold
      // smears the distressed texture instead. So: italic + spacing, no synthetic bold.
      fontStyle: `${o.bold === false ? '' : 'italic '}${FONT_WEIGHT}`,
      letterSpacing: spaced ? Math.round(size * BOLD_SPACING) : 0,
      color: o.color ?? '#ffffff',
      // The box is as tall as the main font; other scripts reach further up and down.
      padding: { x: 16, y: needsScuffs(lang) ? Math.round(size * 0.35) : 8 },
    })
    .setOrigin(o.originX ?? 0.5, 0.5)
    .setAlpha(o.alpha === undefined ? 1 : linearAlpha(o.alpha));
  if (needsScuffs(lang)) scuff(result, size);
  return result;
}

/**
 * Square/rectangular outline centred at (x, y): replaces frame.png / frame_small.png
 * and the borders baked into the icon PNGs. thickness is drawn inside w x h.
 */
export function frameBox(scene: Phaser.Scene, x: number, y: number, w: number, h: number, thickness: number, color = 0xffffff) {
  const g = scene.add.graphics({ x, y });
  g.lineStyle(thickness, color, 1).strokeRect(-w / 2 + thickness / 2, -h / 2 + thickness / 2, w - thickness, h - thickness);
  return g;
}

/** Simple icon glyphs drawn in code, in a 150x150 box like the original PNGs. */
export type DrawnGlyph = 'menu' | 'pause' | 'play' | 'skip';

export function glyph(scene: Phaser.Scene, name: DrawnGlyph, size: number, color = 0xffffff) {
  const k = size / 150;
  const g = scene.add.graphics().fillStyle(color, 1);
  const o = -size / 2; // centre the 150-unit box on (0, 0)
  if (name === 'menu') {
    for (const y of [31, 67, 103]) g.fillRoundedRect(o + 22 * k, o + y * k, 106 * k, 16 * k, 8 * k);
  } else if (name === 'pause') {
    g.fillRect(o + 39 * k, o + 36 * k, 22 * k, 78 * k).fillRect(o + 89 * k, o + 36 * k, 22 * k, 78 * k);
  } else if (name === 'skip') {
    // Two triangles running into a bar, as tall as the pause bars look.
    for (const x of [31, 67]) g.fillTriangle(o + x * k, o + 42 * k, o + x * k, o + 108 * k, o + (x + 36) * k, o + 75 * k);
    g.fillRect(o + 104 * k, o + 42 * k, 15 * k, 66 * k);
  } else {
    g.fillTriangle(o + 52 * k, o + 35 * k, o + 52 * k, o + 115 * k, o + 108 * k, o + 75 * k);
  }
  return g;
}

/**
 * Framed icon of the given size: border (8/150 of the size, like the PNGs) plus either a
 * glyph drawn in code or an SVG texture key.
 */
export function iconBox(scene: Phaser.Scene, x: number, y: number, size: number, icon: DrawnGlyph | string) {
  const drawn = icon === 'menu' || icon === 'pause' || icon === 'play' || icon === 'skip';
  const inner = drawn ? glyph(scene, icon, size) : scene.add.image(0, 0, icon).setDisplaySize(size, size);
  const border = frameBox(scene, 0, 0, size, size, (size * 8) / 150);
  return scene.add.container(x, y, [border, inner]);
}

type Visual = Phaser.GameObjects.Components.AlphaSingle & Phaser.GameObjects.GameObject;

/** What a button does, kept in its zone's data; BACK marks the one that Esc presses. */
export const PRESS = 'press';
export const BACK = 'back';
/** What left and right do on a chosen slider, given -1 or 1. */
export const ADJUST = 'adjust';

/** Invisible hit area with press feedback on the given visuals and a click sound. */
export function button(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  h: number,
  onClick: () => void,
  visuals: Visual[] = [],
  opts: { sound?: boolean; canClick?: () => boolean } = {},
) {
  const base = visuals.map((v) => v.alpha);
  const restore = () => visuals.forEach((v, i) => v.setAlpha(base[i]));
  const zone = scene.add.zone(x, y, w, h).setInteractive({ useHandCursor: true });
  zone.on('pointerdown', () => visuals.forEach((v, i) => v.setAlpha(base[i] * 0.6)));
  zone.on('pointerout', restore);
  const press = () => {
    if (opts.sound !== false) playClick();
    onClick();
  };
  zone.on('pointerup', () => {
    restore();
    if (!opts.canClick || opts.canClick()) press();
  });
  return zone.setData(PRESS, press); // for the keyboard (UIScene)
}

/** The player's last press was on the keyboard: the menus then show which button is chosen. */
let byKeyboard = false;
const GAME_KEY = /^(Key|Digit|Arrow|Numpad|Enter|Space|Escape|Backspace)/;
window.addEventListener('keydown', (e) => (byKeyboard ||= GAME_KEY.test(e.code)), true);
window.addEventListener('pointerdown', () => (byKeyboard = false), true);

/** Corners around the chosen button (canvas px); buttons less than ROW apart in height are in one row. */
const MARK = { gap: 10, arm: 30, width: 7, color: 0xffffff };
/** The corners around something chosen, w x h, centred at (x, y). */
export function drawMark(scene: Phaser.Scene, x: number, y: number, w: number, h: number) {
  const [r, d] = [w / 2 + MARK.gap, h / 2 + MARK.gap];
  const g = scene.add.graphics({ x, y }).setDepth(10);
  g.lineStyle(MARK.width, MARK.color);
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      g.beginPath();
      g.moveTo(sx * (r - MARK.arm), sy * d);
      g.lineTo(sx * r, sy * d);
      g.lineTo(sx * r, sy * (d - MARK.arm));
      g.strokePath();
    }
  }
  return g;
}
const ROW = 40;
/** A grid's next row is no further than this. */
const NEXT_ROW = 200;

type Dir = 'left' | 'right' | 'up' | 'down';
const MOVES: Record<string, Dir> = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
  KeyA: 'left', KeyD: 'right', KeyW: 'up', KeyS: 'down',
};

/** Calls fn on Enter, Space or Esc: whatever a tap anywhere does. */
export function onAnyConfirm(scene: Phaser.Scene, fn: () => void) {
  for (const key of ['ENTER', 'SPACE', 'ESC']) scene.input.keyboard?.on(`keydown-${key}`, (e: KeyboardEvent) => !e.repeat && fn());
}

/**
 * Base for menu screens: builds the layout and rebuilds it when the screen size changes. On the
 * keyboard the arrows or WASD choose a button, Enter or Space presses it, Esc or
 * Backspace goes back (in full screen the browser keeps Esc for itself).
 */
export abstract class UIScene extends Phaser.Scene {
  protected abstract build(): void;

  /** The button chosen with the keyboard: its place among the screen's buttons. */
  protected chosen?: number;
  private mark?: Phaser.GameObjects.Graphics;

  create() {
    this.build();
    this.showMark();
    this.bindKeys();
    this.scale.on('resize', this.rebuild, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.rebuild, this));
  }

  protected rebuild() {
    this.tweens.killAll();
    this.children.removeAll(true);
    this.build();
    this.showMark();
  }

  // ---- Keyboard

  /** The button chosen first: the first one that is not "Back". */
  protected firstChoice(buttons: Phaser.GameObjects.Zone[]) {
    return Math.max(0, buttons.findIndex((b) => !b.getData(BACK)));
  }

  /** Where a button stands for the arrows. */
  protected place(b: Phaser.GameObjects.Zone) {
    return { x: b.x, y: b.y };
  }

  /** The keyboard has come to a button. */
  protected onChosen(_button: Phaser.GameObjects.Zone) {}

  /** In the order they were made. */
  private buttons() {
    return this.children.list.filter((o): o is Phaser.GameObjects.Zone => o instanceof Phaser.GameObjects.Zone && !!o.getData(PRESS));
  }

  protected bindKeys() {
    const kb = this.input.keyboard;
    if (!kb) return;
    kb.addCapture('UP,DOWN,LEFT,RIGHT,SPACE'); // or the page around the game scrolls
    kb.on('keydown', (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const buttons = this.buttons();
      const dir = MOVES[e.code];
      if (e.code === 'Escape' || e.code === 'Backspace') {
        if (!e.repeat) buttons.find((b) => b.getData(BACK))?.getData(PRESS)();
      } else if (dir || e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space') {
        // The first press only shows where he is.
        if (!this.mark?.active) this.showMark();
        else if (dir) {
          const adjust = dir === 'left' || dir === 'right' ? buttons[this.chosen!]?.getData(ADJUST) : undefined;
          if (adjust) adjust(dir === 'left' ? -1 : 1);
          else this.choose(buttons, dir, e.repeat);
        }
        else if (!e.repeat) buttons[this.chosen!]?.getData(PRESS)();
      }
    });
    this.input.on('pointerdown', this.hideMark, this);
  }

  private hideMark() {
    this.mark?.destroy();
    this.mark = undefined;
  }

  protected showMark() {
    this.hideMark();
    const buttons = this.buttons();
    if (!byKeyboard || !buttons.length) return;
    if (this.chosen === undefined || !buttons[this.chosen]) this.chosen = this.firstChoice(buttons);
    const b = buttons[this.chosen];
    this.mark = drawMark(this, b.x, b.y, b.width, b.height);
    this.onChosen(b);
  }

  /** Up and down go round: from the last row to the first and back. A key held down stops at the end. */
  private choose(buttons: Phaser.GameObjects.Zone[], dir: Dir, held: boolean) {
    const from = this.chosen!;
    const at = buttons.map((b) => this.place(b));
    const sideways = dir === 'left' || dir === 'right';
    const sign = dir === 'left' || dir === 'up' ? -1 : 1;
    const dx = (i: number) => at[i].x - at[from].x;
    const dy = (i: number) => at[i].y - at[from].y;
    const all = buttons.map((_, i) => i);
    let to: number | undefined;
    if (sideways) {
      to = all.filter((i) => Math.abs(dy(i)) < ROW && dx(i) * sign > 0).sort((a, b) => Math.abs(dx(a)) - Math.abs(dx(b)))[0];
      // The end of a grid's row: on to the next row.
      const next = from + sign;
      if (to === undefined && at[next] && dx(next) * sign < -ROW && Math.abs(dy(next)) < NEXT_ROW) to = next;
    } else {
      // The nearest row that way, and the nearest button in it.
      const ahead = all.filter((i) => dy(i) * sign >= ROW);
      // None that way: the furthest one the other way.
      const others = ahead.length || held ? ahead : all.filter((i) => dy(i) * sign <= -ROW);
      const row = Math.min(...others.map((i) => dy(i) * sign));
      to = others.filter((i) => dy(i) * sign < row + ROW).sort((a, b) => Math.abs(dx(a)) - Math.abs(dx(b)))[0];
    }
    if (to === undefined) return;
    this.chosen = to;
    this.showMark();
  }
}
