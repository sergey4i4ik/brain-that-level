import { BOY_START, DOOR, prefab, ROOM_DECOR, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/** Level3.unity: the button is up on a long plank; a block and a step lead there past two spikes. */
export const highButton: LevelLayout = {
  rock: {
    seed: 3,
    stones: [
      [-5.27, 0.18, 0.09], [-5.07, 0.26, 0.12], [-3.99, 0.14, 0.07], [-2.78, 0.42, 0.18], [-2.51, 0.13, 0.07],
      [3.96, 0.15, 0.06], [5.61, 0.18, 0.08], [6.56, 0.41, 0.18], [6.83, 0.16, 0.08],
    ],
    hollows: [[-1.42, 0.61, 0.1], [2.05, 0.55, 0.11]],
  },
  branches: [
    ['branch-low', { x: -3.55, y: 3.6, scale: 0.93, flip: true }],
    ['branch', { x: -0.32, y: 3.6, scale: 1.08 }],
    ['roots', { x: 2.25, y: 3.59, scale: 0.93 }],
    ['branch-small', { x: 5.51, y: 3.6, scale: 0.91, flip: true }],
    ['branch-low', { x: 6.79, y: -0.44, scale: 1.07, flip: true }],
    ['branch-low', { x: -6.56, y: 2.71, scale: 1.07, flip: true, angle: 25 }],
    ['twig', { x: -6.56, y: 1.51, scale: 0.7, angle: 32 }],
    ['branch-small', { x: 6.54, y: 0.79, flip: true, angle: -41 }],
  ],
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
