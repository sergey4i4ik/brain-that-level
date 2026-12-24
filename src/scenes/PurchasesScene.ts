import { t } from '../i18n';
import { prefs, TOTAL_LEVELS } from '../storage';
import { FRAME_BORDER, UIScene, button, frameBox, label, screenFrame } from '../ui';

// "Purchases > Cont" in Menu.unity: three 1980x130 rows, 100px apart, centred.
const ROW_YS = [-230, 0, 230];
const TITLE_X = -990;
const BUTTON_X = 800;

type PurchaseType = 'ads' | 'levels' | 'ads_levels';

const ITEMS: { key: string; price: string; type: PurchaseType }[] = [
  { key: 'remove_ads', price: '3$', type: 'ads' },
  { key: 'unlock_levels', price: '5$', type: 'levels' },
  { key: 'no_ads_all_levels', price: '7$', type: 'ads_levels' },
];

export class PurchasesScene extends UIScene {
  constructor() {
    super('Purchases');
  }

  protected build() {
    const cx = this.cameras.main.centerX;
    const cy = this.cameras.main.centerY;

    screenFrame(this, 'purchases', () => this.scene.start('Menu'));

    ITEMS.forEach((item, i) => {
      const y = cy + ROW_YS[i];
      label(this, cx + TITLE_X, y, t(item.key), 70, { originX: 0 });
      const frame = frameBox(this, cx + BUTTON_X, y, 350, 130, FRAME_BORDER);
      const price = label(this, cx + BUTTON_X, y, item.price, 70);
      button(this, cx + BUTTON_X, y, 350, 130, () => this.purchase(item.type), [frame, price]);
    });
  }

  /**
   * PurchaseItem() from MenuScript.cs. There is no store integration yet (Unity also
   * granted these directly), so the effect is applied only in dev builds for testing.
   * TODO: call Google Play Billing and grant only after a successful purchase.
   */
  private purchase(type: PurchaseType) {
    if (!import.meta.env.DEV) return;
    if (type === 'ads' || type === 'ads_levels') prefs.showAds = false;
    if (type === 'levels' || type === 'ads_levels') prefs.reachedLevel = TOTAL_LEVELS;
    console.log('Dev purchase applied:', type);
  }
}
