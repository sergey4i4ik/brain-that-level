import Phaser from 'phaser';
import { loadFonts } from '../fonts';
import { getLocale, initI18n } from '../i18n';
import { initAudio } from '../audio';
import { preloadHangingBoard } from '../objects/HangingBoard';
import { preloadMenuBoards } from '../objects/MenuBoards';
import { preloadMenuLamp } from '../objects/MenuLamp';

/** Loads fonts, translations and the assets the menu needs, then shows the splash. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    this.load.setPath('assets/');
    this.load.json('translates', 'data/translates.json');
    this.load.json('languages', 'data/languages.json');
    // Curved icon glyphs as SVG, rasterised at 2x their on-screen size. Borders and the
    // simple glyphs (menu, pause, play) are drawn in code, see ui.ts.
    for (const key of ['music', 'sound', 'restart']) {
      this.load.svg(key, `icons/${key}.svg`, { width: 320, height: 320 });
    }
    this.load.setPath('');
    preloadHangingBoard(this.load);
    preloadMenuBoards(this.load);
    preloadMenuLamp(this.load);
  }

  async create() {
    initI18n(this.cache.json.get('translates'), this.cache.json.get('languages'));

    initAudio(this.game);

    await loadFonts(getLocale());
    if (import.meta.env.DEV) {
      // Words for side-by-side comparisons across the top (see dev/variants.ts), over everything.
      this.scene.launch('DevPicker');
      // ?level=61 skips the splash and the menu and opens that level.
      const level = Number(new URLSearchParams(location.search).get('level'));
      if (level) {
        this.scene.start('Level', { level });
        return;
      }
    }
    this.scene.start('Splash');
  }
}
