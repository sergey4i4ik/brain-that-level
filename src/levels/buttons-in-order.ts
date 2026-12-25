import { BOY_START, DOOR, prefab, ROOM_DECOR, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * Level10.unity: three buttons that stay down once pressed and must go in order (Level10:
 * top middle, then right, then left). A wrong one lets the others back up; all three in order
 * open the door.
 */
export const buttonsInOrder: LevelLayout = {
  rock: {
    seed: 10,
    stones: [
      [-4.21, 0.19, 0.08], [-2.21, 0.13, 0.06], [1.19, 0.12, 0.05], [3.51, 0.14, 0.07], [3.74, 0.35, 0.18],
      [5.41, 0.29, 0.13], [5.6, 0.1, 0.05], [7.14, 0.16, 0.08],
    ],
    hollows: [[-5.27, 0.57, 0.11], [-1.46, 0.65, 0.12]],
  },
  branches: [
    ['branch-small', { x: -6.74, y: 0.06, scale: 0.71 }],
    ['roots', { x: -3.55, y: 3.59, scale: 0.93, flip: true }],
    ['twig', { x: -0.32, y: 3.59, scale: 1.06, flip: true }],
    ['vines', { x: 2.25, y: 3.59 }],
    ['branch-small', { x: 5.51, y: 3.6, scale: 1.03, flip: true }],
    ['branch-small', { x: 6.79, y: -0.44, scale: 1.05 }],
    ['branch-low', { x: -6.56, y: 2.71, scale: 1.08, flip: true, angle: 21 }],
    ['twig', { x: 6.54, y: 2.17, scale: 0.72, flip: true, angle: -32 }],
    ['branch-low', { x: -6.56, y: 1.51, scale: 1.05, flip: true, angle: 20 }],
  ],
  woods: [
    ...ROOM_DECOR,
    ...START_AND_EXIT,
    prefab('wood_36', 0, -2.12),
    prefab('wood_18', -2.964, -0.64, { scale: [1.3, 1.5] }),
    prefab('wood_5', 2.81, -0.67, { scale: [1.2, 1.5] }),
    prefab('wood_19', 0.25, 0.83),
  ],
  spikes: [
    { x: -3.44, y: -2.09, angle: 90, scale: 0.8, hiding: {} },
    { x: 2.935, y: -2.082, angle: 90, scale: 0.8, hiding: {} },
    // Out of the right wall, pointing left (Peak prefab).
    { x: 6.015, y: 1.12, angle: 180, scale: 0.8 },
  ],
  door: { ...DOOR, allButtons: true },
  buttons: [
    { x: 0.227, y: 3.463, action: 'pressInOrder' },
    { x: 2.837, y: 1.952, action: 'pressInOrder' },
    { x: -2.95, y: 1.961, action: 'pressInOrder' },
  ],
  buttonOrder: [0, 1, 2],
  boy: BOY_START,
};
