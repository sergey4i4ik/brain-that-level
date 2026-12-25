import { BOY_START, DOOR, prefab, ROOM_DECOR, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * Level5.unity: the button's plank is out of reach from the left; a box sits up on the left
 * plank, to be pushed down and over to the right, as a step up to the exit ledge.
 */
export const pushBox: LevelLayout = {
  rock: {
    seed: 5,
    stones: [
      [-5.09, 0.13, 0.05], [-1.66, 0.15, 0.07], [2, 0.12, 0.05], [4.82, 0.15, 0.08], [7.15, 0.2, 0.09],
    ],
    hollows: [[3.38, 0.69, 0.11]],
  },
  branches: [
    ['roots-1', { x: -6.78, y: 0.06, scale: 0.65 }],
    ['branch-low', { x: -3.55, y: 3.6, flip: true }],
    ['branch', { x: -0.32, y: 3.6, scale: 1.05 }],
    ['roots', { x: 2.25, y: 3.59, flip: true }],
    ['vines-3', { x: 5.51, y: 3.6, scale: 0.55, flip: true }],
    ['branch-small', { x: 6.79, y: -0.44, scale: 0.92 }],
    ['twig-4', { x: -6.56, y: 2.71, scale: 1.09, flip: true, angle: 32 }],
    ['vines-5', { x: -6.56, y: 1.51, scale: 1.12, angle: 15 }],
    ['twig-6', { x: 6.54, y: 0.79, scale: 1.12, angle: -22 }],
  ],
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
