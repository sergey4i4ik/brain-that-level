import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create() {
    const { width, height } = this.scale;

    const title = this.add
      .text(width / 2, height / 2, 'Hello World 2', {
        fontFamily: 'sans-serif',
        fontSize: '56px',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    const hint = this.add
      .text(width / 2, height / 2 + 90, 'Phaser + Capacitor работают', {
        fontFamily: 'sans-serif',
        fontSize: '28px',
        color: '#9aa0ff',
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: title,
      scale: 1.08,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.input.on('pointerdown', () => {
      hint.setText('Тап получен!');
      this.cameras.main.flash(200, 120, 120, 255);
    });
  }
}
