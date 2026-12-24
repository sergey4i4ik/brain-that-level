import Phaser from 'phaser';
import { FONT_MAIN } from './config';
import { playClick } from './audio';
import { t } from './i18n';

/**
 * The Unity project renders in linear colour space, so a semi-transparent white over
 * black looks brighter there. Convert a Unity alpha to the alpha that looks the same here.
 */
export const linearAlpha = (a: number) => (a <= 0.0031308 ? 12.92 * a : 1.055 * Math.pow(a, 1 / 2.4) - 0.055);

/** Extra touch area around text buttons, in canvas units (~10-15 screen px on a phone). */
const BACK_MARGIN = 30;

/** Extra letter spacing (in em) that matches TMP bold text in the Unity build. */
const BOLD_SPACING = 0.09;

export interface LabelOptions {
  bold?: boolean; // TMP style 3 (bold + italic) is used almost everywhere; false = TMP style 0
  color?: string;
  alpha?: number; // Unity alpha (converted)
  originX?: number;
}

export function label(scene: Phaser.Scene, x: number, y: number, text: string, size: number, o: LabelOptions = {}) {
  return scene.add
    .text(x, y, text, {
      fontFamily: FONT_MAIN,
      fontSize: `${size}px`,
      // TextMeshPro "bold" on an SDF font mostly adds letter spacing; the browser's fake bold
      // smears the distressed texture instead. So: italic + spacing, no synthetic bold.
      fontStyle: o.bold === false ? 'normal' : 'italic',
      letterSpacing: o.bold === false ? 0 : Math.round(size * BOLD_SPACING),
      color: o.color ?? '#ffffff',
      padding: { x: 16, y: 8 },
    })
    .setOrigin(o.originX ?? 0.5, 0.5)
    .setAlpha(o.alpha === undefined ? 1 : linearAlpha(o.alpha));
}

/** Border of the wide frames (frame.png: 5px on a 500x115 image). */
export const FRAME_BORDER = 5;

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
export type DrawnGlyph = 'menu' | 'pause' | 'play';

export function glyph(scene: Phaser.Scene, name: DrawnGlyph, size: number, color = 0xffffff) {
  const k = size / 150;
  const g = scene.add.graphics().fillStyle(color, 1);
  const o = -size / 2; // centre the 150-unit box on (0, 0)
  if (name === 'menu') {
    for (const y of [31, 67, 103]) g.fillRoundedRect(o + 22 * k, o + y * k, 106 * k, 16 * k, 8 * k);
  } else if (name === 'pause') {
    g.fillRect(o + 39 * k, o + 36 * k, 22 * k, 78 * k).fillRect(o + 89 * k, o + 36 * k, 22 * k, 78 * k);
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
  const drawn = icon === 'menu' || icon === 'pause' || icon === 'play';
  const inner = drawn ? glyph(scene, icon, size) : scene.add.image(0, 0, icon).setDisplaySize(size, size);
  const border = frameBox(scene, 0, 0, size, size, (size * 8) / 150);
  return scene.add.container(x, y, [border, inner]);
}

type Visual = Phaser.GameObjects.Components.AlphaSingle & Phaser.GameObjects.GameObject;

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
  zone.on('pointerup', () => {
    restore();
    if (opts.canClick && !opts.canClick()) return;
    if (opts.sound !== false) playClick();
    onClick();
  });
  return zone;
}

/**
 * Common layout of the Levels / Settings / Languages screens in Menu.unity:
 * faint bubbles background, grey title, two lines and a "Back" button.
 */
export function screenFrame(scene: Phaser.Scene, titleKey: string, onBack: () => void) {
  const cx = scene.cameras.main.centerX;
  const cy = scene.cameras.main.centerY;

  // "Bg": three 1300x1300 bubble images, alpha 0.02 in linear space.
  const bubbles: [number, number, boolean][] = [
    [468, 72, false],
    [-558, -872, false],
    [-772, 333, true],
  ];
  for (const [x, y, flip] of bubbles) {
    scene.add
      .image(cx + x, cy + y, 'bg-bubbles', 'bg-bubbles_0')
      .setDisplaySize(1300, 1300)
      .setFlipX(flip)
      .setAlpha(linearAlpha(0.02));
  }

  label(scene, cx - 990, cy - 455, t(titleKey), 80, { alpha: 0.39, originX: 0 });
  const lineAlpha = linearAlpha(0.39);
  scene.add.rectangle(cx, cy - 400, 2000, 5, 0xffffff, lineAlpha);
  scene.add.rectangle(cx, cy + 400, 2000, 5, 0xffffff, lineAlpha);

  const back = label(scene, cx - 990, cy + 455, t('back'), 70, { originX: 0 });
  // Generous invisible hit area around the label (italic glyphs overhang the measured width).
  const m = BACK_MARGIN;
  button(scene, cx - 990 + back.width / 2, cy + 455, back.width + m * 2, back.height + m * 2, onBack, [back]);
}

/** Base for menu screens: builds the layout and rebuilds it when the screen size changes. */
export abstract class UIScene extends Phaser.Scene {
  protected abstract build(): void;

  create() {
    this.build();
    this.scale.on('resize', this.rebuild, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.rebuild, this));
  }

  protected rebuild() {
    this.tweens.killAll();
    this.children.removeAll(true);
    this.build();
  }
}
