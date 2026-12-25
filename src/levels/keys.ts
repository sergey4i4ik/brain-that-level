import { BOY_START, DOOR, prefab, ROOM_DECOR, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/** Level4.unity: three keys to collect (one high up by the ceiling) before the button works. */
export const keys: LevelLayout = {
  rock: {
    seed: 4,
    stones: [
      [-5.13, 0.27, 0.11], [-2.83, 0.31, 0.13], [-2.62, 0.14, 0.07], [1.15, 0.18, 0.08], [4.51, 0.14, 0.07],
      [6.63, 0.12, 0.05],
    ],
    hollows: [[-1.57, 0.58, 0.1], [3.69, 0.74, 0.12]],
  },
  branches: [
    ['twig', { x: -6.79, y: 0.06, scale: 0.63 }],
    ['twig', { x: -3.14, y: 3.59, scale: 0.95 }],
    ['roots', { x: -0.32, y: 3.59, scale: 0.96, flip: true }],
    ['branch-small', { x: 2.25, y: 3.6 }],
    ['vines', { x: 5.1, y: 3.59 }],
    ['branch-low', { x: 6.79, y: -0.44, scale: 0.97, flip: true }],
    ['branch-small', { x: -6.56, y: 2.71, angle: 43 }],
    ['branch-small', { x: 6.54, y: 1.2, scale: 1.1, flip: true, angle: -39 }],
  ],
  woods: [
    ...ROOM_DECOR,
    // Drawn first: sorting order 2, behind the others.
    prefab('wood_30', 0.31, 0.59),
    prefab('wood_5', 3.77, 1.46, { flipX: true }),
    ...START_AND_EXIT,
    prefab('wood_27', -2.08, -0.4),
    prefab('wood_36', 0, -2.12),
    prefab('wood_32', -3.83, 0.95),
  ],
  spikes: [
    { x: 2.7, y: -2.08, angle: 90, scale: 0.8 },
    { x: -3.55, y: -2.08, angle: 90, scale: 0.8 },
  ],
  keys: [
    { x: -4.802, y: 3.073 },
    { x: -6.11, y: 1.14 },
    { x: 5.98, y: 0.08 },
  ],
  door: DOOR,
  buttons: [{ x: 4.11, y: 4.084, action: 'openDoor' }],
  boy: BOY_START,
};
