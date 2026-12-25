import { BOY_START, DOOR, prefab, ROOM_DECOR } from './common';
import type { LevelLayout } from './layout';

/**
 * Level52.unity (multiBoys Switching): a green cloning teleport on the floor. Standing in it
 * makes a second boy on the teleport high on the right, who takes the controls; the special key
 * switches between them. Two buttons must be held down at once. Four shurikens come and go.
 */
export const cloneTeleport: LevelLayout = {
  controls: { special: true },
  woods: [
    ...ROOM_DECOR,
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_4', 3.7447624, 1.248113),
    prefab('wood_19', -0.2, -0.06867893),
    prefab('wood_18', -3.92, 0.98),
  ],
  teleports: [
    { x: -0.15, y: -2.019, target: 1, cloner: true },
    { x: 4.04, y: 1.843 },
  ],
  shurikens: [
    { x: -3.4514067, y: -1.3455296, hiding: { start: 1 } },
    { x: 3.06, y: -1.3455296, hiding: { start: 2 } },
    { x: 1.22, y: 1.53, hiding: { start: 4 } },
    { x: -1.68, y: 1.53, hiding: { start: 3 } },
  ],
  // Button.prefab with Top / Bottom moved to its root: 2.29 higher in prefab terms.
  buttons: [
    { x: -3.943, y: 1.291 + 2.29, action: 'openDoor' },
    { x: -0.26698846, y: 0.285 + 2.29, action: 'openDoor' },
  ],
  door: { ...DOOR, allButtons: true },
  boy: BOY_START,
  switchBoys: [],
};
