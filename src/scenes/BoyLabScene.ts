import Phaser from 'phaser';
import { animKey, BOY_TEXTURE, type ClipName, createBoyAnimations, TEX_SCALE } from '../objects/boyRig';
import { KEY_SIZE, KEY_TINT, preloadKey, WRONG_KEY_TINT } from '../objects/Key';
import { preloadShuriken } from '../objects/Shuriken';
import { preloadSpike } from '../objects/Spike';
import { wu } from '../world';

/**
 * Dev only (?scene=BoyLab): every boy animation, large (clips that stop on their last frame
 * replay every 1.5 s), and below them the objects: spike, spinning shuriken, key and wrong key.
 */

const CLIPS: ClipName[] = ['idle', 'walk', 'jump', 'down', 'walkJump', 'walkDown'];
const LOOPING: ClipName[] = ['idle', 'walk'];
// Times the original frame size (65 x 90 units).
const SCALE = 4.5;

export class BoyLabScene extends Phaser.Scene {
  constructor() {
    super('BoyLab');
  }

  preload() {
    preloadSpike(this.load);
    preloadShuriken(this.load);
    preloadKey(this.load);
  }

  create() {
    createBoyAnimations(this);
    this.cameras.main.setBackgroundColor('#c3c3c3');
    const { width, height } = this.scale;
    const step = width / CLIPS.length;

    CLIPS.forEach((clip, i) => {
      const x = step * (i + 0.5);
      this.add.text(x, 60, clip, { fontFamily: 'sans-serif', fontSize: '40px', color: '#000' }).setOrigin(0.5, 0);
      const boy = this.add.sprite(x, height * 0.36, BOY_TEXTURE).setScale(SCALE / TEX_SCALE);
      const play = () => boy.play(animKey(clip));
      play();
      if (!LOOPING.includes(clip)) this.time.addEvent({ delay: 1500, loop: true, callback: play });
    });

    // Objects at 2x their in-game size (spike as in PeakV: 0.8, pointing up; shuriken 0.5).
    const y = height * 0.8;
    this.add.image(width * 0.25, y, 'spike').setDisplaySize(wu(1.04 * 0.8 * 2), wu(0.77 * 0.8 * 2)).setAngle(-90);
    const shuriken = this.add.image(width * 0.47, y, 'shuriken').setDisplaySize(wu(3.08 * 0.5 * 2), wu(2.71 * 0.5 * 2));
    this.tweens.add({ targets: shuriken, angle: 360, duration: 1500, repeat: -1 });
    for (const [x, tint] of [[0.68, KEY_TINT], [0.8, WRONG_KEY_TINT]]) {
      this.add.image(width * x, y, 'key').setDisplaySize(wu(KEY_SIZE.w * 2), wu(KEY_SIZE.h * 2)).setTint(tint);
    }
  }
}
