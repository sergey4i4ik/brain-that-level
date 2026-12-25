import { BOY_START, DOOR, prefab, ROOM_DECOR, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/** Level3.unity: the button is up on a long plank; a block and a step lead there past two spikes. */
export const highButton: LevelLayout = {
  woods: [
    ...ROOM_DECOR,
    ...START_AND_EXIT,
    prefab('wood_5', -1.16, 0.91),
    prefab('wood_36', 0, -2.12),
    prefab('wood_27', 1.94, -0.51),
  ],
  spikes: [
    { x: -3.404, y: -2.08, angle: 90, scale: 0.8 },
    { x: 3.27, y: -2.08, angle: 90, scale: 0.8 },
  ],
  door: DOOR,
  buttons: [{ x: -1.384, y: 3.53, action: 'openDoor' }],
  boy: BOY_START,
};
