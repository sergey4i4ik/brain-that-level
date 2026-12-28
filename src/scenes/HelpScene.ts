import Phaser from 'phaser';
import { playClick } from '../audio';
import { t } from '../i18n';
import { drawn, plate, word } from '../objects/HangingBoard';
import { type DragScroll, dragScroll } from '../scroll';
import { BACK, button, label, UIScene } from '../ui';
import { needs } from './WarmupScene';

/*
 * The window with all the keys, over the menu or the pause: keys drawn as on a keyboard, a dash,
 * what they do. Longer than the screen: scrolled by dragging, the wheel, the arrows, Page Up and
 * Page Down. Canvas units from the screen centre.
 */

interface Row {
  /** Names from ARROWS or PAD, or as written on the key; '' leaves a gap. */
  keys: string[];
  /** A second line of keys, under the first. */
  below?: string[];
  text: string;
}
/** title: several words are put side by side. */
const SECTIONS: { title: string[]; rows: Row[] }[] = [
  {
    title: ['help_game'],
    rows: [
      { keys: ['A', 'D', '', 'left', 'right'], text: 'help_move' },
      { keys: ['Space', 'W', 'up'], text: 'help_jump' },
      { keys: ['E', 'Shift', 'S', 'down'], text: 'help_action' },
      { keys: ['4', '6'], text: 'help_joy_side' },
      { keys: ['5'], text: 'help_joy_middle' },
      { keys: ['N'], text: 'help_skip' },
      { keys: ['P', 'Esc'], text: 'help_pause' },
    ],
  },
  {
    title: ['help_menu'],
    rows: [
      { keys: ['W', 'A', 'S', 'D'], below: ['left', 'up', 'down', 'right'], text: 'help_choose' },
      { keys: ['Enter', 'Space'], text: 'help_press' },
      { keys: ['Backspace', 'Esc'], text: 'back' },
      { keys: ['H'], text: 'help_help' },
    ],
  },
  {
    title: ['help_pause'],
    rows: [
      { keys: ['Enter', 'P', 'Esc'], text: 'help_continue' },
      { keys: ['R'], text: 'help_restart' },
      { keys: ['M'], text: 'help_music' },
      { keys: ['S'], text: 'help_sounds' },
      { keys: ['Backspace'], text: 'help_exit' },
      { keys: ['H'], text: 'help_help' },
    ],
  },
  // A gamepad (gamepad.ts)
  {
    title: ['help_pad', 'help_game'],
    rows: [
      { keys: ['cross', 'stick-L'], text: 'help_move' },
      { keys: ['pad-down'], text: 'help_jump' },
      { keys: ['pad-left', 'pad-right'], text: 'help_action' },
      { keys: ['stick-R'], text: 'help_joy_side' },
      { keys: ['pad-up'], text: 'help_joy_middle' },
      { keys: ['Select'], text: 'help_skip' },
      { keys: ['Start'], text: 'help_pause' },
    ],
  },
  {
    title: ['help_pad', 'help_menu'],
    rows: [
      { keys: ['cross', 'stick-L'], text: 'help_choose' },
      { keys: ['pad-down'], text: 'help_press' },
      { keys: ['pad-right'], text: 'back' },
      { keys: ['Select'], text: 'help_help' },
    ],
  },
];
/** Which way an arrow key points, degrees from the right. */
const ARROWS: Record<string, number> = { right: 0, down: 90, left: 180, up: -90 };

/** Parts of a gamepad, drawn. The round buttons go by place, as their names differ from pad to pad. */
const PAD = /^(cross|stick-[LR]|pad-(down|right|left|up))$/;

