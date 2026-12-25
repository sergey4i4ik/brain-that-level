import { BOY_START, DOOR, prefab, ROOM_DECOR, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * Level13.unity: two boys that obey the same controls (multiBoys Sync), one below and one on a
 * long plank across the room. The door opens only while both buttons are down (one under each
 * boy's path), and each button needs all four keys. When one boy is blocked the other keeps
 * going, which is how they get out of step.
 */
export const syncedBoys: LevelLayout = {
  rock: {
    seed: 13,
    stones: [
      [-5.33, 0.2, 0.08], [-2.73, 0.12, 0.05], [1.46, 0.2, 0.09], [3.12, 0.18, 0.09], [4.86, 0.34, 0.14],
      [5.08, 0.13, 0.06], [7.28, 0.15, 0.08],
    ],
    hollows: [[-1.52, 0.7, 0.11], [2.22, 0.72, 0.12]],
  },
  branches: [
    ['branch', { x: -3.55, y: 3.6, flip: true }],
    ['roots', { x: -0.32, y: 3.59, scale: 1.05 }],
    ['twig', { x: 2.25, y: 3.59, scale: 1.06 }],
    ['branch-small', { x: 5.51, y: 3.6, flip: true }],
    ['branch-low', { x: 6.79, y: -0.44, scale: 0.92, flip: true }],
    ['branch-low', { x: -6.56, y: 2.71, scale: 0.96, flip: true, angle: 29 }],
    ['twig', { x: -6.56, y: 1.92, scale: 0.4, angle: 21 }],
    ['branch-low', { x: 6.54, y: 0.38, scale: 1.08, angle: -26 }],
  ],
  woods: [
    ...ROOM_DECOR,
    ...START_AND_EXIT,
    prefab('wood_36', 0, -2.12),
    prefab('wood_21', 0, 1.27, { scale: [7, 1.5] }),
    prefab('wood_4', -2.89, -0.61),
  ],
  spikes: [
    { x: -3.43, y: -2.1, angle: 90, scale: 0.8, hiding: {} },
    { x: -3.01, y: 1.78, angle: 90, scale: 0.8 },
    { x: 3.53, y: 1.78, angle: 90, scale: 0.8 },
  ],
  keys: [
    { x: 6.087, y: 1.884 },
    { x: -5.6, y: 1.884 },
    { x: 5.6, y: -2.12 },
    { x: -4.07, y: 0.74 },
  ],
  door: { ...DOOR, allButtons: true },
  buttons: [
    { x: -2.889, y: 1.993, action: 'openDoor' },
    { x: -0.06, y: 3.88, action: 'openDoor' },
  ],
  boy: BOY_START,
  moreBoys: [{ x: 4.84, y: 1.84 }],
};
