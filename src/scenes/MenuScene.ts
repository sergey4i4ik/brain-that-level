import { startMusic } from '../audio';
import { t } from '../i18n';
import { addMenuBoards } from '../objects/MenuBoards';
import { MenuLamp } from '../objects/MenuLamp';
import { TOTAL_LEVELS } from '../levels';
import { prefs } from '../storage';
import { UIScene } from '../ui';
import { needs } from './WarmupScene';

// Centres of the two halves, from the screen centre (Menu.unity: the buttons' column, the big brain).
const BOARDS_X = -600;
const LAMP_X = 565;

const ITEMS = [
  { key: 'play', action: 'continuePlay' },
  { key: 'levels', action: 'levels' },
  { key: 'settings', action: 'settings' },
  { key: 'purchases', action: 'purchases' },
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
      case 'purchases':
        this.scene.start('Purchases');
        break;
    }
  }
}
