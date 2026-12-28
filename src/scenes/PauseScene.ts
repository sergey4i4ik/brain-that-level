import Phaser from 'phaser';
import { playClick, setMusic, setSounds } from '../audio';
import { byGamepad, PAD_EVENT, type PadPress } from '../gamepad';
import { prefs } from '../storage';
import { leaveLevel } from '../tries';
import { drawMark, iconBox, linearAlpha } from '../ui';
import { wu, wy } from '../world';
import { openHelp } from './HelpScene';
import type { LevelData } from './LevelScene';

// PauseMenu.prefab: black overlay fading to 0.85 (linear) in 0.2s, then a row of
// 1.05u icons, 1.5u apart, 2u above the centre. Music/sound icons are dimmed when off.
const ICON = wu(1.5 * 0.7);
const STEP = wu(1.5);
const ROW_Y = wy(2);
const OVERLAY_ALPHA = 0.62; // 0.85 in linear space over the grey level, matched to the screenshot
const DIM = linearAlpha(62 / 255);

type Action = 'menu' | 'help' | 'music' | 'sound' | 'restart' | 'play';
/** keys: the same on the keyboard (names of Phaser's KeyCodes). */
const BUTTONS: { key: string; action: Action; keys: string[] }[] = [
  { key: 'menu', action: 'menu', keys: ['BACKSPACE'] },
  { key: 'help', action: 'help', keys: ['H'] }, // new in the port
  { key: 'music', action: 'music', keys: ['M'] },
  { key: 'sound', action: 'sound', keys: ['S'] },
  { key: 'restart', action: 'restart', keys: ['R'] },
  { key: 'play', action: 'play', keys: ['ENTER', 'P', 'ESC'] },
];

export class PauseScene extends Phaser.Scene {
  private level = 1;
  /** With a gamepad an icon is chosen, then pressed: which one, and what each does. */
  private chosen = 0;
  private acts: (() => void)[] = [];
  private row?: Phaser.GameObjects.Container;
  private mark?: Phaser.GameObjects.Graphics;

  constructor() {
    super('Pause');
  }

  init(data: LevelData) {
    this.level = data.level;
  }

  create() {
    this.chosen = BUTTONS.findIndex((b) => b.action === 'play');
    this.build(true);
    this.scale.on('resize', this.relayout, this);
    this.game.events.on(PAD_EVENT, this.onPad, this);
    this.input.on('pointerdown', this.hideMark, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.relayout, this);
      this.game.events.off(PAD_EVENT, this.onPad, this);
    });
  }

  /** fade: comes up over the level; otherwise it is there at once. */
  private build(fade: boolean) {
    const cam = this.cameras.main;
    const { width, height } = cam;
    const cx = cam.centerX;
    const cy = cam.centerY;

    // Overlay also swallows taps meant for the paused level.
    // A stretched texture instead of a Rectangle shape: the shape's two triangles leave a faint
    // diagonal seam when semi-transparent.
    const overlay = this.add.image(cx, cy, '__WHITE').setDisplaySize(width, height).setTint(0x000000).setAlpha(fade ? 0 : OVERLAY_ALPHA).setInteractive();
    const row = (this.row = this.add.container(cx, cy + ROW_Y).setVisible(!fade));
    this.acts = [];
    this.mark = undefined;

    if (fade) this.tweens.add({ targets: overlay, alpha: OVERLAY_ALPHA, duration: 200, onComplete: () => row.setVisible(true) });

    BUTTONS.forEach((b, i) => {
      const x = (i - (BUTTONS.length - 1) / 2) * STEP;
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
      const act = () => {
        if (b.action !== 'help') playClick(); // openHelp has its own
        this.onAction(b.action);
        if (icon.active) icon.setAlpha(state());
      };
      zone.on('pointerup', act);
      this.acts.push(act);
      // Not with Ctrl and the like: those are the browser's own shortcuts.
      const onKey = (e: KeyboardEvent) => !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && act();
      for (const key of b.keys) this.input.keyboard?.on(`keydown-${key}`, onKey);
    });
    if (byGamepad()) this.showMark();
  }

  // ---- Gamepad (gamepad.ts)

  private onPad(press: PadPress) {
    const act = (action: Action) => this.acts[BUTTONS.findIndex((b) => b.action === action)]();
    if (press === 'start' || press === 'back') act('play');
    else if (press === 'select') act('help');
    // The first press only shows where he is.
    else if (!this.mark) this.showMark();
    else if (press === 'press') this.acts[this.chosen]();
    else {
      this.chosen = Phaser.Math.Clamp(this.chosen + (press === 'left' ? -1 : 1), 0, BUTTONS.length - 1);
      this.showMark();
    }
  }

  private showMark() {
    this.hideMark();
    this.mark = drawMark(this, (this.chosen - (BUTTONS.length - 1) / 2) * STEP, 0, ICON, ICON);
    this.row?.add(this.mark);
  }

  private hideMark() {
    this.mark?.destroy();
    this.mark = undefined;
  }

  /** Drawn again in place: a restart would wake it under the window with the keys. */
  private relayout() {
    this.tweens.killAll();
    this.children.removeAll(true);
    this.input.keyboard?.removeAllListeners();
    this.build(false);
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
      case 'help':
        openHelp(this);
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
