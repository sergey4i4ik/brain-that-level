import { BOY_START, decorWith, DOOR, START_AND_EXIT } from './common';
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
  woods: [...decorWith([['wood_35', { x: 6.59, y: 1.64 }]]), ...START_AND_EXIT],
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
