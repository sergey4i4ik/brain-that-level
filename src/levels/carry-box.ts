import { BOY_START, decorWith, DOOR, prefab, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * Level19.unity (canPickBox): the button sits on a high plank on the right, too high to jump
 * to. The box up on the left plank can be picked up with the special key, carried, and put down
 * as a step under the boy.
 */
export const carryBox: LevelLayout = {
  controls: { special: true },
  woods: [
    ...decorWith([['wood_35', { x: 6.57, y: 1.66 }]]),
    ...START_AND_EXIT,
    prefab('wood_36', 0, -2.12),
    prefab('wood_30', -1.80013, -0.41507494),
    prefab('wood_18', -4.06, 1.11),
    prefab('wood_5', 3.98, 1.8894548, { flipX: true }),
    prefab('wood_27', 1.87, -0.37117916),
  ],
  crates: [{ x: -4.47, y: 2.19, pickable: true }],
  spikes: [
    { x: 3.01, y: -2.08, angle: 90, scale: 0.8 },
    { x: -3.4037075, y: -2.08, angle: 90, scale: 0.8 },
  ],
  door: DOOR,
  // Button.prefab with Top / Bottom moved to its root: 2.29 higher in prefab terms.
  buttons: [{ x: 4.17, y: 2.23 + 2.29, action: 'openDoor' }],
  boy: BOY_START,
};
