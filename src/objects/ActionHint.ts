import Phaser from 'phaser';
import { byGamepad } from '../gamepad';
import { t } from '../i18n';
import type { HintTime } from '../tries';
import { drawn, plateOutline, word } from './HangingBoard';
import { drawKeys } from './Keycaps';

/*
 * On a computer there are no buttons on the screen, so a level with something for the special button
 * says which key it is: a small plate in the middle of the screen, once each time he comes to the
 * level, not after a death (tries.ts keeps the time). It goes by itself, sooner once he walks,
 * and at once when he presses the key.
 */

/** ms, 4 s in all with going out. walk: how long it stays after his first step, so that one who runs from the start sees it too. */
const TIME = { stay: 3600, walk: 1500, in: 300, out: 400, breath: 1600 };
/** Canvas px. The dash's middle is at 0, the keys end left of it, the word begins right of it. */
const LOOK = { h: 128, margin: 50, size: 52, dash: { w: 34, h: 6, room: 43, alpha: 0.7 } };
const COLOR = { fill: '#3a3a3d', line: '#b9b9be', width: 2.5 };
const GLOW = { blur: 12, alpha: 0.6, room: 90 };

export class ActionHint {
  private box: Phaser.GameObjects.Container;
  private glow: Phaser.GameObjects.Image;
  private time: HintTime;

  constructor(scene: Phaser.Scene, time: HintTime) {
    this.time = time;
    const from = scene.children.list.length;
    const { dash } = LOOK;
    const left = drawKeys(scene, -dash.room, 0, byGamepad() ? ['pad-left', '/', 'pad-right'] : ['E', '/', 'Shift']);
    scene.add.graphics().fillStyle(0xffffff, dash.alpha).fillRect(-dash.w / 2, -dash.h / 2, dash.w, dash.h);
    const text = word(scene, dash.room, 0, t('action'), LOOK.size, 1000, 0).setAlpha(1);
    const right = dash.room + text.displayWidth - 32; // without its padding
    const inner = scene.add.container(-(left + right) / 2, 0, scene.children.list.slice(from));

    const w = Math.round((right - left) / 2 + LOOK.margin) * 2;
    const plate = (name: string, draw: (c: CanvasRenderingContext2D, outline: Path2D) => void) =>
      drawn(scene, 0, 0, `hint-${name}-${w}`, w + GLOW.room, LOOK.h + GLOW.room, (c) => {
        c.lineWidth = COLOR.width;
        draw(c, plateOutline(w, LOOK.h, 1));
      });
    this.glow = plate('glow', (c, outline) => {
      c.strokeStyle = c.shadowColor = '#fff';
      c.shadowBlur = GLOW.blur;
      c.stroke(outline);
      c.stroke(outline);
    });
    const base = plate('base', (c, outline) => {
      c.fillStyle = COLOR.fill;
      c.strokeStyle = COLOR.line;
      c.fill(outline);
      c.stroke(outline);
    });
    const { centerX, centerY } = scene.cameras.main;
    this.box = scene.add.container(centerX, centerY, [this.glow, base, inner]);
    this.draw();
  }

  /** Every frame. walking: he is being walked. False when it is over and gone. */
  update(delta: number, walking: boolean): boolean {
    const { time } = this;
    time.shown += delta;
    if (walking) time.end = Math.min(time.end, time.shown + TIME.walk);
    if (time.shown < this.end + TIME.out) {
      this.draw();
      return true;
    }
    this.box.destroy();
    return false;
  }

  /** He has pressed the key. */
  pressed() {
    this.time.end = Math.min(this.time.end, this.time.shown);
  }

  private get end() {
    return Math.min(TIME.stay, this.time.end);
  }

  private draw() {
    const { shown } = this.time;
    const come = Math.min(1, shown / TIME.in);
    const gone = Phaser.Math.Clamp((shown - this.end) / TIME.out, 0, 1);
    this.box.setAlpha(come * (1 - gone)).setScale(0.85 + 0.15 * Phaser.Math.Easing.Back.Out(come));
    this.glow.setAlpha((GLOW.alpha * (1 - Math.cos((shown * Math.PI * 2) / TIME.breath))) / 2);
  }
}

/** Not shown yet, or not long enough: he may have died in the first second. */
export const hintDue = (time: HintTime) => time.shown < Math.min(TIME.stay, time.end);
