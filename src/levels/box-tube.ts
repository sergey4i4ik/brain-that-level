import { BOY_START, DOOR, prefab, ROOM_DECOR } from './common';
import type { LevelLayout } from './layout';

/**
 * Level30.unity (canPickBox): a tube under the ceiling drops a small box every 6 s, eleven in
 * all (Level30.cs). The boy stacks them with the special key to climb to the button on the
 * high ledge.
 */
export const boxTube: LevelLayout = {
  controls: { special: true },
  woods: [
    ...ROOM_DECOR,
    ['wood_2', { x: 0.4, y: -2.27 }],
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_5', -1.8540943, 1.84),
  ],
  // Tube at its BoxPosition, where the boxes appear (scale 0.8).
  tube: { x: 3.94, y: 3.05, every: 6, limit: 11, scale: 0.8 },
  door: DOOR,
  // Button.prefab with Top / Bottom moved to its root: 2.29 higher in prefab terms.
  buttons: [{ x: -2.02, y: 2.17 + 2.29, action: 'openDoor' }],
  boy: BOY_START,
};
