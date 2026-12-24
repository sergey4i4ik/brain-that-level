import Phaser from 'phaser';
import { setMusic, setSounds } from '../audio';
import { getLanguages, getLocale, t } from '../i18n';
import { prefs } from '../storage';
import { FRAME_BORDER, UIScene, button, frameBox, label, screenFrame } from '../ui';

// "Settings > Cont" in Menu.unity: four 1980x130 rows, 60px apart, centred.
const ROW_YS = [-285, -95, 95, 285];
const TITLE_X = -990; // left edge of the 1500px title at x -240
const BUTTON_X = 760;
const TOGGLER_X = 780;

// Toggler.cs: capsule 200x100, dot Ø80 moved ±50, colours from the inspector, 0.15s tween.
const ON_COLOR = 0x003464;
const OFF_COLOR = 0x4f4f4f;
const DOT_OFFSET = 50;
const ANIM_MS = 150;

export class SettingsScene extends UIScene {
  constructor() {
    super('Settings');
  }

  protected build() {
    const cx = this.cameras.main.centerX;
    const cy = this.cameras.main.centerY;

    screenFrame(this, 'settings', () => this.scene.start('Menu'));

    // Row 1: language button with frame.
    const y0 = cy + ROW_YS[0];
    label(this, cx + TITLE_X, y0, t('language'), 70, { originX: 0 });
    const frame = frameBox(this, cx + BUTTON_X, y0, 460, 130, FRAME_BORDER);
    const lang = label(this, cx + BUTTON_X, y0, getLanguages()[getLocale()] ?? getLocale(), 70);
    button(this, cx + BUTTON_X, y0, 460, 130, () => this.scene.start('Languages'), [frame, lang]);

    // Rows 2-4: togglers.
    this.toggleRow(cx, cy + ROW_YS[1], 'music', () => prefs.music, (on) => setMusic(on, this));
    this.toggleRow(cx, cy + ROW_YS[2], 'sound', () => prefs.sounds, (on) => setSounds(on));
    this.toggleRow(cx, cy + ROW_YS[3], 'right_handed', () => prefs.rightHand, (on) => (prefs.rightHand = on));
  }

  private toggleRow(cx: number, y: number, key: string, get: () => boolean, set: (on: boolean) => void) {
    label(this, cx + TITLE_X, y, t(key), 70, { originX: 0 });

    const x = cx + TOGGLER_X;
    const bg = this.add.graphics({ x, y });
    const dot = this.add.circle(x, y, 40, 0xffffff);
    const colour = { v: 0 };

    const draw = (c: number) => {
      bg.clear().fillStyle(c, 1).fillRoundedRect(-100, -50, 200, 100, 50);
    };
    const render = (on: boolean, anim: boolean) => {
      const targetX = x + (on ? DOT_OFFSET : -DOT_OFFSET);
      const from = Phaser.Display.Color.ValueToColor(on ? OFF_COLOR : ON_COLOR);
      const to = Phaser.Display.Color.ValueToColor(on ? ON_COLOR : OFF_COLOR);
      if (!anim) {
        dot.x = targetX;
        draw(to.color);
        return;
      }
      this.tweens.add({ targets: dot, x: targetX, duration: ANIM_MS });
      colour.v = 0;
      this.tweens.add({
        targets: colour,
        v: 100,
        duration: ANIM_MS,
        onUpdate: () => {
          const c = Phaser.Display.Color.Interpolate.ColorWithColor(from, to, 100, colour.v);
          draw(Phaser.Display.Color.GetColor(c.r, c.g, c.b));
        },
      });
    };

    render(get(), false);
    // Click sound plays before the change, like ClickSound() in MenuScript.
    button(this, x, y, 200, 100, () => {
      const on = !get();
      set(on);
      render(on, true);
    });
  }
}
