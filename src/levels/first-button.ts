import { BOY_START, DOOR, ROOM_DECOR, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/** Level1.unity: walk to the button in the middle of the floor, it opens the door. */
export const firstButton: LevelLayout = {
  woods: [...ROOM_DECOR, ...START_AND_EXIT],
  branches: [
    ['branch', { x: -6.4, y: 3.58, scale: 0.95, flip: true }],
    ['vines', { x: -2.71, y: 3.59 }],
    ['branch-small', { x: -0.8, y: 3.64, scale: 1.1 }],
    ['roots', { x: 2.55, y: 3.59, scale: 0.95 }],
    ['twig', { x: 5.79, y: 3.61, scale: 0.9, flip: true }],
    ['branch-low', { x: 7.43, y: -0.4 }],
    ['twig-1', { x: -6.57, y: 1.57, scale: 0.79, angle: 27 }],
    ['vines-5', { x: 6.54, y: 1.03, scale: 1.12, flip: true, angle: -13 }],
    ['roots-2', { x: -7.02, y: 0.03, scale: 1.12 }],
  ],
  door: DOOR,
  buttons: [{ x: 0, y: 0, action: 'openDoor' }],
  boy: BOY_START,
  rock: {
    seed: 1,
    stones: [
      [-5.45, 0.3, 0.14], [-5.16, 0.15, 0.08], [-3.9, 0.18, 0.09], [-1.52, 0.21, 0.1],
      [-1.35, 0.11, 0.05], [1.11, 0.16, 0.08], [2.4, 0.44, 0.18], [2.75, 0.21, 0.1], [3.86, 0.12, 0.06],
      [5.32, 0.27, 0.14], [5.56, 0.14, 0.07], [6.65, 0.19, 0.09],
    ],
    hollows: [[-3.08, 0.59, 0.11], [3.31, 0.71, 0.12]],
  },
};
