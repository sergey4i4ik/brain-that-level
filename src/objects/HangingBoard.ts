import Phaser from 'phaser';
import { t } from '../i18n';
import { ADJUST, BACK as BACK_BUTTON, button, label, PRESS } from '../ui';

/*
 * The inner screens of the menu (Levels, Settings, Languages, Support): one big black board
 * on two ropes against a faint light, the title above it and "Back" below. White neon marks
 * only what is on, selected or current. Canvas units from the screen centre.
 */

/** The board's edges. */
export const BOARD = { left: -827, right: 827, top: -350, bottom: 340 };
/** Off-white of all the words, as on the menu boards. */
const TEXT_ALPHA = 0.88;
/** label() pads its text by this much on each side. */
const PADDING = 16;

const TITLE = { y: -435, size: 86 };
const BACK = { arrowX: -795, x: -742, y: 435, size: 68, margin: 30 };
const ROPES = { xs: [-657, 657], width: 8 };
const LIGHT = { y: -10, w: 2800, h: 1640 };
const GRASS = [
  { key: 'wood-grass-2', x: 523, w: 66, h: 54 },
  { key: 'wood-grass-1', x: -567, w: 62, h: 70 },
];
/** The picture of the board is this much larger than its edges on each side. */
const BOARD_BLEED = 10;

export function preloadHangingBoard(load: Phaser.Loader.LoaderPlugin) {
  load.svg('screen-board', 'assets/objects/menu/board.svg');
  load.svg('screen-light', 'assets/objects/menu/board-light.svg', { width: LIGHT.w / 4, height: LIGHT.h / 4 });
}

/** The empty screen: light, board, title and "Back". */
export function boardScreen(scene: Phaser.Scene, titleKey: string, onBack: () => void) {
  const cx = scene.cameras.main.centerX;
  const cy = scene.cameras.main.centerY;
  const { add } = scene;

  add.image(cx, cy + LIGHT.y, 'screen-light').setDisplaySize(LIGHT.w, LIGHT.h);
  // From the top edge, however tall the screen is.
  const ropes = add.graphics().fillStyle(0x000000);
  for (const x of ROPES.xs) ropes.fillRect(cx + x - ROPES.width / 2, 0, ROPES.width, cy + BOARD.top + 30);
  add.image(cx + BOARD.left - BOARD_BLEED, cy + BOARD.top - BOARD_BLEED, 'screen-board').setOrigin(0);
  for (const g of GRASS) add.image(cx + g.x, cy + BOARD.top + 3, g.key).setOrigin(0.5, 1).setDisplaySize(g.w, g.h);

  word(scene, cx, cy + TITLE.y, t(titleKey), TITLE.size, 1400);

  const arrow = chevron(scene, cx + BACK.arrowX, cy + BACK.y, true);
  const back = word(scene, cx + BACK.x, cy + BACK.y, t('back'), BACK.size, 900, 0);
  const left = BACK.arrowX - 20 - BACK.margin;
  const right = BACK.x + back.displayWidth + BACK.margin;
  button(scene, cx + (left + right) / 2, cy + BACK.y, right - left, back.height + BACK.margin * 2, onBack, [arrow, back]).setData(BACK_BUTTON, true);
}

/** Words on the board, made smaller if they are wider than maxWidth. originX: 0, 0.5 or 1. */
export function word(scene: Phaser.Scene, x: number, y: number, text: string, size: number, maxWidth: number, originX = 0.5, lang?: string) {
  const w = label(scene, x + (originX * 2 - 1) * PADDING, y, text, size, { originX, lang });
  return w.setScale(Math.min(1, maxWidth / (w.width - PADDING * 2))).setAlpha(TEXT_ALPHA);
}

/** Thin line between two rows, fading out at the ends. */
export function rule(scene: Phaser.Scene, y: number) {
  const cx = scene.cameras.main.centerX;
  const half = BOARD.right - 80;
  const g = scene.add.graphics();
  const [end, mid] = [0.05, 0.38];
  g.fillGradientStyle(0xffffff, 0xffffff, 0xffffff, 0xffffff, end, mid, end, mid).fillRect(cx - half, y, half, 3);
  g.fillGradientStyle(0xffffff, 0xffffff, 0xffffff, 0xffffff, mid, end, mid, end).fillRect(cx, y, half, 3);
  return g;
}

/** A picture drawn once in code and kept as a texture; (0, 0) is its middle. */
export function drawn(scene: Phaser.Scene, x: number, y: number, key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  if (!scene.textures.exists(key)) {
    const texture = scene.textures.createCanvas(key, w, h)!;
    const c = texture.getContext();
    c.translate(w / 2, h / 2);
    c.lineJoin = c.lineCap = 'round';
    draw(c);
    texture.refresh();
  }
  return scene.add.image(x, y, key);
}

