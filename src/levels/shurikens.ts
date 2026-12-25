import { BOY_START, DOOR, prefab, ROOM_DECOR, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * Level7.unity: the button is up on the right-hand plank, but it only works once both keys
 * are collected: one above the start's upper ledge, one on the ledge over the door. Climb past
 * two spinning shurikens, with spikes rising and sinking in the floor below.
 */
export const shurikens: LevelLayout = {
  woods: [
    ...ROOM_DECOR,
    // Drawn first: sorting order 2, behind the others.
    prefab('wood_30', -3.55, 1.1, { scale: [2, 1.5] }),
    ...START_AND_EXIT,
    prefab('wood_36', 0, -2.12),
    prefab('wood_27', -1.75, -0.36),
    prefab('wood_32', 0.65, 0.81),
    prefab('wood_18', 3.79, 1.72),
  ],
  spikes: [
    { x: -3.68, y: -2.08, angle: 90, scale: 0.8, hiding: {} },
    { x: 3.53, y: -2.08, angle: 90, scale: 0.8, hiding: {} },
  ],
  shurikens: [
    { x: -4.45, y: -0.13 },
    { x: 4.22, y: -0.72 },
  ],
  keys: [
    { x: 5.96, y: 0.11 },
    { x: -6.02, y: 1.19 },
  ],
  door: DOOR,
  buttons: [{ x: 3.74, y: 4.32, action: 'openDoor' }],
  boy: BOY_START,
};
