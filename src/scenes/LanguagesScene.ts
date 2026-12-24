import { getLanguages, setLocale } from '../i18n';
import { FRAME_BORDER, UIScene, button, frameBox, label, screenFrame } from '../ui';

// "Languages > Cont" in Menu.unity: 460x130 cells, spacing 50 x 70, 4 per row, centred.
const CELL_W = 460;
const CELL_H = 130;
const GAP_X = 50;
const GAP_Y = 70;
const COLS = 4;

export class LanguagesScene extends UIScene {
  constructor() {
    super('Languages');
  }

  protected build() {
    const cx = this.cameras.main.centerX;
    const cy = this.cameras.main.centerY;

    // Back returns to Settings, as in the Unity scene.
    screenFrame(this, 'languages', () => this.scene.start('Settings'));

    const entries = Object.entries(getLanguages());
    const rows = Math.ceil(entries.length / COLS);
    const gridW = COLS * CELL_W + (COLS - 1) * GAP_X;
    const gridH = rows * CELL_H + (rows - 1) * GAP_Y;

    entries.forEach(([code, name], i) => {
      const col = i % COLS;
      const row = Math.floor(i / COLS);
      const x = cx - gridW / 2 + CELL_W / 2 + col * (CELL_W + GAP_X);
      const y = cy - gridH / 2 + CELL_H / 2 + row * (CELL_H + GAP_Y);

      const frame = frameBox(this, x, y, CELL_W, CELL_H, FRAME_BORDER);
      const text = label(this, x, y, name, 70);
      // Keep long names inside the frame.
      if (text.width > CELL_W - 20) text.setScale((CELL_W - 20) / text.width);

      button(this, x, y, CELL_W, CELL_H, () => {
        setLocale(code);
        this.rebuild(); // re-translate the title and "Back" right away
      }, [frame, text]);
    });
  }
}
