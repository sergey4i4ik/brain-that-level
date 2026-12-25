import { BOY_START, decorMoved, prefab, ROOM_DECOR } from './common';
import type { LevelLayout } from './layout';

/**
 * Level42.unity (canToggleBoyGravity): no door. The floor is four rows of spikes and four
 * shurikens spin high up: the special key turns the boy's gravity over, so he runs along the
 * ceiling, and back down past the last spike on the exit's shelf.
 */
export const gravityFlip: LevelLayout = {
  controls: { special: true },
  gravityToggle: true,
  rock: {
    seed: 42,
    evenCeiling: true,
    stones: [
      [-5.14, 0.14, 0.07], [-1.71, 0.19, 0.09], [0.81, 0.4, 0.18], [1.07, 0.15, 0.08], [5.22, 0.18, 0.08],
    ],
    hollows: [[4.61, 0.59, 0.12]],
  },
  branches: [
    ['vines-9', { x: -6.98, y: 0.06, scale: 0.91, flip: true }],
    ['twig', { x: -4.37, y: 3.59, scale: 0.96 }],
    ['roots-1', { x: -0.73, y: 3.6, scale: 0.74 }],
    ['branch-1', { x: 2.25, y: 3.6, scale: 0.55, angle: -27 }],
    ['roots', { x: 5.92, y: 3.59, scale: 0.94 }],
    ['branch-small', { x: 6.79, y: -0.44, scale: 1.03 }],
    ['branch-low', { x: -6.56, y: 1.1, scale: 0.93, flip: true, angle: 22 }],
    ['twig-3', { x: 6.54, y: 1.26, scale: 1.12, flip: true, angle: -34 }],
  ],
  woods: [
    ...decorMoved({
      0: { x: 3.95 }, // wood_1
      2: { x: -5.37 }, // wood_3
      3: { x: 4.25 }, // wood_6
      5: { x: 1.33 }, // wood_8
      6: { x: 5.49 }, // wood_6, the big one
    }),
    // A second wood_2 in the grass.
    ['wood_2', { ...ROOM_DECOR[1][1], x: 0.51 }],
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
  ],
  shurikens: [-2.29, 0.88, 4.1, -5.43].map((x) => ({ x, y: 2.43 })),
  spikes: [
    // Peak groups: three spikes 0.525 apart each.
    ...[-4.55, -1.18, 2.02, 5.97].flatMap((gx) => [0, 0.525, 1.06].map((dx) => ({ x: gx + dx, y: -2.09, angle: 90, scale: 0.8 }))),
    { x: 5.906, y: 0.145, angle: 90, scale: 0.8 },
  ],
  boy: BOY_START,
};