const BOX = { w: 1800, h: 980 };
const SHADE = 0.8;
const TITLE = { y: -412, size: 78 };
const CLOSE = { x: 822, y: -412, size: 22, hit: 120 };
/** The part that scrolls. */
const VIEW = { x: -870, y: -345, w: 1740, h: 810 };
/** Inside the view: the dash's middle, the keys end left of it, the words begin right of it. */
const DASH = { x: 526, w: 34, h: 6, room: 52 };
const ROW = { step: 104, size: 52, maxWidth: 1020 };
const SECTION = { height: 130, size: 66, gap: 30, line: 420 };
const KEY = { h: 78, w: 78, wide: 44, gap: 12, space: 26, size: 42, lip: 9 };
const FADE = 70;
const BAR = { x: 1712, w: 8 };
/** The scrolling part stands here in the world, away from the rest. */
const FAR = 100000;

export interface HelpData {
  /** The scene it is opened over: paused until it closes. */
  over: 'Menu' | 'Pause';
}

/** Opens the window over a scene. */
export function openHelp(over: Phaser.Scene) {
  playClick();
  over.scene.launch('Help', { over: over.scene.key } as HelpData);
  over.scene.pause();
}

export class HelpScene extends UIScene {
  private over: HelpData['over'] = 'Menu';
  private view?: Phaser.Cameras.Scene2D.Camera;
  private drag?: DragScroll;
  private scrollY = 0;
  private maxScroll = 0;
  private fades: Phaser.GameObjects.Graphics[] = [];
  private bar?: Phaser.GameObjects.Graphics;
  private barTravel = 0;

  constructor() {
    super('Help');
  }

  init(data: HelpData) {
    this.over = data.over;
    this.scrollY = 0;
    // They went with the last time it was open.
    this.view = undefined;
    this.drag = undefined;
  }

  preload() {
    needs(this, 'screens');
  }

  protected build() {
    const main = this.cameras.main;
    const { centerX: cx, centerY: cy, width, height } = main;

    // Dark over the scene below; a tap on it closes the window.
    const shade = this.add.image(cx, cy, '__WHITE').setDisplaySize(width, height).setTint(0x000000).setAlpha(SHADE);
    const box = plate(this, cx, cy, BOX.w, BOX.h, 'plain');
    const outside = this.add.zone(cx, cy, width, height).setInteractive();
    outside.on('pointerup', (p: Phaser.Input.Pointer) => {
      const inside = (x: number, y: number) => Math.abs(x - cx) < BOX.w / 2 && Math.abs(y - cy) < BOX.h / 2;
      if (!inside(p.x, p.y) && !inside(p.downX, p.downY)) this.close();
    });
    const title = word(this, cx, cy + TITLE.y, t('controls'), TITLE.size, 1300);
    const cross = this.add.graphics({ x: cx + CLOSE.x, y: cy + CLOSE.y }).lineStyle(9, 0xffffff);
    for (const s of [-1, 1]) cross.lineBetween(-CLOSE.size, -s * CLOSE.size, CLOSE.size, s * CLOSE.size);
    const x = button(this, cross.x, cross.y, CLOSE.hit, CLOSE.hit, () => this.close(), [cross], { sound: false }).setData(BACK, true);
    const fixed = [shade, box, outside, title, cross, x];

    const from = this.children.list.length;
    const contentH = this.rows();
    this.maxScroll = Math.max(0, contentH - VIEW.h);
    this.fades = [0, 1].map((bottom) =>
      this.add
        .graphics({ x: FAR })
        .fillGradientStyle(0x1b1b1d, 0x1b1b1d, 0x1b1b1d, 0x1b1b1d, 1 - bottom, 1 - bottom, bottom, bottom)
        .fillRect(0, bottom * (VIEW.h - FADE), BAR.x - 20, FADE)
        .setScrollFactor(1, 0),
    );
    const barH = (VIEW.h * VIEW.h) / contentH;
    this.barTravel = VIEW.h - barH;
    this.bar = this.add.graphics({ x: FAR + BAR.x }).setScrollFactor(1, 0);
    this.bar.fillStyle(0x9a9a9e).fillRoundedRect(0, 0, BAR.w, barH, BAR.w / 2);
    const scrolled = this.children.list.slice(from);

    // Shown through a camera of its own, which clips it (as in LevelsScene).
    if (this.view) this.cameras.remove(this.view);
    this.view = this.cameras.add(cx + VIEW.x, cy + VIEW.y, VIEW.w, VIEW.h);
    this.view.setScroll(FAR, 0).ignore(fixed);
    main.ignore(scrolled);
    this.setScroll(this.scrollY);

    this.drag?.stop();
    const area = new Phaser.Geom.Rectangle(cx + VIEW.x, cy + VIEW.y, VIEW.w, VIEW.h);
    this.drag = dragScroll(this, area, () => this.scrollY, (y) => this.setScroll(y));
  }

