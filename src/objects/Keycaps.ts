import Phaser from 'phaser';
import { label } from '../ui';
import { drawn } from './HangingBoard';

/*
 * Keys of the keyboard and buttons of a gamepad, drawn side by side: the window with all the keys
 * (HelpScene) and the hint at the start of a level (ActionHint).
 */

/** Which way an arrow key points, degrees from the right. */
const ARROWS: Record<string, number> = { right: 0, down: 90, left: 180, up: -90 };
/** Parts of a gamepad, drawn. The round buttons go by place, as their names differ from pad to pad. */
const PAD = /^(cross|stick-[LR]|pad-(down|right|left|up))$/;

export const KEY = { h: 78, w: 78, wide: 44, gap: 12, space: 26, size: 42, lip: 9 };
/** The stroke between two keys that do the same: its width and height, and the room it takes. */
const OR = { w: 14, h: 36, room: 50, line: 5, alpha: 0.7 };

/**
 * Keys side by side, the last one ending at right. names: from ARROWS or PAD, or as written on the
 * key; '' leaves a gap, '/' is a stroke meaning "or". Returns where the first one begins.
 */
export function drawKeys(scene: Phaser.Scene, right: number, y: number, names: string[]): number {
  let x = right;
  for (const name of [...names].reverse()) {
    if (!name) {
      x -= KEY.space;
      continue;
    }
    if (name === '/') {
      const at = x + KEY.gap - OR.room / 2;
      scene.add.graphics().lineStyle(OR.line, 0xffffff, OR.alpha).lineBetween(at - OR.w / 2, y + OR.h / 2, at + OR.w / 2, y - OR.h / 2);
      x -= OR.room - KEY.gap;
      continue;
    }
    if (PAD.test(name)) {
      padPart(scene, x - KEY.w / 2, y, name);
      x -= KEY.w + KEY.gap;
      continue;
    }
    const arrow = ARROWS[name];
    const text = arrow === undefined ? label(scene, 0, y - KEY.lip / 2, name, KEY.size, { bold: false, lang: 'en' }) : undefined;
    const w = name.length > 1 && text ? Math.round(text.width - 32 + KEY.wide) : KEY.w;
    const under = cap(scene, x - w / 2, y, w);
    if (text) {
      text.x = x - w / 2;
      scene.children.moveAbove(text, under);
    } else {
      const g = scene.add.graphics({ x: x - w / 2, y: y - KEY.lip / 2 }).setAngle(arrow);
      g.lineStyle(7, 0xffffff).lineBetween(-17, 0, 8, 0);
      g.fillStyle(0xffffff).fillTriangle(2, -14, 2, 14, 20, 0);
    }
    x -= w + KEY.gap;
  }
  return x + KEY.gap;
}

/** A part of a gamepad, as big as a key. */
function padPart(scene: Phaser.Scene, x: number, y: number, name: string) {
  const g = scene.add.graphics({ x, y });
  const [dark, light] = [0x3a3a3d, 0xd0d0d4];
  if (name === 'cross') {
    const [r, a] = [36, 13];
    const points = [[-a, -r], [a, -r], [a, -a], [r, -a], [r, a], [a, a], [a, r], [-a, r], [-a, a], [-r, a], [-r, -a], [-a, -a]];
    const shape = points.map(([px, py]) => new Phaser.Math.Vector2(px, py));
    g.fillStyle(dark).fillPoints(shape, true).lineStyle(4, light).strokePoints(shape, true, true);
  } else if (name.startsWith('stick')) {
    g.fillStyle(dark).fillCircle(0, 0, 36).lineStyle(4, light).strokeCircle(0, 0, 36).strokeCircle(0, 0, 25);
    label(scene, x, y, name.slice(-1), 34, { bold: false, lang: 'en' });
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
function cap(scene: Phaser.Scene, x: number, y: number, w: number) {
  const { h, lip } = KEY;
  return drawn(scene, x, y, `keycap-${w}`, w + 8, h + 8, (c) => {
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
