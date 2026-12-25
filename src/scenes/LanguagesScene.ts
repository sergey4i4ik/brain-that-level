import { getLanguages, getLocale, setLocale } from '../i18n';
import { BOARD, boardScreen, plate, word } from '../objects/HangingBoard';
import { UIScene, button } from '../ui';

const COLS = 4;
const CELL = { w: 362, h: 124, stepX: 400, stepY: 164 };
const FIRST = { x: BOARD.left + 227, y: BOARD.top + 99 };
const TEXT = { size: 60, maxWidth: 316 };

export class LanguagesScene extends UIScene {
  constructor() {
    super('Languages');
  }

  create() {
    super.create();
    // This screen needs every font; opened early, it is drawn again once they are all here.
    if (document.fonts.status === 'loading') {
      document.fonts.ready.then(() => {
        if (this.scene.isActive()) this.rebuild();
      });
    }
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
