import { BOY_START, prefab, ROOM_DECOR, type Wood } from './common';
import type { LevelLayout } from './layout';

// Room decor, and more of it along the long room.
export const WIDE_DECOR: Wood[] = [
  ...ROOM_DECOR,
  ['wood_1', { x: 15.15, y: -2.2 }],
  ['wood_2', { x: 11.77, y: -2.27 }],
  ['wood_2', { x: 0.4, y: -2.27 }],
  ['wood_3', { x: 9.44, y: -2.24 }],
  ['wood_6', { x: 17.76, y: -2.37, scale: [1.3, 1.3] }],
  ['wood_7', { x: 12.24, y: -2.36, scale: [1.3, 1.3] }],
  ['wood_8', { x: 14.46, y: -2.32, scale: [1.3, 1.3] }],
];

/** The long room's frame (MovingLevel levels). */
export const WIDE_FRAME: LevelLayout['frame'] = {
  floor: [5.5447, -3.34, 30.056, 1.75],
  ceil: [6.2443, 3.86, 28.468, 0.71],
  rightWall: [18.036, 1.93, 1.58, 4.5],
  rightOver: [19.25, 0.01, 1.57, 8.23],
  finishWall: [20.01, 0.02, 1.11, 8.4],
};
export const WIDE_SCROLL: LevelLayout['scroll'] = { maxX: 11, bg: { x: 5.71, scaleX: 1.49 } };

// Three groups of small shurikens (Lance at the group's 0.5 scale): three low, three high.
const LOW = [0, 5.08, 10.26];
const HIGH = [2.66, 8.06, 12.92];
const group = (gx: number, low: number[], high: number[]) => [
  ...low.map((x) => ({ x: gx + x * 0.5, y: -1.35, scale: 0.5 })),
  ...high.map((x) => ({ x: gx + x * 0.5, y: -1.35 + 7.53 * 0.5, scale: 0.5 })),
];

/**
 * Level32.unity (MovingLevel): a room twice as long as the screen, the camera following the boy
 * along it. Gravity on him is weak (gravityScale 0.3), so he jumps high and floats down slowly
 * (jumpForce 5.5, moveSpeed 1.35) between rows of small shurikens. No door: the way out is at
 * the far right.
 */
export const longRoom: LevelLayout = {
  scroll: WIDE_SCROLL,
  boyTune: { speed: 1.35, jump: 5.5, gravity: 0.3 },
  frame: WIDE_FRAME,
  rock: {
    seed: 32,
    stones: [
      [-5.36, 0.43, 0.18], [-3.69, 0.17, 0.07], [-1.69, 0.14, 0.06], [0.7, 0.16, 0.08], [2.99, 0.15, 0.07],
      [5.13, 0.16, 0.08], [7.22, 0.18, 0.09], [8.79, 0.16, 0.07], [10.88, 0.42, 0.18], [12.72, 0.33, 0.14],
      [12.95, 0.18, 0.09], [15.56, 0.43, 0.18], [15.82, 0.12, 0.06], [17.59, 0.3, 0.15],
    ],
    hollows: [[-3.17, 0.59, 0.11], [2.12, 0.6, 0.11], [7.88, 0.72, 0.11], [16.39, 0.69, 0.11]],
  },
  branches: [
    ['vines-9', { x: -4.37, y: 3.59, scale: 0.95 }],
    ['branch-small', { x: -1.14, y: 3.6, scale: 1.05, flip: true }],
    ['branch-low', { x: 1.84, y: 3.6, scale: 0.74 }],
    ['twig-5', { x: 5.92, y: 3.6, scale: 0.9, angle: 1 }],
    ['roots-2', { x: 8.74, y: 3.59, scale: 0.83, flip: true }],
    ['vines-2', { x: 13.81, y: 3.59, scale: 0.95, flip: true }],
    ['roots-1', { x: 16.77, y: 3.59, scale: 0.91 }],
    ['twig-4', { x: -7.04, y: 0.06, scale: 0.72, flip: true, angle: 2 }],
    ['twig-7', { x: 17.64, y: -0.44, scale: 1.09, flip: true, angle: -2 }],
    ['twig-3', { x: -6.56, y: 1.82, angle: 35 }],
    ['twig-6', { x: -6.56, y: 0.69, scale: 0.97, flip: true, angle: 25 }],
    ['roots-6', { x: 17.38, y: 1.09, flip: true, angle: -38 }],
  ],
  woods: [
    ...WIDE_DECOR,
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_25', 17.74, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
  ],
  shurikens: [
    ...group(-4.16, LOW, HIGH),
    ...group(3.57, LOW, HIGH),
    // The last group: the third low one at 10.18 vanishes and comes back; no third high one.
    ...group(11.22, [0, 5.08], HIGH.slice(0, 2)),
    { x: 11.22 + 10.18 * 0.5, y: -1.35, scale: 0.5, hiding: {} },
  ],
  boy: BOY_START,
};
