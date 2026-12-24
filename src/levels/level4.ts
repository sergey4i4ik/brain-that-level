import { BOY_START, DOOR, prefab, ROOM_DECOR, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/** Level4.unity: three keys to collect (one high up by the ceiling) before the button works. */
export const level4: LevelLayout = {
  woods: [
    ...ROOM_DECOR,
    // Drawn first: sorting order 2, behind the others.
    prefab('wood_30', 0.31, 0.59),
    prefab('wood_5', 3.77, 1.46, { flipX: true }),
    ...START_AND_EXIT,
    prefab('wood_27', -2.08, -0.4),
    prefab('wood_36', 0, -2.12),
    prefab('wood_32', -3.83, 0.95),
  ],
  spikes: [
    { x: 2.7, y: -2.08, angle: 90, scale: 0.8 },
    { x: -3.55, y: -2.08, angle: 90, scale: 0.8 },
  ],
  keys: [
    { x: -4.802, y: 3.073 },
    { x: -6.11, y: 1.14 },
    { x: 5.98, y: 0.08 },
  ],
  door: DOOR,
  buttons: [{ x: 4.11, y: 4.084, action: 'openDoor' }],
  boy: BOY_START,
};
