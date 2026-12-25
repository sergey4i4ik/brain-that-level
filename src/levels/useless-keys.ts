import { BOY_START, prefab, ROOM_DECOR, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * Level15.unity: no door this time, the way out is open. A spinning shuriken and two floor
 * spikes (one of them hiding) guard the room; three keys and a button up on the high plank are
 * there only to tempt.
 */
export const uselessKeys: LevelLayout = {
  rock: {
    seed: 15,
    stones: [
      [-4.24, 0.13, 0.06], [-2.13, 0.16, 0.08], [1.84, 0.11, 0.04], [3.68, 0.19, 0.08], [5.75, 0.15, 0.07],
    ],
    hollows: [[-5.26, 0.66, 0.11], [-1.49, 0.73, 0.1]],
  },
  branches: [
    ['branch-low', { x: -6.78, y: 0.06, scale: 0.62, flip: true }],
    ['branch', { x: -3.55, y: 3.6, scale: 1.08 }],
    ['vines', { x: -0.32, y: 3.59, scale: 0.93, flip: true }],
    ['branch-small', { x: 2.25, y: 3.6, scale: 0.97 }],
    ['roots', { x: 5.51, y: 3.59, scale: 0.94, flip: true }],
    ['branch-low', { x: 6.79, y: -0.44, scale: 1.06, flip: true }],
    ['branch-low', { x: -6.56, y: 2.71, scale: 0.91, flip: true, angle: 31 }],
    ['branch-small', { x: -6.56, y: 1.44, angle: 43 }],
    ['twig', { x: 6.54, y: 0.79, scale: 0.63, flip: true, angle: -19 }],
  ],
  woods: [
    ...ROOM_DECOR,
    ...START_AND_EXIT,
    prefab('wood_36', 0, -2.12),
    prefab('wood_5', 4.006, 1.653),
    prefab('wood_30', 0.68, 0.49),
    prefab('wood_27', -1.95, -0.5),
    prefab('wood_32', -1.65, 1.74),
  ],
  spikes: [
    { x: 2.9, y: -2.08, angle: 90, scale: 0.8 },
    { x: -3.48, y: -2.082, angle: 90, scale: 0.8, hiding: {} },
  ],
  shurikens: [{ x: -4.24, y: -0.15 }],
  keys: [
    { x: -6.22, y: 0.6 },
    { x: 0.66, y: 1.11 },
    { x: -1.36, y: 2.25 },
  ],
  buttons: [{ x: 3.82, y: 4.27, action: 'openDoor' }],
  boy: BOY_START,
};
