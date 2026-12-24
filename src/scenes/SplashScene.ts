import Phaser from 'phaser';
import { label } from '../ui';

/** "Preloading" group of the Unity Menu scene: title, hold 0.5s, fade out over 1.5s. */
export class SplashScene extends Phaser.Scene {
  constructor() {
    super('Splash');
  }

  create() {
    const cam = this.cameras.main;

    const title = label(this, cam.centerX, cam.centerY, 'Brain That Level', 150);

    this.tweens.add({
      targets: title,
      alpha: 0,
      delay: 500,
      duration: 1500,
      ease: 'Linear',
      onComplete: () => this.scene.start('Menu'),
    });

    // Tap to skip, like a typical splash.
    this.input.once('pointerdown', () => this.scene.start('Menu'));
  }
}
