import { BOY_START, decorMoved, prefab } from './common';
import type { LevelLayout } from './layout';

type Pick = [x: number, y: number];
// picks_wood_1 (wood_40) and picks_wood_2 (wood_42): the traps, and the safe ones (Correct: locked).
const TRAPS_1: Pick[] = [
  [-1.64, -0.42],
  [-1.64, 4.5199995],
  [-5.45, 2.05],
  [-5.37, 6.93],
  [-5.23, 0.18],
  [3.13, 5.79],
  [6.01, 4.03],
  [1.94, 7.24],
  [3.13, 8.73],
];
const TRAPS_2: Pick[] = [
  [1.91, -0.4],
  [2.11, 4.26],
  [0.15, 0.93],
  [0.15, 5.8699994],
  [5.28, 5.53],
  [4.29, 4.36],
  [5.38, 2.4],
  [4.49, 7.32],
  [5.48, 8.91],
  [-3.75, -1.06],
  [-3.35, 0.99],
  [-2.01, 9.42],
  [0, 8.43],
];
const SAFE_1: Pick[] = [
  [-5.44, 9.14],
  [-1.81, 2.15],
  [-1.81, 7.0899997],
  [-5.29, 4.72],
  [4.24, -1.15],
  [0.08, 3.11],
  [3.4, 1.11],
  [1.94, 2.3],
];
const SAFE_2: Pick[] = [
  [-3.87, 8.14],
  [5.38, 0.33],
  [-3.72, 3.42],
  [-3.35, 5.9299994],
];

/**
 * Level59.unity (MovingLevel, upwards): a tower three screens high, the camera following the boy
 * up. Its little planks look all the same, but most grow spikes the moment he lands on them; only
 * a hidden path of safe ones leads up to the way out at the top left.
 */
export const trapTower: LevelLayout = {
  scroll: { maxX: 0, maxY: 7.6, bg: { x: 0, scaleX: 0.86, y: 3.74, scaleY: 1.4 } },
  frame: {
    startWall: [-9.15, 2.4607, 0.79, 13.273124],
    floor: [-0.7427, -3.34, 17.481531, 1.75],
    rightOver: [8.4, 2.4471, 1.57, 13.005116],
    ceil: [-0.7268, 11.38, 17.519772, 0.71],
    rightWall: [7.19, 4.3422, 1.58, 13.784828],
    leftOver: [-8.42, 3.5469, 1.57, 15.284733],
    finishWall: [-9.1161, 10.4194, 0.77890104, 2.3763988],
    leftWall: [-7.18, 4.5639, 1.45, 9.055021],
  },
  rock: {
    seed: 59,
    stones: [
      [-4.49, 0.12, 0.05], [-2.94, 0.37, 0.17], [-2.69, 0.16, 0.08], [3.24, 0.17, 0.07], [5.42, 0.18, 0.08],
    ],
    hollows: [[-3.79, 0.66, 0.11]],
  },
  branches: [
    ['vines-2', { x: -6.14, y: 11.11, scale: 1.2 }],
    ['roots-4', { x: -3.49, y: 11.11, scale: 1.08 }],
    ['branch-1', { x: -0.32, y: 11.12, scale: 1.25, angle: -31 }],
    ['twig', { x: 2.25, y: 11.12, scale: 1.06 }],
    ['vines-3', { x: 5.1, y: 11.11, scale: 1.08, flip: true }],
    ['vines-5', { x: -6.56, y: 8.1, scale: 0.92, angle: 15 }],
    ['branch-4', { x: -6.56, y: 3.45, angle: 1 }],
    ['twig-7', { x: -7.0, y: 0.05, scale: 1.15, flip: true }],
    ['twig-1', { x: 6.54, y: 7.35, scale: 0.94, flip: true, angle: -29 }],
    ['branch-5', { x: 6.54, y: 1.76, scale: 0.96, angle: -14 }],
    ['branch-3', { x: 6.54, y: -0.9, scale: 0.93, flip: true, angle: -30 }],
  ],
  woods: [
    ...decorMoved({
      6: { x: 5.9 }, // wood_6, the big one
    }),
    prefab('wood_21', -7.7, 0.12),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_36', 0, -2.12),
    // The way out, top left.
    prefab('wood_21', -7.8922, 9.14, { scale: [1.6135348, 1.5] }),
  ],
  picksWoods: [
    ...TRAPS_1.map(([x, y]) => ({ x, y, wood: 'wood_40' as const })),
    ...TRAPS_2.map(([x, y]) => ({ x, y, wood: 'wood_42' as const })),
    ...SAFE_1.map(([x, y]) => ({ x, y, wood: 'wood_40' as const, locked: true })),
    ...SAFE_2.map(([x, y]) => ({ x, y, wood: 'wood_42' as const, locked: true })),
  ],
  boy: BOY_START,
};
