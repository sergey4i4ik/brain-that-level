import { BOY_START, DOOR, prefab, ROOM_DECOR } from './common';
import type { LevelLayout } from './layout';
import type { SpikePlacement } from '../objects/Spike';

// Two rows of floor spikes (Lances groups at x -5.67 and 0.34).
const row = (ox: number, xs: number[]): SpikePlacement[] => xs.map((x) => ({ x: ox + x, y: -2.08, angle: 90, scale: 0.8 }));

// Four planks rising and falling between y 2.38 and -1.49, each with a key on it (Key parented
// to the deck at local (-0.02, 0.28), scale 1.5).
const deck = (x: number, y: number, dx: number) => ({
  x,
  y,
  from: 2.38,
  to: -1.49,
  duration: 3,
  vertical: true,
  key: { dx: dx * 1.5, dy: 0.28 * 1.5 },
});

/**
 * Level16.unity: a floor of spikes, crossed on four planks gliding up and down (a key rides on
 * each). Two lasers sweep under the ceiling either side of two hanging planks; a shuriken spins
 * in the middle. With all six keys, the button on the start step opens the door.
 */
export const planksAndLasers: LevelLayout = {
  rock: {
    seed: 16,
    stones: [
      [-5.22, 0.37, 0.18], [7.29, 0.16, 0.08],
    ],
    hollows: [[5.08, 0.38, 0.06]],
  },
  branches: [
    ['vines-2', { x: -6.98, y: 0.06, scale: 0.97, flip: true }],
    ['branch', { x: -3.55, y: 3.6, scale: 0.94, flip: true }],
    ['twig', { x: -0.73, y: 3.59 }],
    ['vines-4', { x: 2.25, y: 3.6, scale: 0.64 }],
    ['roots', { x: 5.51, y: 3.59 }],
    ['branch-small', { x: 6.79, y: -0.44, scale: 1.06 }],
    ['branch-4', { x: -6.56, y: 2.61, scale: 0.83, angle: 2 }],
    ['branch-low', { x: 6.54, y: 1.25, angle: -19 }],
    ['twig-4', { x: -6.56, y: 1.41, flip: true, angle: 42 }],
  ],
  woods: [
    ...ROOM_DECOR,
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_21', -7.027, 0.12, { scale: [2.05275, 1.5] }),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_36', 0, -2.12),
    // Hanging from the ceiling, upright.
    prefab('wood_21', -1.18, 4.291, { angle: 90 }),
    prefab('wood_21', 1.148, 4.291, { angle: 90 }),
  ],
  spikes: [...row(-5.67, [3.7, 3, 2.3, 1.6, 4.4]), ...row(0.34, [3.7, 3, 2.3, 1.6, 0.9])],
  floating: [deck(1.62, -1.49, -0.02), deck(3.93, 2.16, -0.0333), deck(-4.05, -1.49, -0.02), deck(-1.74, 2.16, -0.0333)],
  // Pointing right under the ceiling, 5.1 units long; each ends at a small cap.
  lasers: [
    { x: -6.416, y: 3.02, angle: -90, width: 34 },
    { x: -1.37, y: 3.02, angle: 90, width: 0 },
    { x: 1.313, y: 3.02, angle: -90, width: 34 },
    { x: 6.36, y: 3.02, angle: 90, width: 0 },
  ],
  shurikens: [{ x: 0, y: -0.28 }],
  keys: [
    { x: 6.1, y: 0.13 },
    { x: 5.59, y: -2.1 },
  ],
  door: DOOR,
  // Button.prefab with Top / Bottom moved to its root: 2.29 higher than the root in prefab terms.
  buttons: [{ x: -5.743, y: 0.439 + 2.29, action: 'openDoor' }],
  boy: BOY_START,
};
