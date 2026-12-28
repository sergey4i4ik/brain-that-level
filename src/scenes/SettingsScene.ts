import { setMusic, setSounds } from '../audio';
import { getLanguages, getLocale, t } from '../i18n';
import { BOARD, boardScreen, chevron, rule, toggle, word } from '../objects/HangingBoard';
import { prefs } from '../storage';
import { UIScene, button } from '../ui';
import { needs } from './WarmupScene';

const FIRST_ROW = BOARD.top + 90;
const ROW_STEP = 170;
const RULE_DY = 83;
const TITLE = { x: BOARD.left + 90, size: 68, maxWidth: 1190 };
const TOGGLE_X = BOARD.right - 175;
const LANGUAGE = { right: BOARD.right - 130, size: 66, maxWidth: 600, arrowX: BOARD.right - 89, hitW: 640 };

export class SettingsScene extends UIScene {
  constructor() {
    super('Settings');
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
    const rowY = (i: number) => cy + FIRST_ROW + i * ROW_STEP;

    boardScreen(this, 'settings', () => this.scene.start('Menu'));

    ['language', 'music', 'sound', 'right_handed'].forEach((key, i) => {
      word(this, cx + TITLE.x, rowY(i), t(key), TITLE.size, i ? TITLE.maxWidth : 800, 0);
      if (i) rule(this, rowY(i - 1) + RULE_DY);
    });

    const name = getLanguages()[getLocale()] ?? getLocale();
    const lang = word(this, cx + LANGUAGE.right, rowY(0), name, LANGUAGE.size, LANGUAGE.maxWidth, 1);
    const arrow = chevron(this, cx + LANGUAGE.arrowX, rowY(0));
    const hitX = cx + BOARD.right - 40 - LANGUAGE.hitW / 2;
    button(this, hitX, rowY(0), LANGUAGE.hitW, 150, () => this.scene.start('Languages'), [lang, arrow]);

    toggle(this, cx + TOGGLE_X, rowY(1), () => prefs.music, (on) => setMusic(on));
    toggle(this, cx + TOGGLE_X, rowY(2), () => prefs.sounds, (on) => setSounds(on));
    toggle(this, cx + TOGGLE_X, rowY(3), () => prefs.rightHand, (on) => (prefs.rightHand = on));
  }
}
