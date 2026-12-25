import { BOY_START, decorWith, prefab, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * Level15.unity: no door this time, the way out is open. A spinning shuriken and two floor
 * spikes (one of them hiding) guard the room; three keys and a button up on the high plank are
 * there only to tempt.
 */
export const uselessKeys: LevelLayout = {
  woods: [
    ...decorWith([['wood_14', { x: -6.58, y: 1.85, angle: 0.3 }]]),
    ...START_AND_EXIT,
    prefab('wood_36', 0, -2.12),
    prefab('wood_5', 4.006, 1.653),
    prefab('wood_30', 0.68, 0.49),
    prefab('wood_27', -1.95, -0.5),
    prefab('wood_32', -1.65, 1.74),
  ],
  spikes: [
    { x: 2.9, y: -2.08, angle: 90, scale: 0.8 },
    { x: -3.48, y: -2.082, angle: 90, scale: 0.8, hiding: {} },
  ],
  shurikens: [{ x: -4.24, y: -0.15 }],
  keys: [
    { x: -6.22, y: 0.6 },
    { x: 0.66, y: 1.11 },
    { x: -1.36, y: 2.25 },
  ],
  buttons: [{ x: 3.82, y: 4.27, action: 'openDoor' }],
  boy: BOY_START,
};
