import { BOY_START, DOOR, prefab, ROOM_DECOR, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * Level7.unity: the button is up on the right-hand plank, but it only works once both keys
 * are collected: one above the start's upper ledge, one on the ledge over the door. Climb past
 * two spinning shurikens, with spikes rising and sinking in the floor below.
 */
export const shurikens: LevelLayout = {
  rock: {
    seed: 7,
    stones: [
      [-5.56, 0.27, 0.14], [-5.36, 0.15, 0.08], [-2.96, 0.2, 0.09], [1.44, 0.13, 0.06], [4.54, 0.3, 0.13],
      [4.73, 0.11, 0.06], [7.28, 0.16, 0.08],
    ],
    hollows: [[-1.52, 0.66, 0.12], [2.28, 0.67, 0.1]],
  },
  branches: [
    ['twig', { x: -6.98, y: 0.06, scale: 0.67 }],
    ['twig', { x: -3.55, y: 3.59, scale: 1.06, flip: true }],
    ['vines', { x: -0.32, y: 3.59, flip: true }],
    ['branch-low', { x: 2.25, y: 3.6, scale: 0.93 }],
    ['branch', { x: 5.51, y: 3.6, scale: 0.94 }],
    ['branch-small', { x: 6.79, y: -0.44, scale: 0.93 }],
    ['branch-small', { x: -6.56, y: 2.71, scale: 0.96, angle: 42 }],
    ['branch-low', { x: 6.54, y: 0.79, scale: 0.9, angle: -32 }],
  ],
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
