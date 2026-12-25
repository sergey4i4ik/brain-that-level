import { BOY_START, prefab } from './common';
import type { LevelLayout } from './layout';
import { WIDE_DECOR, WIDE_FRAME, WIDE_SCROLL } from './long-room';

// Ten planks going up and down between y 2.38 and -2.05 (3 s a run), each from its own height.
const DECKS: [number, number][] = [
  [-4.61, 1.1],
  [-2.65, -1.22],
  [-0.42, 1.88],
  [2.1, -1.59],
  [3.98, 0.98],
  [6.26, -1.49],
  [8.61, 1.75],
  [11.02, -1.09],
  [13.43, 1.18],
  [15.3, -1.47],
];

/**
 * Level51.unity (MovingLevel): the long room, two lasers across its whole length, one along the
 * floor and one under the ceiling. The way is over planks going up and down; at the far end a
 * lever switches the lasers off.
 */
export const longRoomLasers: LevelLayout = {
  scroll: WIDE_SCROLL,
  frame: WIDE_FRAME,
  rock: {
    seed: 51,
    stones: [
      [-4.58, 0.12, 0.05], [-0.14, 0.35, 0.08], [0.1, 0.17, 0.08], [1.37, 0.14, 0.06], [3.55, 0.16, 0.08],
      [5.19, 0.19, 0.08], [6.42, 0.14, 0.06], [8.6, 0.19, 0.08], [10.23, 0.42, 0.08], [10.49, 0.13, 0.07],
      [12.06, 0.14, 0.07], [12.87, 0.15, 0.08], [13.08, 0.3, 0.08], [15.15, 0.19, 0.08], [15.4, 0.34, 0.08],
      [16.89, 0.17, 0.08],
    ],
    hollows: [[-5.3, 0.58, 0.1], [-1.31, 0.65, 0.11], [2.8, 0.59, 0.12], [16.07, 0.67, 0.11]],
  },
  branches: [
    ['vines-4', { x: -3.55, y: 3.59 }],
    ['roots-3', { x: -0.32, y: 3.59, scale: 0.96, flip: true }],
    ['branch-5', { x: 2.25, y: 3.6, scale: 0.91, angle: 25 }],
    ['twig-2', { x: 5.51, y: 3.6, scale: 1.09, angle: -1 }],
    ['roots-1', { x: 9.56, y: 3.59, scale: 1.06, flip: true }],
    ['branch-2', { x: 12.58, y: 3.6, scale: 0.95, angle: 3 }],
    ['vines-3', { x: 15.47, y: 3.59, flip: true }],
    ['twig-5', { x: 17.64, y: -0.44, scale: 0.93, angle: 3 }],
    ['vines-5', { x: -6.56, y: 2.3, angle: 12 }],
    ['roots-6', { x: -6.56, y: 1.1, angle: 36 }],
    ['twig-3', { x: 17.38, y: 1.5, scale: 1.05, flip: true, angle: -35 }],
  ],
  woods: [
    ...WIDE_DECOR,
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_25', 17.74, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
  ],
  floating: DECKS.map(([x, y]) => ({ x, y, from: 2.38, to: -2.05, duration: 3, vertical: true })),
  lasers: [
    { x: -5.95, y: -2.3, angle: -90, width: 170 },
    { x: -6.416, y: 3.22, angle: -90, width: 170 },
  ],
  switchers: [{ x: 16.972, y: 0.28, mirror: true, action: 'disableLasers' }],
  boy: BOY_START,
};
