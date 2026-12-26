import { BOY_START, prefab } from './common';
import type { LevelLayout } from './layout';
import { WIDE_DECOR, WIDE_FRAME, WIDE_SCROLL } from './long-room';

/** The blocks: the boy on the plank just passes under them, and can hop up onto them. */
const BLOCK_Y = -0.89;

/**
 * Level65.unity (MovingLevel): the long room again, a laser along the floor and spikes hanging
 * from the ceiling all the way. A small plank glides the length of the room just over the laser (13 s a way);
 * at the far end a lever switches the laser off. No door: the way out is at the far right.
 *
 * Not as in Unity, where he only had to stand on the plank, and the shelf with the lever was higher
 * than he can jump from it: shurikens now stand in the plank's way, with blocks to hop over them
 * while it passes below, and the last block leads up to the shelf.
 */
export const longLaser: LevelLayout = {
  scroll: WIDE_SCROLL,
  frame: WIDE_FRAME,
  rock: {
    seed: 65,
    stones: [
      [-4.49, 0.15, 0.07], [-3.06, 0.2, 0.08], [-1.61, 0.27, 0.08], [-1.43, 0.13, 0.06], [0.75, 0.17, 0.08],
      [1.97, 0.4, 0.08], [3.51, 0.19, 0.08], [6.37, 0.17, 0.08], [7.68, 0.18, 0.08], [7.89, 0.27, 0.08],
      [9.72, 0.2, 0.08], [12, 0.11, 0.04], [13.27, 0.33, 0.08], [14.74, 0.32, 0.08], [14.95, 0.14, 0.07],
      [16.51, 0.12, 0.05], [18.08, 0.13, 0.05],
    ],
    hollows: [[-5.4, 0.63, 0.12], [-0.17, 0.74, 0.11], [5.17, 0.67, 0.12], [17.16, 0.68, 0.11]],
  },
  branches: [
    ['vines-1', { x: -3.61, y: 3.59, scale: 0.92 }],
    ['twig', { x: -0.32, y: 3.6, scale: 1.03, flip: true }],
    ['branch-2', { x: 2.25, y: 3.6, scale: 1.03, flip: true, angle: -1 }],
    ['roots-2', { x: 5.51, y: 3.59, scale: 0.97, flip: true }],
    ['twig-1', { x: 9.56, y: 3.6, scale: 1.1, flip: true, angle: 1 }],
    ['branch', { x: 10.94, y: 3.6, flip: true }],
    ['roots', { x: 15.47, y: 3.59, scale: 1.04, flip: true }],
    ['twig-5', { x: -7.1, y: 0.06, scale: 0.63, angle: 3 }],
    ['twig-7', { x: 17.64, y: -0.44, flip: true, angle: -2 }],
    ['branch-5', { x: -6.56, y: 2.71, flip: true, angle: 5 }],
    ['branch-4', { x: -6.56, y: 1.1, angle: 7 }],
    ['vines-5', { x: 17.38, y: 1.7, scale: 0.95, flip: true, angle: -12 }],
  ],
  woods: [
    ...WIDE_DECOR,
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_25', 17.81, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_40', -0.2, BLOCK_Y),
    prefab('wood_42', 6.4, BLOCK_Y),
    prefab('wood_40', 8.45, BLOCK_Y),
    prefab('wood_42', 15.2, BLOCK_Y),
  ],
  floating: [{ x: 1.112, y: -2.01, from: 15.86, to: -4.82, duration: 13, scale: [1.2, 0.97665] }],
  shurikens: [
    { x: 1.15, y: -1, scale: 0.36 },
    { x: 7.45, y: -1, scale: 0.36 },
    { x: 9.75, y: -1, scale: 0.36 },
    // Here he must stay down.
    { x: 12.6, y: -0.05, scale: 0.36 },
  ],
  lasers: [{ x: -5.95, y: -2.3, angle: -90, width: 170 }],
  spikes: [-4.83, -2.1, 0.56, 3.49, 6.47, 10.01, 13.37].map((x) => ({ x, y: 3.12, angle: -90, scale: 0.8 })),
  switchers: [{ x: 16.972, y: 0.28, mirror: true, action: 'disableLasers' }],
  boy: BOY_START,
};
