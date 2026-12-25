import { BOY_START, DOOR, ROOM_DECOR, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

// Level11.disapearWoods, in order: the first appears after 1 s, the second after 4 s, then one
// every 2 s; each stays about 3 s.
const STEPS = [
  [-4.76, -0.88],
  [-4.44, 1.26],
  [-2.55, 0.27],
  [-0.97, -0.97],
  [1.06, -1.76],
  [2.36, -0.25],
  [0.96, 1.21],
  [-0.94, 0.05],
  [-2.54, -1.33],
  [-4.05, -0.22],
  [-2.4, 0.81],
  [-0.28, 1.35],
  [0.8, -0.49],
  [2.07, 0.97],
  [3.05, -1.41],
  [4.24, -0.19],
];

/**
 * Level11.unity: a laser sweeps the whole floor. Small blocks flash up one after another across
 * the room; hop along them to the lever on the right wall, which turns the laser off, then
 * press the button in the middle of the floor.
 */
export const laserFloor: LevelLayout = {
  rock: {
    seed: 11,
    stones: [
      [-5.62, 0.41, 0.08], [-2.68, 0.17, 0.08], [-1.53, 0.12, 0.06], [1.27, 0.42, 0.08], [1.53, 0.13, 0.07],
      [3.15, 0.19, 0.07], [4.47, 0.15, 0.07], [6.57, 0.16, 0.07],
    ],
    hollows: [[-3.68, 0.55, 0.09]],
  },
  branches: [
    ['twig-2', { x: -6.88, y: 0.06, scale: 0.66, angle: -2 }],
    ['vines', { x: -3.55, y: 3.59, scale: 1.03, flip: true }],
    ['branch-4', { x: -0.32, y: 3.6, scale: 0.57, angle: -35 }],
    ['roots', { x: 2.25, y: 3.59, scale: 0.95 }],
    ['twig', { x: 5.51, y: 3.59, scale: 1.07, flip: true }],
    ['branch-small', { x: 6.79, y: -0.44, scale: 1.05 }],
    ['twig-1', { x: -6.56, y: 2.81, scale: 0.74, angle: 25 }],
    ['vines-5', { x: 6.54, y: 1.64, scale: 1.12, flip: true, angle: -3 }],
    ['branch-3', { x: -6.56, y: 1.51, scale: 0.58, angle: 28 }],
  ],
  woods: [...ROOM_DECOR, ...START_AND_EXIT],
  appearingWoods: {
    wood: 'wood_42',
    at: STEPS.map((_, i) => (i === 0 ? 1 : 4 + 2 * (i - 1))),
    places: STEPS.map(([x, y]) => ({ x, y })),
  },
  // Along the floor from the start step, pointing right; width 100: 15 units long.
  lasers: [{ x: -5.95, y: -2.197, angle: -90, width: 100 }],
  switchers: [{ x: 6.115, y: 0.28, action: 'disableLasers', mirror: true }],
  door: DOOR,
  buttons: [{ x: 0, y: 0, action: 'openDoor' }],
  boy: BOY_START,
};
