import Phaser from 'phaser';
import { loadFonts } from '../fonts';
import { initI18n } from '../i18n';
import { initAudio } from '../audio';
import { createUiTextures } from '../textures';

/** Dev builds open this level on start (see the end of create()). */
const DEV_START_LEVEL = 24;

/** Loads fonts, translations and the assets the menu needs, then shows the splash. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    this.load.setPath('assets/');
    this.load.json('translates', 'data/translates.json');
    this.load.json('languages', 'data/languages.json');
    this.load.image('brain', 'images/brain.png');
    this.load.image('bg-bubbles', 'images/bg-bubbles.png');
    // Curved icon glyphs as SVG, rasterised at 2x their on-screen size. Borders and the
    // simple glyphs (menu, pause, play) are drawn in code, see ui.ts.
    for (const key of ['music', 'sound', 'restart']) {
      this.load.svg(key, `icons/${key}.svg`, { width: 320, height: 320 });
    }
  }

  async create() {
    initI18n(this.cache.json.get('translates'), this.cache.json.get('languages'));

    initAudio(this.game);

    // Sprite slices from the Unity .meta files (Unity rects are bottom-up, so y is flipped).
    this.textures.get('bg-bubbles').add('bg-bubbles_0', 0, 107, 1500 - 45 - 1439, 1287, 1439);
    createUiTextures(this);

    await loadFonts();
    if (!import.meta.env.DEV) {
      this.scene.start('Splash');
      return;
    }
    // Dev: skip the splash and menu and open a level straight away (DEV_START_LEVEL, or
    // ?level=61). ?scene=Splash / ?scene=Menu opens that scene instead. The pause menu leads
    // back to the main menu and the level list.
    const params = new URLSearchParams(location.search);
    // Words for side-by-side comparisons across the top (see dev/variants.ts), over everything.
    this.scene.launch('DevPicker');
    const scene = params.get('scene');
    if (scene) this.scene.start(scene);
    else this.scene.start('Level', { level: Number(params.get('level')) || DEV_START_LEVEL });
  }
}
