import { BOY_START, decorWith, prefab, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

// Two decoration pieces sit elsewhere in this room.
const decor = decorWith([
  ['wood_8', { x: 2.68 }],
]);

/**
 * Level9.unity: the exit is open, but four hiding spikes guard the floor before it. The lever
 * that puts them down for good is up in a pocket on the left, behind a door; the door opens from
 * the button on the high plank, which needs all four keys (one lies among the hiding spikes).
 */
export const leverBehindDoor: LevelLayout = {
  rock: {
    seed: 9,
    stones: [
      [-4.69, 0.15, 0.07], [-4.43, 0.39, 0.18], [-2.13, 0.2, 0.09], [1.62, 0.37, 0.18], [3.73, 0.13, 0.06],
    ],
    hollows: [[-5.26, 0.55, 0.12], [-1.52, 0.63, 0.1]],
  },
  branches: [
    ['branch-small', { x: -7.11, y: 0.06, scale: 0.62 }],
    ['twig', { x: -3.55, y: 3.59, flip: true }],
    ['roots', { x: -0.32, y: 3.59, scale: 0.92 }],
    ['branch-small', { x: 2.25, y: 3.6, scale: 0.93 }],
    ['vines', { x: 5.51, y: 3.59, scale: 1.06 }],
    ['branch-small', { x: 6.79, y: -0.44 }],
    ['twig', { x: -6.56, y: 3.12, scale: 0.64, angle: 29 }],
    ['branch-low', { x: -6.56, y: 0.88, scale: 0.63, flip: true, angle: 19 }],
    ['branch-low', { x: 6.54, y: 1.2, angle: -20 }],
  ],
  woods: [
    ...decor,
    ...START_AND_EXIT,
    prefab('wood_36', 0, -2.12),
    prefab('wood_25', -5.72, 1.39, { flipX: true, flipY: true }),
    prefab('wood_30', 1.95, -0.62),
    prefab('wood_32', 3.86, 0.66),
    prefab('wood_22', 0.73, 1.655),
    prefab('wood_27', -2.29, 0.68),
  ],
  spikes: [
    { x: -3.57, y: -2.08, angle: 90, scale: 0.8 },
    ...[7.35, 6.6, 5.85, 5.1].map((x) => ({ x, y: -2.09, angle: 90, scale: 0.8, hiding: {} })),
  ],
  keys: [
    { x: 5.52, y: -1.85 },
    { x: 5.914, y: 0.078 },
    { x: -4.41, y: 1.894 },
    { x: -4.14, y: 0.32 },
  ],
  switchers: [{ x: -6.18, y: 2.1, action: 'hidePeaks' }],
  door: { x: -4.894, y: 2.528 },
  buttons: [{ x: 0.71, y: 4.32, action: 'openDoor' }],
  boy: BOY_START,
};
