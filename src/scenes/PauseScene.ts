import Phaser from 'phaser';
import { playClick, setMusic, setSounds } from '../audio';
import { prefs } from '../storage';
import { leaveLevel } from '../tries';
import { iconBox, linearAlpha } from '../ui';
import { wu, wy } from '../world';
import type { LevelData } from './LevelScene';

// PauseMenu.prefab: black overlay fading to 0.85 (linear) in 0.2s, then a row of five
// 1.05u icons, 1.5u apart, 2u above the centre. Music/sound icons are dimmed when off.
const ICON = wu(1.5 * 0.7);
const STEP = wu(1.5);
const ROW_Y = wy(2);
const OVERLAY_ALPHA = 0.62; // 0.85 in linear space over the grey level, matched to the screenshot
const DIM = linearAlpha(62 / 255);

type Action = 'menu' | 'music' | 'sound' | 'restart' | 'play';
const BUTTONS: { key: string; action: Action }[] = [
  { key: 'menu', action: 'menu' },
  { key: 'music', action: 'music' },
  { key: 'sound', action: 'sound' },
  { key: 'restart', action: 'restart' },
  { key: 'play', action: 'play' },
];

export class PauseScene extends Phaser.Scene {
  private level = 1;

  constructor() {
    super('Pause');
  }

  init(data: LevelData) {
    this.level = data.level;
  }

  create() {
    const cam = this.cameras.main;
    const { width, height } = cam;
    const cx = cam.centerX;
    const cy = cam.centerY;

    // Overlay also swallows taps meant for the paused level.
    // A stretched texture instead of a Rectangle shape: the shape's two triangles leave a faint
    // diagonal seam when semi-transparent.
    const overlay = this.add.image(cx, cy, '__WHITE').setDisplaySize(width, height).setTint(0x000000).setAlpha(0).setInteractive();
    const row = this.add.container(cx, cy + ROW_Y).setVisible(false);

    this.tweens.add({
      targets: overlay,
      alpha: OVERLAY_ALPHA,
      duration: 200,
      onComplete: () => row.setVisible(true),
    });

    BUTTONS.forEach((b, i) => {
      const x = (i - 2) * STEP;
      const icon = iconBox(this, x, 0, ICON, b.key);
      const zone = this.add.zone(x, 0, ICON, ICON).setInteractive({ useHandCursor: true });
      row.add([icon, zone]);

      const state = () => {
        if (b.action === 'music') return prefs.music ? 1 : DIM;
        if (b.action === 'sound') return prefs.sounds ? 1 : DIM;
        return 1;
      };
      icon.setAlpha(state());
      zone.on('pointerdown', () => icon.setAlpha(DIM));
      zone.on('pointerout', () => icon.setAlpha(state()));
      zone.on('pointerup', () => {
        playClick();
        this.onAction(b.action);
        if (icon.active) icon.setAlpha(state());
      });
    });

    const goOn = (e: KeyboardEvent) => {
      if (e.repeat) return;
      playClick();
      this.onAction('play');
    };
    for (const key of ['ENTER', 'ESC']) this.input.keyboard?.on(`keydown-${key}`, goOn);

    this.scale.on('resize', this.relayout, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.relayout, this));
  }

  private relayout() {
    this.scene.restart({ level: this.level });
  }

  private onAction(action: Action) {
    switch (action) {
      case 'play':
        this.scene.stop();
        this.scene.resume('Level');
        break;
      case 'restart':
        this.scene.stop();
        this.scene.stop('Level');
        this.scene.start('Level', { level: this.level });
        break;
      case 'menu':
        leaveLevel();
        this.scene.stop('Level');
        this.scene.start('Menu');
        break;
      case 'music':
        setMusic(!prefs.music);
        break;
      case 'sound':
        setSounds(!prefs.sounds);
        break;
    }
  }
}
