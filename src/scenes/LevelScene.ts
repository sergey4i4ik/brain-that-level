import Phaser from 'phaser';
import { playClick } from '../audio';
import { t } from '../i18n';
import { frameBox, label, linearAlpha } from '../ui';
import { wu, wx, wy } from '../world';

export interface LevelData {
  level: number;
}

// Controls.prefab > PauseIcon: at (-7.1, 2.8) units, icon 0.7u * 0.9, hit square 1.3u.
const PAUSE_POS = { x: -7.1, y: 2.8 };
const PRESSED_ALPHA = linearAlpha(62 / 255); // SpriteButtonScript pressedColor

/** One level. For now a placeholder screen with the shared pause button. */
export class LevelScene extends Phaser.Scene {
  private level = 1;

  constructor() {
    super('Level');
  }

  init(data: LevelData) {
    this.level = data.level ?? 1;
  }

  create() {
    this.build();
    this.scale.on('resize', this.rebuild, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.rebuild, this));
  }

  private rebuild() {
    this.children.removeAll(true);
    this.build();
  }

  private build() {
    const cam = this.cameras.main;
    const cx = cam.centerX;
    const cy = cam.centerY;

    // Placeholder level content.
    cam.setBackgroundColor('#ffffff');
    label(this, cx, cy, `${t('level')} ${this.level}`, 120, { color: '#000000' });

    this.addPauseButton(cx + wx(PAUSE_POS.x), cy + wy(PAUSE_POS.y));
  }

  private addPauseButton(x: number, y: number) {
    const s = wu(0.7 * 0.9);
    // pause.png: 5px border on 70px. Black for now: the placeholder background is white,
    // the real levels have dark corners there.
    const glyph = this.add.image(0, 0, 'pause').setDisplaySize(s, s).setTint(0x000000);
    const icon = this.add.container(x, y, [frameBox(this, 0, 0, s, s, (s * 5) / 70, 0x000000), glyph]);
    const size = wu(1.3);
    const zone = this.add.zone(x, y, size, size).setInteractive({ useHandCursor: true });
    zone.on('pointerdown', () => icon.setAlpha(PRESSED_ALPHA));
    zone.on('pointerout', () => icon.setAlpha(1));
    zone.on('pointerup', () => {
      icon.setAlpha(1);
      playClick();
      this.pauseGame();
    });
  }

  private pauseGame() {
    this.scene.launch('Pause', { level: this.level });
    this.scene.pause();
  }
}
