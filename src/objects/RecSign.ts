import type Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { label } from '../ui';

/** Canvas px from the middle of the room: the corners of the picture, and how long their sides are. */
const FRAME = { x: 800, top: -440, bottom: 290, side: 90, line: 8, alpha: 0.85 };
/** The dot and the words stand this far under the top corners. */
const ROW = { y: 75, dot: 75, radius: 26, word: 100, time: 220, size: 64 };
const RED = 0xe0261c;
/** ms. How dim the dot gets when it blinks. */
const BLINK = { every: 1400, low: 0.25 };
const FADE_MS = 200;

/** What a video camera shows while it records (record-replay): the corners of the picture, a blinking red dot, the time. */
export class RecSign {
  private all: Phaser.GameObjects.Container;
  private dot: Phaser.GameObjects.Graphics;
  private time: Phaser.GameObjects.Text;
  private seconds = 0;

  constructor(scene: Phaser.Scene) {
    const corners = scene.add.graphics().lineStyle(FRAME.line, 0xffffff, FRAME.alpha);
    for (const sx of [-1, 1]) {
      for (const [y, sy] of [[FRAME.top, 1], [FRAME.bottom, -1]]) {
        const x = sx * FRAME.x;
        corners.beginPath().moveTo(x - sx * FRAME.side, y).lineTo(x, y).lineTo(x, y + sy * FRAME.side).strokePath();
      }
    }
    const y = FRAME.top + ROW.y;
    const { radius } = ROW;
    this.dot = scene.add.graphics({ x: -FRAME.x + ROW.dot, y });
    for (let i = 6; i > 0; i--) this.dot.fillStyle(RED, 0.07).fillCircle(0, 0, radius * (1 + i * 0.09));
    this.dot.fillStyle(RED).fillCircle(0, 0, radius);
    const text = { bold: false, lang: 'en', originX: 0 } as const;
    const word = label(scene, -FRAME.x + ROW.word, y, 'REC', ROW.size, text);
    this.time = label(scene, FRAME.x - ROW.time, y, '0:00', ROW.size, text);
    this.all = scene.add.container(GAME_WIDTH / 2, GAME_HEIGHT / 2, [corners, this.dot, word, this.time]).setDepth(10).setAlpha(0);
  }

  /** Every step. ms: how long it has been recording. */
  update(ms: number) {
    this.all.setAlpha(Math.min(1, ms / FADE_MS));
    this.dot.setAlpha(BLINK.low + ((1 - BLINK.low) * (1 + Math.cos((ms * Math.PI * 2) / BLINK.every))) / 2);
    const seconds = Math.floor(ms / 1000);
    if (seconds === this.seconds) return;
    this.seconds = seconds;
    this.time.setText(`${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`);
  }

  destroy() {
    this.all.destroy();
  }
}
