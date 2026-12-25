import { BOY_START, DOOR, prefab, ROOM_DECOR, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * Level17.unity: two boys taking turns (multiBoys Switching), the special button hands the
 * controls over. The second boy waits on a high step behind his own door; the lever on the
 * right wall opens it (Level17.OpenBoyDoor). The button on the top plank, with both keys
 * picked, opens the way out.
 */
export const takingTurns: LevelLayout = {
  controls: { special: true },
  rock: {
    seed: 17,
    stones: [
      [-5.25, 0.18, 0.09], [-2.69, 0.17, 0.07], [1.2, 0.12, 0.05], [4.42, 0.13, 0.05], [7.17, 0.14, 0.06],
    ],
    hollows: [[-1.53, 0.64, 0.1], [2.18, 0.59, 0.11]],
  },
  branches: [
    ['twig', { x: -6.81, y: 0.06, scale: 0.63 }],
    ['branch-low', { x: -3.55, y: 3.6, scale: 1.04 }],
    ['branch', { x: -0.32, y: 3.6, scale: 0.93, flip: true }],
    ['roots', { x: 2.25, y: 3.59, flip: true }],
    ['branch-small', { x: 5.51, y: 3.6, scale: 0.97, flip: true }],
    ['branch-small', { x: 6.79, y: -0.44, scale: 0.96 }],
    ['branch-small', { x: -6.56, y: 2.71, scale: 0.95, angle: 48 }],
    ['branch-small', { x: 6.54, y: 1.25, scale: 1.04, flip: true, angle: -46 }],
  ],
  woods: [
    ...ROOM_DECOR,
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
