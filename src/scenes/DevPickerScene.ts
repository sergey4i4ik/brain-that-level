import Phaser from 'phaser';
import { devChoices, onDevChoices, pickDevChoice } from '../dev/variants';
import { label } from '../ui';

const SIZE = 44;
/** First row's height, as a share of the screen height; further rows go below it. */
const TOP = 0.4;
const ROW = 70;
const DIM = 0.4;

/**
 * Dev only: the words of every registered devChoice in rows across the screen, over every other
 * scene. Tapping one picks it at once (no reload) and previews it.
 */
export class DevPickerScene extends Phaser.Scene {
  private items: Phaser.GameObjects.Text[] = [];

  constructor() {
    super('DevPicker');
  }

  create() {
    const off = onDevChoices(() => this.layout());
    this.scale.on('resize', this.layout, this);
    this.events.once('shutdown', () => {
      off();
      this.scale.off('resize', this.layout, this);
    });
    this.layout();
  }

  update() {
    // Stay over scenes started after this one (the level, its controls, the pause menu).
    const scenes = this.scene.manager.getScenes(false);
    if (scenes[scenes.length - 1] !== this) this.scene.bringToTop();
  }

  private layout() {
    for (const t of this.items) t.destroy();
    this.items = [];
    const { width, height } = this.scale;
    devChoices().forEach((choice, row) => {
      const y = height * TOP + row * ROW;
      const n = choice.options.length;
      choice.options.forEach((option, i) => {
        const t = label(this, (width * (i + 1)) / (n + 1), y, option, SIZE, { bold: false })
          .setStroke('#000000', 8)
          .setAlpha(option === choice.value ? 1 : DIM)
          .setInteractive({ useHandCursor: true });
        t.on('pointerdown', () => pickDevChoice(choice, option));
        this.items.push(t);
      });
    });
  }
}
