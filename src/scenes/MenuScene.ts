import { startMusic } from '../audio';
import { t } from '../i18n';
import { LINE_H, LINE_W } from '../textures';
import { button, label, UIScene } from '../ui';

// Values from Menu.unity (Canvas units, origin at the screen centre, y up in Unity -> down here).
const BUTTONS_X = -600; // "Buttons" column centre
const BUTTON_W = 800;
const BUTTON_YS = [-375, -125, 125, 375]; // 4 cells of 150px with 100px spacing
const LINE_OFFSETS = [-65, 66]; // line above / below the label
const LINE_SCALE = 1.3; // 652px slice * 1.3 = 848px wide

const ITEMS = [
  { key: 'play', action: 'continuePlay' },
  { key: 'levels', action: 'levels' },
  { key: 'settings', action: 'settings' },
  { key: 'purchases', action: 'purchases' },
] as const;

type Action = (typeof ITEMS)[number]['action'];

export class MenuScene extends UIScene {
  constructor() {
    super('Menu');
  }

  protected build() {
    startMusic(this);

    const cx = this.cameras.main.centerX;
    const cy = this.cameras.main.centerY;

    // Brain: pos (565, 0), 565x728, scale 1.3, rotated 26° counter-clockwise in Unity.
    this.add.image(cx + 565, cy, 'brain').setScale(1.3).setAngle(-26);

    ITEMS.forEach((item, i) => {
      const x = cx + BUTTONS_X;
      const y = cy + BUTTON_YS[i];
      for (const dy of LINE_OFFSETS) {
        this.add.image(x, y + dy, 'ui-line').setDisplaySize(LINE_W * LINE_SCALE, LINE_H * LINE_SCALE);
      }
      const text = label(this, x, y, t(item.key), 80);
      button(this, x, y, BUTTON_W, 150, () => this.onAction(item.action), [text]);
    });
  }

  private onAction(action: Action) {
    switch (action) {
      case 'continuePlay':
        // Unity continues from prefs.reachedLevel. There is no real progress yet (levels cannot be
        // completed), so Play always starts level 1 for now.
        // TODO: switch back to prefs.reachedLevel once levels can be finished.
        this.scene.start('Level', { level: 1 });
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
