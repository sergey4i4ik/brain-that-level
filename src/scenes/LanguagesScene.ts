import { loadAllFonts } from '../fonts';
import { getLanguages, getLocale, setLocale } from '../i18n';
import { BOARD, boardScreen, plate, word } from '../objects/HangingBoard';
import { UIScene, button } from '../ui';
import { needs, waitFor } from './WarmupScene';

const COLS = 4;
const CELL = { w: 362, h: 100, stepX: 400, stepY: 132 };
const FIRST = { x: BOARD.left + 227, y: BOARD.top + 81 };
const TEXT = { size: 52, maxWidth: 316 };

export class LanguagesScene extends UIScene {
  constructor() {
    super('Languages');
  }

  init() {
    this.chosen = undefined;
  }

  preload() {
    needs(this, 'screens');
    // Every language is written in its own letters. Loaded only here (~120 KB): most players never
    // come, and the language they pick then switches at once.
    waitFor(this, 'fonts', loadAllFonts());
  }

  /** The language in use (after "Back"). */
  protected firstChoice() {
    return 1 + Math.max(0, Object.keys(getLanguages()).indexOf(getLocale()));
  }

  protected build() {
    const cx = this.cameras.main.centerX;
    const cy = this.cameras.main.centerY;

    // Back returns to Settings, as in the Unity scene.
    boardScreen(this, 'languages', () => this.scene.start('Settings'));

    Object.entries(getLanguages()).forEach(([code, name], i) => {
      const x = cx + FIRST.x + (i % COLS) * CELL.stepX;
      const y = cy + FIRST.y + Math.floor(i / COLS) * CELL.stepY;
      const selected = code === getLocale();
      const frame = plate(this, x, y, CELL.w, CELL.h, selected ? 'glow' : 'plain', i);
      const text = word(this, x, y, name, TEXT.size, TEXT.maxWidth, 0.5, code);
      if (selected) text.setAlpha(1);

      button(this, x, y, CELL.w, CELL.h, () => {
        setLocale(code);
        this.rebuild(); // re-translate the title and "Back" and move the glow right away
      }, [frame, text]);
    });
  }
}
