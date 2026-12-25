import type { SpikePlacement } from '../objects/Spike';
import { BOY_START, decorMoved, prefab } from './common';
import type { LevelLayout } from './layout';

// Peaks groups: spikes at x offsets in a group; a group flipped (localScale.y -1) hangs, points down.
const FULL = [-0.919, -0.295, 0.322, 0.94];
const group = (gx: number, gy: number, xs: number[], down = false): SpikePlacement[] =>
  xs.map((x) => ({ x: gx + x, y: gy, angle: down ? -90 : 90, scale: 0.8 }));

/**
 * Level57.unity (canToggleBoyGravity): no door. Three long shelves with rows of spikes above
 * and below them; the special key turns gravity over, and the way out is at the top right,
 * above the right wall, walking along the ceiling.
 */
export const gravityShelves: LevelLayout = {
  controls: { special: true },
  gravityToggle: true,
  rock: {
    seed: 57,
    evenCeiling: true,
    stones: [
      [-1.58, 0.13, 0.06], [-0.05, 0.16, 0.08], [4.49, 0.18, 0.09],
    ],
    hollows: [[-0.87, 0.65, 0.11], [5.22, 0.56, 0.1]],
  },
  branches: [
    ['branch-low', { x: -7.1, y: -0.18, scale: 0.72, flip: true }],
    ['twig', { x: -3.55, y: 3.58, scale: 1.07 }],
    ['branch-low', { x: 0.98, y: 3.6, scale: 1.03, flip: true }],
    ['branch-low', { x: 2.66, y: 3.6, scale: 1.06, flip: true }],
    ['branch', { x: 5.51, y: 3.6, scale: 1.04, flip: true }],
    ['twig', { x: -6.56, y: 3.12, scale: 0.54, angle: 27 }],
    ['twig', { x: -6.56, y: 1.1, scale: 0.55, angle: 20 }],
    ['branch-low', { x: 6.54, y: 0.79, angle: -29 }],
    ['branch-small', { x: 6.54, y: -2.06, scale: 0.74, flip: true, angle: -47 }],
  ],
  woods: [
    ...decorMoved({
      1: { x: -1.93 }, // wood_2
      2: { x: -5.38 }, // wood_3
      4: { x: -1.46 }, // wood_7
      5: { x: 5.96 }, // wood_8
      6: { x: 0.91 }, // wood_6, the big one
    }),
    prefab('wood_21', -7.5, -0.0005, { scale: [1.5, 2.5482] }),
    prefab('wood_25', 6.562, 1.93, { scale: [1.81845, 1.5], flipY: true }),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_18', 4.86, 0.19, { scale: [0.60284996, 1.2994499] }),
    prefab('wood_21', -3.5978987, -0.62),
    prefab('wood_21', 2.62, -0.62),
    prefab('wood_21', -0.51, -0.62),
    prefab('wood_21', 2.31, 1.37),
    prefab('wood_21', -0.6914, 1.37, { scale: [1.4046135, 1.5] }),
    prefab('wood_21', -3.9376, 1.37, { scale: [1.7199, 1.5] }),
    prefab('wood_42', 4.289576, 1.5860134),
  ],
  frame: {
    ceil: [0.02, 4.0051, 16.02, 1.0064383],
    rightWall: [7.19, -0.32, 1.58, 4.5],
  },
  spikes: [
    ...group(-3.62, -2.09, FULL),
    ...group(-0.78, -1.14, [...FULL, 1.52], true),
    ...group(2.52, -2.09, FULL),
    ...group(2.04, 0.85, [...FULL, 1.52], true),
    ...group(-0.65, -0.12, FULL),
    ...group(-3.98, 0.85, [-0.464, 0.204, 0.852, 1.52], true),
    ...group(-4.39, 1.9, [...FULL, 1.56]),
    ...group(-1.46, 3.12, [-0.464, 0.23, 0.96, 1.66], true),
    ...group(2.01, 1.9, [...FULL, 1.56]),
    // PeakHidding: out of the right wall pointing left, and out of the left wall.
    { x: 6.014, y: -0.22, angle: 180, scale: 0.8, hiding: { sink: 'right' } },
    { x: -6.091, y: 2.17, scale: 0.8, hiding: { sink: 'left' } },
    { x: 4.47, y: 3.13, angle: -90, scale: 0.8, hiding: { sink: 'up' } },
    // Peak: out of the left wall, pointing right.
    { x: -5.605, y: 0.006, scale: 0.8 },
  ],
  shurikens: [{ x: 5.01, y: -0.8 }],
  boy: BOY_START,
};
