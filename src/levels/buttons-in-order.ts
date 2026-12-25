import { BOY_START, decorWith, DOOR, prefab, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * Level10.unity: three buttons that stay down once pressed and must go in order (Level10:
 * top middle, then right, then left). A wrong one lets the others back up; all three in order
 * open the door.
 */
export const buttonsInOrder: LevelLayout = {
  woods: [
    ...decorWith([['wood_35', { x: 6.64, y: 1.76 }]]),
    ...START_AND_EXIT,
    prefab('wood_36', 0, -2.12),
    prefab('wood_18', -2.964, -0.64, { scale: [1.3, 1.5] }),
    prefab('wood_5', 2.81, -0.67, { scale: [1.2, 1.5] }),
    prefab('wood_19', 0.25, 0.83),
  ],
  spikes: [
    { x: -3.44, y: -2.09, angle: 90, scale: 0.8, hiding: {} },
    { x: 2.935, y: -2.082, angle: 90, scale: 0.8, hiding: {} },
    // Out of the right wall, pointing left (Peak prefab).
    { x: 6.015, y: 1.12, angle: 180, scale: 0.8 },
  ],
  door: { ...DOOR, allButtons: true },
  buttons: [
    { x: 0.227, y: 3.463, action: 'pressInOrder' },
    { x: 2.837, y: 1.952, action: 'pressInOrder' },
    { x: -2.95, y: 1.961, action: 'pressInOrder' },
  ],
  buttonOrder: [0, 1, 2],
  boy: BOY_START,
};
