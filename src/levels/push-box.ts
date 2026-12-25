import { BOY_START, DOOR, prefab, ROOM_DECOR, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * Level5.unity: the button's plank is out of reach from the left; a box sits up on the left
 * plank, to be pushed down and over to the right, as a step up to the exit ledge.
 */
export const pushBox: LevelLayout = {
  woods: [
    ...ROOM_DECOR,
    ...START_AND_EXIT,
    prefab('wood_36', 0, -2.12),
    prefab('wood_5', 3.65, 1.09),
    prefab('wood_27', -1.68, -0.35),
    prefab('wood_18', -3.84, 1.16),
  ],
  crates: [{ x: -3.69, y: 2.48 }],
  spikes: [{ x: -3.47, y: -2.08, angle: 90, scale: 0.8 }],
  door: DOOR,
  buttons: [{ x: 3.469, y: 3.715, action: 'openDoor' }],
  boy: BOY_START,
};
