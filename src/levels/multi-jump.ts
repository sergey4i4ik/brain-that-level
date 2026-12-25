import { BOY_START, prefab, ROOM_DECOR } from './common';
import type { LevelLayout } from './layout';

/**
 * Level66.unity (canBoyMultiJump): the boy can jump again in mid-air, as often as he likes. Lasers
 * run along the floor and under the ceiling, three shurikens hang across the middle, and five
 * keys float about (nothing needs them: there is no button). The lever by the exit switches the
 * lasers off. No door.
 */
export const multiJump: LevelLayout = {
  multiJump: true,
  rock: {
    seed: 66,
    stones: [
      [-5.64, 0.19, 0.08], [-4.46, 0.33, 0.08], [-4.23, 0.14, 0.07], [-1.88, 0.12, 0.06], [-1.7, 0.26, 0.08],
      [0.5, 0.13, 0.05], [2.94, 0.36, 0.08], [4.95, 0.2, 0.08], [7.18, 0.12, 0.06],
    ],
    hollows: [[-0.51, 0.64, 0.11]],
  },
  branches: [
    ['vines-3', { x: -6.86, y: 0.06, scale: 0.55 }],
    ['vines', { x: -3.55, y: 3.59, scale: 1.05 }],
    ['branch-small', { x: -0.32, y: 3.6, scale: 0.92 }],
    ['roots', { x: 2.25, y: 3.59, scale: 1.08 }],
    ['twig', { x: 5.51, y: 3.59, scale: 0.95, flip: true }],
    ['branch-low', { x: 6.79, y: -0.44, scale: 0.97, flip: true }],
    ['branch-5', { x: -6.56, y: 2.71, scale: 1.07, flip: true, angle: 10 }],
    ['twig-6', { x: -6.56, y: 1.51, scale: 1.12, flip: true, angle: 21 }],
    ['vines-5', { x: 6.54, y: 1.61, scale: 1.12, flip: true, angle: -5 }],
  ],
  woods: [
    ...ROOM_DECOR,
    prefab('wood_21', -7.4099, 0.12, { scale: [1.5869999, 1.5] }),
    prefab('wood_25', 6.866, -0.37, { scale: [1.5231934, 1.5] }),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
  ],
  lasers: [
    { x: -6.412, y: 3.28, angle: -90, width: 90 },
    { x: -5.95, y: -2.3, angle: -90, width: 100 },
  ],
  shurikens: [{ x: 0, y: 0 }, { x: -3.41, y: 0 }, { x: 3.5, y: 0 }],
  switchers: [{ x: 6.115, y: 0.257, mirror: true, action: 'disableLasers' }],
  keys: [
    { x: -6.141529, y: 0.55787027 },
    { x: -1.82, y: -1.08 },
    { x: -1.78, y: 1.94 },
    { x: 1.62, y: 1.8 },
    { x: 1.86, y: -1.08 },
  ],
  boy: BOY_START,
};
