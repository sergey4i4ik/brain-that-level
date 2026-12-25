import { BOY_START, decorWith, DOOR, prefab, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * Level17.unity: two boys taking turns (multiBoys Switching), the special button hands the
 * controls over. The second boy waits on a high step behind his own door; the lever on the
 * right wall opens it (Level17.OpenBoyDoor). The button on the top plank, with both keys
 * picked, opens the way out.
 */
export const takingTurns: LevelLayout = {
  controls: { special: true },
  woods: [
    ...decorWith([['wood_35', { x: 6.57, y: 1.66 }]]),
    ...START_AND_EXIT,
    prefab('wood_36', 0, -2.12),
    prefab('wood_21', -5.91, 1.39),
    prefab('wood_32', 2, -0.83),
    prefab('wood_30', 4.22, -0.3),
    prefab('wood_19', -0.06, 1.42),
    prefab('wood_40', 6.123, 2.021),
  ],
  spikes: [
    { x: -3.68, y: -2.08, angle: 90, scale: 0.8, hiding: {} },
    { x: 3.15, y: -2.08, angle: 90, scale: 0.8, hiding: {} },
  ],
  shurikens: [{ x: -2.788, y: -0.305 }],
  keys: [
    { x: 6.123, y: 2.592 },
    { x: -6.05, y: 0.53 },
  ],
  switchers: [{ x: 6.124, y: 0.29, action: 'openSideDoor', mirror: true }],
  sideDoor: { x: -4.6, y: 2.53 },
  door: DOOR,
  // Button.prefab with Top / Bottom moved to its root: 2.29 higher in prefab terms.
  buttons: [{ x: -0.13, y: 1.77 + 2.29, action: 'openDoor' }],
  boy: BOY_START,
  switchBoys: [{ x: -5.63, y: 1.96 }],
};
