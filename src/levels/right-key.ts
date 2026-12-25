import { BOY_START, DOOR, prefab, ROOM_DECOR } from './common';
import type { LevelLayout } from './layout';

/**
 * Level26.unity (canPickKey): seven keys around the room, none collected by touching. The boy
 * carries one at a time with the special key to the door; wrong ones turn red, only one opens
 * it (Key (6), on the left by the start). Spikes on the floor, out of both walls and down from
 * the ceiling.
 */
export const rightKey: LevelLayout = {
  controls: { special: true },
  rock: {
    seed: 26,
    stones: [
      [-5.18, 0.28, 0.11], [-4.99, 0.12, 0.06], [1.4, 0.34, 0.15], [4.51, 0.13, 0.05], [7.28, 0.19, 0.08],
    ],
    hollows: [[-1.41, 0.7, 0.12], [5.13, 0.55, 0.11]],
  },
  branches: [
    ['branch-low', { x: -6.82, y: 0.06, scale: 0.66, flip: true }],
    ['roots', { x: -3.55, y: 3.59, scale: 1.07 }],
    ['twig', { x: -1.14, y: 3.59, scale: 0.9 }],
    ['twig', { x: 2.66, y: 3.59, scale: 1.06 }],
    ['branch-small', { x: 5.51, y: 3.6, scale: 0.91, flip: true }],
    ['branch-low', { x: 6.79, y: -0.44, flip: true }],
    ['branch-low', { x: -6.56, y: 2.71, scale: 0.96, flip: true, angle: 32 }],
    ['branch-low', { x: 6.54, y: 2.09, scale: 0.94, angle: -30 }],
  ],
  woods: [
    ...ROOM_DECOR,
    prefab('wood_21', -7.3228, 0.12, { scale: [1.67115, 1.5] }),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_36', 0, -2.12),
    prefab('wood_19', 1.1284, 1.98, { scale: [1.3113, 1.5] }),
    prefab('wood_5', 4.64, 2.05, { scale: [1, 1.5] }),
    prefab('wood_32', -4.9, 1.61),
    prefab('wood_27', -2.2725298, 1.994368),
    prefab('wood_40', -1.9, -0.72),
    prefab('wood_40', 4.29, -0.8),
    prefab('wood_42', -0.37, 0.75),
    prefab('wood_42', 3.22, 0.92),
    prefab('wood_30', -3.2653167, 0.4021626),
    prefab('wood_25', 1.96, -0.27),
  ],
  spikes: [
    // PeakVHidding with rotate: hanging from the ceiling, pointing down.
    { x: 0.6, y: 3.13, angle: -90, scale: 0.8, hiding: { sink: 'up' } },
    // PeakHidding: out of the right wall pointing left (rotate), and out of the left wall.
    { x: 6.021, y: 0.58, angle: 180, scale: 0.8, hiding: { sink: 'right' } },
    { x: -6.091, y: 1.45, scale: 0.8, hiding: { sink: 'left' } },
    { x: 2.92, y: -2.08, angle: 90, scale: 0.8 },
    { x: -3.4037075, y: -2.08, angle: 90, scale: 0.8 },
  ],
  carryKeys: [
    { x: 1.61, y: 0.22 },
    { x: 5.992, y: 0.09 },
    { x: 4.46, y: 2.56 },
    { x: 1.49, y: 2.49 },
    { x: -2.28, y: 2.54 },
    { x: -4.9151597, y: 2.0964642 },
    { x: -6.28, y: 0.63, correct: true },
  ],
  door: DOOR,
  boy: BOY_START,
};
