import { BOY_START, DOOR, prefab, ROOM_DECOR, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * Level19.unity (canPickBox): the button sits on a high plank on the right, too high to jump
 * to. The box up on the left plank can be picked up with the special key, carried, and put down
 * as a step under the boy.
 */
export const carryBox: LevelLayout = {
  controls: { special: true },
  rock: {
    seed: 19,
    stones: [
      [-5.44, 0.2, 0.08], [-2.13, 0.15, 0.07], [1.14, 0.15, 0.08], [2.31, 0.14, 0.07], [3.7, 0.32, 0.13],
      [3.9, 0.11, 0.05], [4.97, 0.18, 0.07], [6.77, 0.13, 0.06],
    ],
    hollows: [[-1.37, 0.68, 0.11]],
  },
  branches: [
    ['roots-4', { x: -3.55, y: 3.6, scale: 0.78, flip: true }],
    ['branch', { x: -0.32, y: 3.6, scale: 1.04, flip: true }],
    ['roots', { x: 2.25, y: 3.59, scale: 0.94, flip: true }],
    ['branch-small', { x: 5.51, y: 3.6, scale: 0.94, flip: true }],
    ['branch-low', { x: 6.79, y: -0.44, flip: true }],
    ['branch-1', { x: -6.56, y: 2.71, scale: 0.56, angle: 4 }],
    ['twig', { x: 6.54, y: 1.25, scale: 0.69, flip: true, angle: -20 }],
    ['twig-5', { x: -6.56, y: 1.51, scale: 1.12, angle: 36 }],
  ],
  woods: [
    ...ROOM_DECOR,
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
