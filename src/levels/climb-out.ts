import { BOY_START, prefab, ROOM_DECOR } from './common';
import type { LevelLayout } from './layout';

// Room decor with four pieces moved (two of them share a name, so by position in the list).
const MOVED: Record<number, { x: number; y?: number }> = {
  2: { x: -5.3 }, // wood_3
  6: { x: 0.39 }, // wood_6
};
const decor = ROOM_DECOR.map(([name, p], i): (typeof ROOM_DECOR)[number] => [name, { ...p, ...MOVED[i] }]);

// Two walls (WallGroup and WallGroup (1), 2.64 apart), each an upright plank with a block at
// its foot.
const wall = (dx: number) => [
  prefab('wood_11', -3.87 + dx, -0.21, { scale: [2.3046, 1.5], angle: 90 }),
  prefab('wood_40', -4.23 + dx, -1.13),
];

/**
 * Level12.unity: no door; the way out is up on the right, over a plank on a lowered wall, past
 * a spike that pops up on it and another sliding out of the wall below. Two walls block the
 * way; the lever before each shows blocks to climb (Level12.ShowFirstSwitcherItems /
 * ShowSecondSwitcherItems). Shurikens glide up and down and along the floor.
 */
export const climbOut: LevelLayout = {
  frame: {
    ceil: [0.4525, 3.86, 16.885, 0.71],
    leftWall: [-7.18, 2.0397, 1.45, 4.3629],
    rightWall: [7.19, -0.72, 1.58, 4.5],
  },
  rock: {
    seed: 12,
    stones: [
      [-5.01, 0.2, 0.1], [-3.02, 0.42, 0.18], [0.85, 0.14, 0.07], [3.75, 0.11, 0.06], [6.15, 0.17, 0.07],
    ],
    hollows: [[-0.3, 0.57, 0.1], [5.23, 0.59, 0.12]],
  },
  branches: [
    ['twig', { x: -6.97, y: -0.26, scale: 0.69 }],
    ['branch', { x: -3.55, y: 3.6 }],
    ['vines', { x: 0.72, y: 3.59, flip: true }],
    ['branch-small', { x: 2.25, y: 3.6, scale: 0.97 }],
    ['roots', { x: 5.51, y: 3.59, scale: 1.05 }],
    ['branch-low', { x: -6.56, y: 2.71, scale: 1.05, flip: true, angle: 24 }],
    ['twig', { x: -6.56, y: 1.51, scale: 0.64, angle: 28 }],
    ['twig', { x: 6.54, y: -0.12, scale: 0.63, flip: true, angle: -23 }],
  ],
  woods: [
    ...decor,
    prefab('wood_21', -7.5, -0.2),
    prefab('wood_25', 7.22, 1.54, { flipY: true }),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    ...wall(0),
    ...wall(2.64),
    prefab('wood_11', -0.3, 1.5, { scale: [2.5, 1.5], angle: 90 }),
    prefab('wood_40', 6.33, -1.59),
    prefab('wood_40', 0.07, 0.22),
    prefab('wood_18', 0.91, -0.93),
    prefab('wood_18', 4.151, -0.93),
  ],
  hiddenWoods: [
    { group: 1, wood: prefab('wood_40', -4.14, 0.82) },
    { group: 2, wood: prefab('wood_40', -6.22 + 2.64, -0.11) },
    { group: 2, wood: prefab('wood_40', -4.09 + 2.64, 0.82) },
  ],
  floating: [{ x: 1.32, y: 1.54, from: 1.12, to: 4.75, duration: 4 }],
  shurikens: [
    { x: -5.26, y: -1.22, scale: 0.4, turn: 1, move: { from: 2.77, to: -1.85, duration: 3, vertical: true } },
    { x: -2.51, y: 2.1, scale: 0.4, turn: 1, move: { from: 2.77, to: -1.85, duration: 3, vertical: true } },
    { x: 2.45, y: -1.84, scale: 0.35, turn: 1, move: { from: -0.43, to: 5.42, duration: 3 } },
  ],
  spikes: [
    { x: 6.95, y: 2.04, angle: 90, scale: 0.8, hiding: {} },
    // PeakHidding with rotate: turned to point left, slides right into the wall and back.
    { x: 6.021, y: 0.63, angle: 180, scale: 0.8, hiding: { sink: 'right' } },
  ],
  switchers: [
    { x: -4.286, y: -1.956, action: 'showItems1', mirror: true },
    { x: -1.644, y: -1.956, action: 'showItems2', mirror: true },
  ],
  boy: BOY_START,
};
