import { BOY_START, prefab, roomDecor } from './common';
import type { LevelLayout } from './layout';

const R2 = 22;

// The second room's arrival points: [x, y] (they send nowhere). All but the last are hollow: their
// colliders are off, so the boy falls through onto the spikes.
const ARRIVALS: [number, number][] = [
  [-5.52, 2.46], // 9: Teleport (2)
  [-2.8, 2.46], // 10: Teleport (3)
  [0, 2.46], // 11: Teleport (4)
  [2.8, 2.46], // 12: Teleport (5)
  [-4.3, 1], // 13: Teleport (7)
  [-1.5, 1], // 14: Teleport (8)
  [1.5, 1], // 15: Teleport (9)
  [4.3, 1], // 16: Teleport (10)
  [6.741, 2.107], // 17: Teleport End, by the way out
];

// Spikes along the second room's floor (four Peaks groups) and their x in each.
const PEAKS: [number, number[]][] = [
  [-4.79, [-1.303, -0.703, -0.103, 0.497, 1.097]],
  [-0.68, [-1.303, -0.703, -0.103]],
  [2.1, [-1.303, -0.703, -0.103]],
  [4.91, [-1.303, -0.703, -0.103, 0.497, 1.097]],
];

/**
 * Level78.unity (MultiLevel): nine teleports in the first room, each to a different spot in the
 * second. Eight of them do not hold him: he drops onto the spikes and shurikens. Only "Teleport Start" (on the right of the
 * upper row) lands by the way out of the second room, on its right.
 */
export const nineTeleports: LevelLayout = {
  frame: {
    floor: [-0.7087, -3.34, 17.548775, 1.75],
    ceil: [0.02, 4.0788, 16.02, 1.1539108],
    rightWall: [7.19, 0.7425, 1.58, 6.873236],
    rightOver: null,
    finishWall: [R2 + 9.16, 0.02, 1.11, 8.4],
  },
  rooms: [
    {
      x: R2,
      frame: {
        floor: [0.8999, -3.34, 17.658287, 1.75],
        ceil: [0.02, 4.0788, 16.02, 1.1539108],
        leftWall: [-7.18, 0.7604, 1.45, 6.9217396],
        rightWall: [7.186, -1.298, 1.5847656, 5.5608582],
        startWall: null,
        leftOver: null,
        finishWall: null,
      },
    },
  ],
  rock: {
    seed: 78,
    stones: [
      [-5.4, 0.19, 0.09], [-2.7, 0.35, 0.14], [0.3, 0.18, 0.09], [3.08, 0.35, 0.14], [3.31, 0.13, 0.07],
      [6.22, 0.13, 0.07], [19.47, 0.16, 0.08], [24.63, 0.11, 0.04], [29.18, 0.19, 0.09],
    ],
    hollows: [[4.31, 0.46, 0.08]],
  },
  branches: [
    ['roots', { x: -5.91, y: 3.58, flip: true }],
    ['vines-2', { x: -3.55, y: 3.58, scale: 0.95 }],
    ['twig', { x: -0.32, y: 3.6, flip: true }],
    ['branch-2', { x: 2.07, y: 3.6, scale: 0.8, angle: 4 }],
    ['vines-1', { x: 5.51, y: 3.58, scale: 1.08 }],
    ['branch', { x: 18.46, y: 3.6, scale: 1.05, flip: true }],
    ['twig-5', { x: 20.71, y: 3.6, scale: 0.9, angle: -3 }],
    ['branch-5', { x: 23.3, y: 3.6, scale: 1.12, flip: true, angle: -24 }],
    ['roots-4', { x: 26.9, y: 3.58, scale: 1.03 }],
    ['vines-5', { x: -6.56, y: 1.89, scale: 1.08, angle: 9 }],
    ['twig-3', { x: 6.54, y: 0.06, scale: 1.03, flip: true, angle: -37 }],
    ['twig-4', { x: 15.44, y: 1.42, scale: 0.79, flip: true, angle: 38 }],
    ['branch-3', { x: 15.44, y: -0.63, scale: 0.81, angle: 22 }],
    ['branch-low', { x: 29.75, y: 3.05, scale: 0.9, angle: -23 }],
  ],
  woods: [
    ...roomDecor(0, {
      0: { x: 3.49 },
      2: { x: -5.04 },
      3: { x: 3.87 },
      5: { x: 0.86 },
    }),
    ...roomDecor(R2, { 0: { x: 2.79 }, 1: { x: -0.27 }, 2: { x: -2.83 }, 3: { x: 4.25 }, 4: { x: 0.06 }, 5: { x: -5.32 }, 6: { x: 5.81 } }),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_21', -7.6351, 0.12, { scale: [1.3694999, 1.5] }),
    prefab('wood_21', -4.1767, 0.91, { scale: [1.7281554, 1.5] }),
    prefab('wood_21', 3.9334, 0.91, { scale: [1.8186179, 1.5] }),
    prefab('wood_18', 0.0005, 0.922, { scale: [1.2452493, 1.5] }),
    prefab('wood_40', -2.136904, -1.2113833),
    prefab('wood_42', -1.5058072, 0.07053208),
    prefab('wood_25', R2 + 7.23, 1.51, { flipX: true, flipY: true }),
  ],
  teleports: [
    { x: -5.15, y: 1.5, target: 13 },
    { x: -3.38, y: 1.5, target: 10 },
    { x: -0.044, y: 1.5, target: 14 },
    { x: 3.1, y: 1.5, target: 17 },
    { x: 5.02, y: 1.5, target: 12 },
    { x: -3.78, y: -2.025, target: 16 },
    { x: -0.68, y: -2.025, target: 11 },
    { x: 2.11, y: -2.025, target: 9 },
    { x: 5.23, y: -2.025, target: 15 },
    ...ARRIVALS.map(([x, y], i) => ({ x: R2 + x, y, hollow: i < ARRIVALS.length - 1 })),
  ],
  spikes: PEAKS.flatMap(([gx, xs]) => xs.map((x) => ({ x: R2 + gx + x, y: -2.23 + 0.133, angle: 90, scale: 0.8 }))),
  shurikens: [-2.8, 2.8, 0].map((x) => ({ x: R2 + x, y: -1.21 })),
  boy: BOY_START,
};
