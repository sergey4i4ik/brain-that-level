import { BOY_START, DOOR, prefab, ROOM_DECOR, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * Level13.unity: two boys that obey the same controls (multiBoys Sync), one below and one on a
 * long plank across the room. The door opens only while both buttons are down (one under each
 * boy's path), and each button needs all four keys. When one boy is blocked the other keeps
 * going, which is how they get out of step.
 */
export const syncedBoys: LevelLayout = {
  woods: [
    ...ROOM_DECOR,
    ...START_AND_EXIT,
    prefab('wood_36', 0, -2.12),
    prefab('wood_21', 0, 1.27, { scale: [7, 1.5] }),
    prefab('wood_4', -2.89, -0.61),
  ],
  spikes: [
    { x: -3.43, y: -2.1, angle: 90, scale: 0.8, hiding: {} },
    { x: -3.01, y: 1.78, angle: 90, scale: 0.8 },
    { x: 3.53, y: 1.78, angle: 90, scale: 0.8 },
  ],
  keys: [
    { x: 6.087, y: 1.884 },
    { x: -5.6, y: 1.884 },
    { x: 5.6, y: -2.12 },
    { x: -4.07, y: 0.74 },
  ],
  door: { ...DOOR, allButtons: true },
  buttons: [
    { x: -2.889, y: 1.993, action: 'openDoor' },
    { x: -0.06, y: 3.88, action: 'openDoor' },
  ],
  boy: BOY_START,
  moreBoys: [{ x: 4.84, y: 1.84 }],
};
