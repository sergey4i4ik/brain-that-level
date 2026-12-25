import { BOY_START, DOOR, ROOM_DECOR, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/** Level1.unity: walk to the button in the middle of the floor, it opens the door. */
export const firstButton: LevelLayout = {
  woods: [...ROOM_DECOR, ...START_AND_EXIT],
  door: DOOR,
  buttons: [{ x: 0, y: 0, action: 'openDoor' }],
  boy: BOY_START,
};
