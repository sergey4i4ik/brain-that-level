import Phaser from 'phaser';
import { loadMainFont } from '../fonts';
import { initI18n } from '../i18n';
import { initAudio } from '../audio';
import { findLevel } from '../levels';

/** Loads only what the splash needs (its font) and the small translations file, then shows it. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    this.load.json('translates', 'assets/data/translates.json');
    this.load.json('languages', 'assets/data/languages.json');
    void loadMainFont();
  }

  async create() {
    initI18n(this.cache.json.get('translates'), this.cache.json.get('languages'));

    initAudio(this.game);

    await loadMainFont();
    this.scene.launch('Warmup'); // loads the rest in the background
    if (import.meta.env.DEV) {
      // Words for side-by-side comparisons across the top (see dev/variants.ts), over everything.
      this.scene.launch('DevPicker');
      // ?level=61 or ?level=magnet skips the splash and the menu and opens that level.
      const level = findLevel(new URLSearchParams(location.search).get('level') ?? '');
      if (level) {
        this.scene.start('Level', { level });
        return;
      }
    }
    this.scene.start('Splash');
  }
}
