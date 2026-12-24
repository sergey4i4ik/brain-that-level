import Phaser from 'phaser';
import { loadFonts } from '../fonts';
import { initI18n } from '../i18n';
import { initAudio } from '../audio';
import { createUiTextures } from '../textures';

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
    this.load.audio('click', 'sounds/click.mp3');
    this.load.audio('button', 'sounds/button.mp3');
    this.load.image('bg-bubbles', 'images/bg-bubbles.png');
    // Icon glyphs as SVG, rasterised at 2x their on-screen size (borders are drawn in code).
    for (const key of ['pause', 'pause_play', 'menu', 'music', 'sound', 'restart']) {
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
    // Dev shortcut: ?scene=Menu opens a scene directly.
    const dev = import.meta.env.DEV ? new URLSearchParams(location.search).get('scene') : null;
    this.scene.start(dev ?? 'Splash');
  }
}