/** Runs a drawing with a soft white glow around it. */
function glowing(c: CanvasRenderingContext2D, alpha: number, draw: () => void) {
  c.save();
  c.globalAlpha = alpha;
  c.shadowColor = '#fff';
  c.shadowBlur = 20;
  draw();
  c.restore();
}
const GLOW_ROOM = 80;

export function chevron(scene: Phaser.Scene, x: number, y: number, left = false) {
  return drawn(scene, x, y, 'screen-chevron', 44, 64, (c) => {
    c.strokeStyle = '#fff';
    c.lineWidth = 10;
    c.stroke(new Path2D('M-12 -23L12 0L-12 23'));
  })
    .setFlipX(left)
    .setAlpha(TEXT_ALPHA);
}

/** A cup of coffee with steam over it. */
export function cup(scene: Phaser.Scene, x: number, y: number) {
  return drawn(scene, x, y, 'screen-cup', 110, 110, (c) => {
    c.fillStyle = c.strokeStyle = '#fff';
    c.fill(new Path2D('M-36 -8L26 -8L21 30Q19 38 10 38L-20 38Q-29 38 -31 30Z'));
    c.lineWidth = 7;
    c.stroke(new Path2D('M26 0Q46 0 43 13Q40 25 22 24'));
    c.lineWidth = 5;
    for (const s of [-22, -5, 12]) c.stroke(new Path2D(`M${s} -20Q${s - 8} -28 ${s} -35Q${s + 8} -42 ${s} -50`));
  }).setAlpha(TEXT_ALPHA);
}

/** 'skipped': a level gone past without playing it, a dull red that asks to be put right. */
export type PlateState = 'plain' | 'glow' | 'dim' | 'skipped';

/** Different hand-cut outlines; mirroring them gives four times as many. */
const PLATE_SHAPES = 4;

export function plateOutline(w: number, h: number, shape: number) {
  const rnd = new Phaser.Math.RandomDataGenerator([`plate${shape}`]);
  const j = () => rnd.realInRange(-3.5, 3.5);
  const [r, d, q] = [w / 2, h / 2, 12];
  const start = -d + j();
  return new Path2D(
    `M${-r + q} ${start}L${r - q} ${-d + j()}Q${r} ${-d} ${r + j()} ${-d + q}` +
      `L${r + j()} ${d - q}Q${r} ${d} ${r - q} ${d + j()}` +
      `L${-r + q} ${d + j()}Q${-r} ${d} ${-r + j()} ${d - q}` +
      `L${-r + j()} ${-d + q}Q${-r} ${-d} ${-r + q} ${start}Z`,
  );
}

/** A small plate with uneven edges. n: its number on the screen, picks the outline. */
export function plate(scene: Phaser.Scene, x: number, y: number, w: number, h: number, state: PlateState, n = 0) {
  const look = (n * 7) % (PLATE_SHAPES * 4);
  const shape = look % PLATE_SHAPES;
  const mirror = Math.floor(look / PLATE_SHAPES);
  return drawn(scene, x, y, `plate-${w}x${h}-${state}-${shape}`, w + GLOW_ROOM, h + GLOW_ROOM, (c) => {
    const outline = plateOutline(w, h, shape);
    if (state === 'glow') {
      c.strokeStyle = '#fff';
      glowing(c, 0.9, () => {
        c.lineWidth = 8;
        c.stroke(outline);
      });
    }
    const [fill, stroke, width] = {
      plain: ['#1b1b1d', '#8c8c90', 4] as const,
      glow: ['#4a4a4d', '#fff', 5.5] as const,
      dim: ['#000', '#2e2e31', 4] as const,
      skipped: ['#2a0f0d', '#b5473d', 5] as const,
    }[state];
    c.fillStyle = fill;
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.fill(outline);
    c.stroke(outline);
  }).setFlip((mirror & 1) === 1, (mirror & 2) === 2);
}

const TOGGLE = { w: 170, h: 84, dot: 28, ms: 150 };

