import { t } from '../i18n';
import { BOARD, boardScreen, plate, rule, word } from '../objects/HangingBoard';
import { TOTAL_LEVELS } from '../levels';
import { prefs } from '../storage';
import { UIScene, button } from '../ui';
import { needs } from './WarmupScene';

const FIRST_ROW = BOARD.top + 120;
const ROW_STEP = 225;
const RULE_DY = 111;
const TITLE = { x: BOARD.left + 90, size: 68, maxWidth: 1130 };
const PRICE = { x: BOARD.right - 215, w: 250, h: 122, size: 72 };

type PurchaseType = 'ads' | 'levels' | 'ads_levels';

const ITEMS: { key: string; price: string; type: PurchaseType; best?: boolean }[] = [
  { key: 'remove_ads', price: '3$', type: 'ads' },
  { key: 'unlock_levels', price: '5$', type: 'levels' },
  { key: 'no_ads_all_levels', price: '7$', type: 'ads_levels', best: true }, // the best offer glows
];

export class PurchasesScene extends UIScene {
  constructor() {
    super('Purchases');
  }

  preload() {
    needs(this, 'screens');
  }

  protected build() {
    const cx = this.cameras.main.centerX;
    const cy = this.cameras.main.centerY;

    boardScreen(this, 'purchases', () => this.scene.start('Menu'));

    ITEMS.forEach((item, i) => {
      const y = cy + FIRST_ROW + i * ROW_STEP;
      word(this, cx + TITLE.x, y, t(item.key), TITLE.size, TITLE.maxWidth, 0);
      if (i) rule(this, y - ROW_STEP + RULE_DY);
      const frame = plate(this, cx + PRICE.x, y, PRICE.w, PRICE.h, item.best ? 'glow' : 'plain', i);
      const price = word(this, cx + PRICE.x, y, item.price, PRICE.size, PRICE.w - 40);
      if (item.best) price.setAlpha(1);
      button(this, cx + PRICE.x, y, PRICE.w + 40, PRICE.h + 40, () => this.purchase(item.type), [frame, price]);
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
