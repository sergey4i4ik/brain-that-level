import { BOY_START, DOOR, prefab, ROOM_DECOR } from './common';
import type { LevelLayout } from './layout';

/**
 * Level24.unity: a spring (Jumper) on the floor, two spinning shurikens in the middle, spikes
 * on the floor and hanging under the ledge with the key, one sliding down from the ceiling.
 * The spring throws the boy up and can be pushed along.
 */
export const spring: LevelLayout = {
  rock: {
    seed: 24,
    stones: [
      [-5.38, 0.2, 0.09], [-4.24, 0.13, 0.06], [-2.15, 0.12, 0.06], [-0.4, 0.13, 0.05], [1.26, 0.16, 0.08],
      [2.63, 0.26, 0.12], [2.84, 0.19, 0.09], [4.83, 0.11, 0.06], [6.67, 0.36, 0.16],
    ],
    hollows: [[0.76, 0.67, 0.11]],
  },
  branches: [
    ['vines-9', { x: -6.87, y: 0.06, scale: 0.9, flip: true }],
    ['roots', { x: -4.37, y: 3.59, scale: 0.96, flip: true }],
    ['twig', { x: -0.32, y: 3.59, flip: true }],
    ['vines', { x: 0.95, y: 3.59, scale: 0.91 }],
    ['branch-small', { x: 5.51, y: 3.6, flip: true }],
    ['vines-1', { x: 6.79, y: -0.43, scale: 0.74, flip: true }],
    ['branch-low', { x: -6.56, y: 3.12, scale: 0.92, flip: true, angle: 21 }],
    ['twig-6', { x: -6.56, y: 1.1, scale: 1.12, flip: true, angle: 21 }],
  ],
  woods: [
    ...ROOM_DECOR,
    prefab('wood_25', 6.89, -0.3061, { scale: [1.5, 1.9674] }),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_18', 3.21216, 1.92),
    prefab('wood_5', -4.65, 1.79, { flipX: true }),
  ],
  jumpers: [{ x: 3.25, y: -2.24 }],
  shurikens: [
    { x: 0.97, y: 0.34 },
    { x: -1.24, y: 0.34 },
  ],
  spikes: [
    { x: -3.517, y: -2.088, angle: 90, scale: 0.8 },
    // Hanging under the ledge, pointing down.
    ...[3.99, 3.25, 2.46].map((x) => ({ x, y: x === 3.99 ? 1.406 : 1.396, angle: -90, scale: 0.8 })),
    // PeakVHidding with rotate: hanging from the ceiling, pointing down.
    { x: -2.87, y: 3.13, angle: -90, scale: 0.8, hiding: { sink: 'up' as const } },
  ],
  keys: [{ x: 3.3243074, y: 2.5566473 }],
  door: { ...DOOR, allButtons: true },
  // Button.prefab with Top / Bottom moved to its root: 2.29 higher in prefab terms.
  buttons: [{ x: -4.6813574, y: 2.1101315 + 2.29, action: 'openDoor' }],
  boy: BOY_START,
};