/** Neon switch: glows when on. */
export function toggle(scene: Phaser.Scene, x: number, y: number, get: () => boolean, set: (on: boolean) => void) {
  const { w, h, dot } = TOGGLE;
  const travel = w / 2 - h / 2;
  const part = (on: boolean, name: string, pw: number, ph: number, draw: (c: CanvasRenderingContext2D) => void) =>
    drawn(scene, 0, 0, `toggle-${name}-${on ? 'on' : 'off'}`, pw + GLOW_ROOM, ph + GLOW_ROOM, draw);
  const track = (on: boolean) =>
    part(on, 'track', w, h, (c) => {
      c.beginPath();
      c.roundRect(-w / 2, -h / 2, w, h, h / 2);
      c.strokeStyle = on ? '#fff' : '#77777b';
      if (on) {
        c.lineWidth = 7;
        glowing(c, 0.8, () => c.stroke());
      }
      c.fillStyle = on ? '#3c3c3e' : '#0b0b0c';
      c.lineWidth = 5;
      c.fill();
      c.stroke();
    });
  const knob = (on: boolean) =>
    part(on, 'dot', dot * 2, dot * 2, (c) => {
      c.beginPath();
      c.arc(0, 0, dot, 0, Math.PI * 2);
      c.fillStyle = on ? '#fff' : '#77777b';
      if (on) glowing(c, 1, () => c.fill());
      else c.fill();
    });

  const [trackOff, trackOn, dotOff, dotOn] = [track(false), track(true), knob(false), knob(true)];
  const box = scene.add.container(x, y, [trackOff, trackOn, dotOff, dotOn]);
  const pos = { v: get() ? 1 : 0 };
  const render = () => {
    trackOn.setAlpha(pos.v);
    dotOn.setAlpha(pos.v);
    dotOff.x = dotOn.x = (pos.v * 2 - 1) * travel;
  };
  render();
  button(scene, x, y, w + 80, h + 60, () => {
    const on = !get();
    set(on);
    scene.tweens.killTweensOf(pos);
    scene.tweens.add({ targets: pos, v: on ? 1 : 0, duration: TOGGLE.ms, onUpdate: render, onComplete: render });
  }, [box]);
  return box;
}

const SLIDER = { rail: 12, dot: 30, hit: 120, step: 10 };

/**
 * Volume slider, 0 to 100: dragged or tapped, on the keyboard left and right move it. onEnd: let go or
 * moved with a key. toggle: Enter or Space on the keyboard; the slider then shows what get() says.
 */
export function slider(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  { get, set, onEnd, toggle }: { get: () => number; set: (value: number) => void; onEnd?: () => void; toggle: () => void },
) {
  const { rail, dot } = SLIDER;
  const line = scene.add.graphics({ x, y });
  const knob = (on: boolean) =>
    drawn(scene, x, y, `slider-dot-${on ? 'on' : 'off'}`, dot * 2 + GLOW_ROOM, dot * 2 + GLOW_ROOM, (c) => {
      c.beginPath();
      c.arc(0, 0, dot, 0, Math.PI * 2);
      c.fillStyle = on ? '#fff' : '#77777b';
      if (on) glowing(c, 1, () => c.fill());
      else c.fill();
    });
  const [off, on] = [knob(false), knob(true)];
  const render = () => {
    const v = get();
    const at = (w * v) / 100;
    line.clear().fillStyle(0x4a4a4d).fillRoundedRect(-w / 2, -rail / 2, w, rail, rail / 2);
    if (at >= rail) line.fillStyle(0xffffff).fillRoundedRect(-w / 2, -rail / 2, at, rail, rail / 2);
    off.setVisible(v === 0).x = on.setVisible(v > 0).x = x - w / 2 + at;
  };
  render();
  const change = (value: number) => {
    const v = Phaser.Math.Clamp(Math.round(value), 0, 100);
    if (v === get()) return;
    set(v);
    render();
  };

  const zone = scene.add.zone(x, y, w + 2 * dot + 40, SLIDER.hit).setInteractive({ useHandCursor: true });
  let finger: number | undefined;
  const follow = (p: Phaser.Input.Pointer) => {
    if (p.id === finger) change(((p.x - x) / w + 0.5) * 100);
  };
  const end = (p: Phaser.Input.Pointer) => {
    if (p.id !== finger) return;
    finger = undefined;
    onEnd?.();
  };
  zone.on('pointerdown', (p: Phaser.Input.Pointer) => {
    if (finger !== undefined) return;
    finger = p.id;
    follow(p);
  });
  scene.input.on('pointermove', follow).on('pointerup', end).on('pointerupoutside', end);
  zone.once('destroy', () => scene.input?.off('pointermove', follow).off('pointerup', end).off('pointerupoutside', end));

  zone.setData(ADJUST, (dir: -1 | 1) => {
    change(get() + dir * SLIDER.step);
    onEnd?.();
  });
  return zone.setData(PRESS, () => {
    toggle();
    render();
    onEnd?.();
  });
}
