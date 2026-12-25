import { BOY_START, DOOR, prefab, ROOM_DECOR, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * Level6.unity: a plank glides across the room; ride it to the keys by the walls (each under a
 * spike sticking out of the wall) and up to the button, which hangs a spike beneath its plank.
 */
export const glidingPlank: LevelLayout = {
  rock: {
    seed: 6,
    stones: [
      [-5.04, 0.43, 0.18], [-4.76, 0.16, 0.08], [-2.1, 0.11, 0.04], [1.32, 0.11, 0.04], [4.51, 0.15, 0.07],
      [7.19, 0.11, 0.05],
    ],
    hollows: [[-1.56, 0.57, 0.1], [2.2, 0.68, 0.11]],
  },
  branches: [
    ['branch-low', { x: -6.92, y: 0.06, scale: 0.64, flip: true }],
    ['branch', { x: -3.55, y: 3.6, scale: 0.91 }],
    ['roots', { x: 0.98, y: 3.59, flip: true }],
    ['twig', { x: 2.25, y: 3.59, scale: 1.07 }],
    ['branch-small', { x: 5.51, y: 3.6, scale: 0.92, flip: true }],
    ['branch-low', { x: 6.79, y: -0.44, scale: 0.96, flip: true }],
    ['branch-low', { x: -6.56, y: 3.12, scale: 0.77, flip: true, angle: 26 }],
    ['branch-low', { x: 6.54, y: 2.09, angle: -24 }],
  ],
  woods: [
    ...ROOM_DECOR,
    ...START_AND_EXIT,
    prefab('wood_36', 0, -2.12),
    prefab('wood_5', -0.81, 2, { flipX: true }),
    prefab('wood_42', 1.99, -0.74),
  ],
  // FloatingStartPosition / FloatingEndPosition, 8 s each way.
  floating: [{ x: -4.24, y: 0.54, from: -5.7, to: 5.68, duration: 8 }],
  spikes: [
    { x: -3.32, y: -2.08, angle: 90, scale: 0.8 },
    { x: 3.38, y: -2.08, angle: 90, scale: 0.8 },
    // Hanging under the button's plank, point down.
    { x: -0.646, y: 1.482, angle: -90, scale: 0.8 },
    // Out of the left and right walls (Peak prefab).
    { x: -6.066, y: 1.09, angle: 0, scale: 0.8 },
    { x: 6.03, y: 1.09, angle: 180, scale: 0.8 },
  ],
  keys: [
    { x: -5.8, y: 2.234 },
    { x: 6.151, y: 0.03 },
  ],
  door: DOOR,
  buttons: [{ x: -0.691, y: 4.621, action: 'openDoor' }],
  boy: BOY_START,
};
