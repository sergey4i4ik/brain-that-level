import { t } from '../i18n';
import { BOARD, boardScreen, cup, plate, word } from '../objects/HangingBoard';
import { UIScene, button } from '../ui';
import { needs } from './WarmupScene';

/** The author's own page: whoever wants to sends as much as he likes. */
const DONATE_URL = 'https://paypal.me/4i4ik';

const TEXT = { top: BOARD.top + 95, step: 92, size: 62, maxWidth: BOARD.right - BOARD.left - 130 };
const COFFEE = { y: BOARD.bottom - 135, w: 860, h: 150, size: 72, cup: 84, gap: 34, maxWidth: 640 };

/** The game is free, without ads or purchases: a thank-you, and a button to buy the author a coffee. */
export class SupportScene extends UIScene {
  constructor() {
    super('Support');
  }

  init() {
    this.chosen = undefined;
  }

  preload() {
    needs(this, 'screens');
  }

  protected build() {
    const cx = this.cameras.main.centerX;
    const cy = this.cameras.main.centerY;

    boardScreen(this, 'support', () => this.scene.start('Menu'));

    // Line by line (each is one of its own in the translations), all of one size.
    const lines = t('support_text')
      .split('\n')
      .map((line, i) => word(this, cx, cy + TEXT.top + i * TEXT.step, line, TEXT.size, TEXT.maxWidth));
    const scale = Math.min(...lines.map((l) => l.scale));
    for (const l of lines) l.setScale(scale);

    const y = cy + COFFEE.y;
    const frame = plate(this, cx, y, COFFEE.w, COFFEE.h, 'glow');
    // The cup and the words beside it, together in the middle.
    const text = word(this, cx, y, t('buy_coffee'), COFFEE.size, COFFEE.maxWidth).setAlpha(1);
    text.x += (COFFEE.cup + COFFEE.gap) / 2;
    const coffee = cup(this, text.x - text.displayWidth / 2 - COFFEE.gap / 2 - COFFEE.cup / 2, y);
    button(this, cx, y, COFFEE.w + 20, COFFEE.h + 20, () => window.open(DONATE_URL, '_blank', 'noopener'), [frame, coffee, text]);
  }
}