  /** Draws everything that scrolls; returns its height. */
  private rows() {
    const middle = FAR + VIEW.w / 2;
    let y = 0;
    for (const section of SECTIONS) {
      y += SECTION.height / 2;
      const title = word(this, middle, y, section.title.map((k) => t(k)).join(' / '), SECTION.size, 800).setAlpha(1);
      const half = title.displayWidth / 2 + SECTION.gap;
      const line = this.add.graphics();
      const [end, near] = [0, 0.45];
      const white = [0xffffff, 0xffffff, 0xffffff, 0xffffff] as const;
      line.fillGradientStyle(...white, end, near, end, near).fillRect(middle - half - SECTION.line, y, SECTION.line, 3);
      line.fillGradientStyle(...white, near, end, near, end).fillRect(middle + half, y, SECTION.line, 3);
      y += SECTION.height / 2;
      for (const row of section.rows) {
        const line = KEY.h + KEY.gap;
        const height = ROW.step + (row.below ? line : 0);
        const at = y + height / 2;
        const lines = row.below ? [row.keys, row.below] : [row.keys];
        lines.forEach((keys, i) => this.keys(FAR + DASH.x - DASH.room, at + (i - (lines.length - 1) / 2) * line, keys));
        this.add.graphics().fillStyle(0xffffff, 0.6).fillRect(FAR + DASH.x - DASH.w / 2, at - DASH.h / 2, DASH.w, DASH.h);
        word(this, FAR + DASH.x + DASH.room, at, t(row.text), ROW.size, ROW.maxWidth, 0);
        y += height;
      }
    }
    return y + 20;
  }

  /** Keys side by side, the last one ending at right. */
  private keys(right: number, y: number, names: string[]) {
    let x = right;
    for (const name of [...names].reverse()) {
      if (!name) {
        x -= KEY.space;
        continue;
      }
      if (PAD.test(name)) {
        this.padPart(x - KEY.w / 2, y, name);
        x -= KEY.w + KEY.gap;
        continue;
      }
      const arrow = ARROWS[name];
      const text = arrow === undefined ? label(this, 0, y - KEY.lip / 2, name, KEY.size, { bold: false, lang: 'en' }) : undefined;
      const w = name.length > 1 && text ? Math.round(text.width - 32 + KEY.wide) : KEY.w;
      const cap = this.cap(x - w / 2, y, w);
      if (text) {
        text.x = x - w / 2;
        this.children.moveAbove(text, cap);
      } else {
        const g = this.add.graphics({ x: x - w / 2, y: y - KEY.lip / 2 }).setAngle(arrow);
        g.lineStyle(7, 0xffffff).lineBetween(-17, 0, 8, 0);
        g.fillStyle(0xffffff).fillTriangle(2, -14, 2, 14, 20, 0);
      }
      x -= w + KEY.gap;
    }
  }

