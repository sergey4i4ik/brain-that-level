import { startMusic } from '../audio';
import { t } from '../i18n';
import { addMenuBoards } from '../objects/MenuBoards';
import { MenuLamp } from '../objects/MenuLamp';
import { TOTAL_LEVELS } from '../levels';
import { prefs } from '../storage';
import { button, frameBox, UIScene } from '../ui';
import { wu, wx, wy } from '../world';
import { openHelp } from './HelpScene';
import { needs } from './WarmupScene';

// Centres of the two halves, from the screen centre (Menu.unity: the buttons' column, the big brain).
const BOARDS_X = -600;
const LAMP_X = 565;
/** The question mark in the top right corner: the size and place of the levels' corner icons (ControlsScene). */
const HELP = { x: wx(7.1), y: wy(2.8), size: wu(0.63), hit: wu(1.1), alpha: 0.88 };

const ITEMS = [
  { key: 'play', action: 'continuePlay' },
  { key: 'levels', action: 'levels' },
  { key: 'settings', action: 'settings' },
  { key: 'support', action: 'support' },
] as const;

type Action = (typeof ITEMS)[number]['action'];

export class MenuScene extends UIScene {
  private lamp?: MenuLamp;

  constructor() {
    super('Menu');
  }

  preload() {
    needs(this, 'menu');
  }

  create() {
    super.create();
    this.input.keyboard?.on('keydown-H', (e: KeyboardEvent) => !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && openHelp(this));
  }

  protected build() {
    startMusic();

    const cx = this.cameras.main.centerX;
    const cy = this.cameras.main.centerY;

    this.lamp = new MenuLamp(this, cx + LAMP_X, cy);

    addMenuBoards(
      this,
      cx + BOARDS_X,
      cy,
      ITEMS.map(({ key, action }) => ({ text: t(key), onClick: () => this.onAction(action) })),
    );
    this.addHelp(cx + HELP.x, cy + HELP.y);
  }

  /** Opens the window with the keys. */
  private addHelp(x: number, y: number) {
    const s = HELP.size;
    const icon = this.add.container(x, y, [frameBox(this, 0, 0, s, s, (s * 5) / 70), this.add.image(0, 0, 'help').setDisplaySize(s, s)]).setAlpha(HELP.alpha);
    button(this, x, y, HELP.hit, HELP.hit, () => openHelp(this), [icon], { sound: false });
  }

  update(_time: number, delta: number) {
    this.lamp?.update(delta);
  }

  private onAction(action: Action) {
    switch (action) {
      case 'continuePlay':
        this.scene.start('Level', { level: Math.min(prefs.reachedLevel, TOTAL_LEVELS) });
        break;
      case 'levels':
        this.scene.start('Levels');
        break;
      case 'settings':
        this.scene.start('Settings');
        break;
      case 'support':
        this.scene.start('Support');
        break;
    }
  }
}
