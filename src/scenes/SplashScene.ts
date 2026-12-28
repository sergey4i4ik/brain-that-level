import Phaser from 'phaser';
import { FONT_MAIN } from '../config';
import { drawPose, FEET, FRAME, PAD as BOY_PAD, STANDING } from '../objects/boyRig';
import { linearAlpha, onAnyConfirm } from '../ui';
import type { WarmupScene } from './WarmupScene';

// Logo layout, in canvas units from the screen centre (y down; text by its baseline).
// nudge: slanted letters lean right of their advance box; this centres what is seen.
const BIG = { size: 360, spacing: 8, nudge: -29 };
const SMALL = { size: 125, spacing: 12, nudge: -13, alpha: 0.35 };
const BRAIN_Y = -49;
const THAT_Y = 93;
const LEVEL_Y = 409;
// Fading lines on both sides of "that".
const LINE = { y: 54, inner: 195, length: 380, thickness: 5 };
// The game's boy (boyRig.ts), in white: canvas px per frame unit, texture px per frame unit, the
// room he takes in the word and his shift in it (midway between the slanted letters).
const BOY = { texture: 'logo-boy', scale: 4.3, res: 6, slot: 218, shift: 19 };
// The red button he lands on: size when pressed, and how much higher it stands before that.
const BUTTON = { w: 196, h: 17, radius: 16, travel: 20, color: 0xe01c0c };
// The boy falls in, the button goes down under him, the logo holds and fades (ms).
const TIME = { wait: 300, fall: 420, press: 90, hold: 900, fade: 1500 };
/** Room around the text so that slanted letters are not cut off at the texture's edge. */
const PAD = 60;

/**
 * "Preloading" group of the Unity Menu scene (title, hold, fade out over 1.5s) with a redesigned
 * logo: the boy drops onto a button in place of the "i".
 */
export class SplashScene extends Phaser.Scene {
  constructor() {
    super('Splash');
  }

  create() {
    const { boy, button, all } = this.createLogo();
    const feetY = boy.y;
    const { scaleX, scaleY } = boy;

    boy.y = 0; // feet at the top edge: just out of sight
    button.scaleY = (BUTTON.h + BUTTON.travel) / BUTTON.h;
    this.tweens.chain({
      tweens: [
        { targets: boy, y: feetY - BUTTON.travel, delay: TIME.wait, duration: TIME.fall, ease: 'Quad.easeIn' },
        {
          targets: boy,
          y: feetY,
          scaleX: scaleX * 1.08,
          scaleY: scaleY * 0.88,
          duration: TIME.press,
          ease: 'Quad.easeOut',
          onStart: () => this.tweens.add({ targets: button, scaleY: 1, duration: TIME.press, ease: 'Quad.easeOut' }),
        },
        {
          targets: boy,
          scaleX,
          scaleY,
          duration: 220,
          ease: 'Back.easeOut',
          // Loading starts once he has landed: nothing moves then, so a hitch cannot be seen.
          onComplete: () => (this.scene.get('Warmup') as WarmupScene).begin('menu'),
        },
        { targets: all, alpha: 0, delay: TIME.hold, duration: TIME.fade, ease: 'Linear' },
      ],
      onComplete: () => this.scene.start('Menu'),
    });

    // Tap to skip, like a typical splash.
    this.input.once('pointerdown', () => this.scene.start('Menu'));
    onAnyConfirm(this, () => this.scene.start('Menu'));
  }

  /** "Brain / that / Level" with the boy standing in for the "i". */
  private createLogo() {
    const { centerX: cx, centerY: cy } = this.cameras.main;

    const bra = this.word('Bra', BIG);
    const n = this.word('n', BIG);
    const left = cx + BIG.nudge - (bra.width + BOY.slot + n.width) / 2;
    bra.place(left, cy + BRAIN_Y);
    n.place(left + bra.width + BOY.slot, cy + BRAIN_Y);
    const boyX = left + bra.width + BOY.slot / 2 + BOY.shift;
    // Placed by its bottom edge, so scaleY raises and lowers the top.
    const button = this.add.graphics({ x: boyX, y: cy + BRAIN_Y + BUTTON.h }).fillStyle(BUTTON.color);
    button.fillRoundedRect(-BUTTON.w / 2, -BUTTON.h, BUTTON.w, BUTTON.h, { tl: BUTTON.radius, tr: BUTTON.radius, bl: 0, br: 0 });
    const boy = this.add
      .image(boyX, cy + BRAIN_Y, this.boyTexture())
      .setOrigin((BOY_PAD + STANDING.bx) / (FRAME.w + BOY_PAD * 2), (BOY_PAD + FEET) / (FRAME.h + BOY_PAD * 2))
      .setScale(BOY.scale / BOY.res);

    const that = this.word('that', SMALL);
    that.place(cx + SMALL.nudge - that.width / 2, cy + THAT_Y);
    that.text.setTint(Phaser.Display.Color.GetColor(...grey(linearAlpha(SMALL.alpha))));

    const level = this.word('Level', BIG);
    level.place(cx + BIG.nudge - level.width / 2, cy + LEVEL_Y);

    const lines = this.add.graphics();
    const y = cy + LINE.y - LINE.thickness / 2;
    lines.fillGradientStyle(0xffffff, 0xffffff, 0xffffff, 0xffffff, 0, 1, 0, 1);
    lines.fillRect(cx - LINE.inner - LINE.length, y, LINE.length, LINE.thickness);
    lines.fillGradientStyle(0xffffff, 0xffffff, 0xffffff, 0xffffff, 1, 0, 1, 0);
    lines.fillRect(cx + LINE.inner, y, LINE.length, LINE.thickness);

    return { boy, button, all: [bra.text, button, boy, n.text, that.text, level.text, lines] };
  }

  private boyTexture() {
    if (!this.textures.exists(BOY.texture)) {
      const tex = this.textures.createCanvas(BOY.texture, (FRAME.w + BOY_PAD * 2) * BOY.res, (FRAME.h + BOY_PAD * 2) * BOY.res)!;
      const ctx = tex.getContext();
      ctx.setTransform(BOY.res, 0, 0, BOY.res, BOY_PAD * BOY.res, BOY_PAD * BOY.res);
      drawPose(ctx, STANDING, '#fff');
      tex.refresh();
    }
    return BOY.texture;
  }

  /** A word placed by its left edge and baseline. */
  private word(str: string, { size, spacing }: { size: number; spacing: number }) {
    const text = this.add
      .text(0, 0, str, {
        fontFamily: FONT_MAIN,
        fontSize: `${size}px`,
        fontStyle: 'italic',
        letterSpacing: spacing,
        color: '#ffffff',
        padding: { x: PAD, y: 8 },
      })
      .setOrigin(0, 0);
    const ascent = text.getTextMetrics().ascent;
    return {
      text,
      width: text.width - PAD * 2,
      place: (x: number, baseline: number) => text.setPosition(x - PAD, baseline - ascent - 8),
    };
  }
}

/** Grey of a given brightness (0..1): white at that alpha over black, but it can still fade out. */
function grey(k: number): [number, number, number] {
  const v = Math.round(k * 255);
  return [v, v, v];
}