  /** A part of a gamepad, as big as a key. */
  private padPart(x: number, y: number, name: string) {
    const g = this.add.graphics({ x, y });
    const [dark, light] = [0x3a3a3d, 0xd0d0d4];
    if (name === 'cross') {
      const [r, a] = [36, 13];
      const points = [[-a, -r], [a, -r], [a, -a], [r, -a], [r, a], [a, a], [a, r], [-a, r], [-a, a], [-r, a], [-r, -a], [-a, -a]];
      const shape = points.map(([px, py]) => new Phaser.Math.Vector2(px, py));
      g.fillStyle(dark).fillPoints(shape, true).lineStyle(4, light).strokePoints(shape, true, true);
    } else if (name.startsWith('stick')) {
      g.fillStyle(dark).fillCircle(0, 0, 36).lineStyle(4, light).strokeCircle(0, 0, 36).strokeCircle(0, 0, 25);
      label(this, x, y, name.slice(-1), 34, { bold: false, lang: 'en' });
    } else {
      // Four round buttons, the one meant is white.
      for (const [side, dx, dy] of [['down', 0, 1], ['right', 1, 0], ['left', -1, 0], ['up', 0, -1]] as const) {
        const here = name === `pad-${side}`;
        g.fillStyle(here ? 0xffffff : dark).fillCircle(dx * 25, dy * 25, here ? 15 : 12);
        if (!here) g.lineStyle(3, 0x8a8a8e).strokeCircle(dx * 25, dy * 25, 12);
      }
    }
  }

  /** An empty key: a cap standing a little above its base. */
  private cap(x: number, y: number, w: number) {
    const { h, lip } = KEY;
    return drawn(this, x, y, `keycap-${w}`, w + 8, h + 8, (c) => {
      const part = (top: number, height: number, fill: string, stroke: string) => {
        c.beginPath();
        c.roundRect(-w / 2 + 2, top, w - 4, height, 14);
        c.fillStyle = fill;
        c.strokeStyle = stroke;
        c.lineWidth = 4;
        c.fill();
        c.stroke();
      };
      part(-h / 2 + lip, h - lip - 2, '#77777b', '#77777b');
      part(-h / 2 + 2, h - lip - 4, '#3a3a3d', '#d0d0d4');
    });
  }

  private setScroll(y: number) {
    this.scrollY = Phaser.Math.Clamp(y, 0, this.maxScroll);
    this.view?.setScroll(FAR, this.scrollY);
    this.fades[0]?.setAlpha(Math.min(1, this.scrollY / FADE));
    this.fades[1]?.setAlpha(Math.min(1, (this.maxScroll - this.scrollY) / FADE));
    if (this.bar) this.bar.setVisible(this.maxScroll > 0).y = this.maxScroll ? (this.barTravel * this.scrollY) / this.maxScroll : 0;
  }

  /** On the keyboard: nothing to choose here, the arrows scroll. */
  protected showMark() {}

  protected bindKeys() {
    const kb = this.input.keyboard;
    if (!kb) return;
    kb.addCapture('UP,DOWN,PAGE_UP,PAGE_DOWN,HOME,END');
    const page = VIEW.h - ROW.step;
    const by: Record<string, number> = {
      ArrowUp: -ROW.step, ArrowDown: ROW.step, KeyW: -ROW.step, KeyS: ROW.step,
      PageUp: -page, PageDown: page, Home: -Infinity, End: Infinity,
    };
    let goal = 0;
    let glide: Phaser.Tweens.Tween | undefined;
    kb.on('keydown', (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const step = by[e.code];
      if (step !== undefined) {
        // Pressed again on the way: on from where it was going.
        goal = Phaser.Math.Clamp((glide?.isPlaying() ? goal : this.scrollY) + step, 0, this.maxScroll);
        this.tweens.killAll();
        const pos = { y: this.scrollY };
        glide = this.tweens.add({ targets: pos, y: goal, duration: 160, ease: 'Quad.easeOut', onUpdate: () => this.setScroll(pos.y) });
      } else if (!e.repeat && ['Escape', 'Backspace', 'Enter', 'NumpadEnter', 'KeyH'].includes(e.code)) this.close();
    });
  }

  private close() {
    playClick();
    this.scene.resume(this.over);
    this.scene.stop();
  }
}
