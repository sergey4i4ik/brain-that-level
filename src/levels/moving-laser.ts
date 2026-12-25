import { BOY_START, DOOR, prefab, ROOM_DECOR } from './common';
import type { LevelLayout } from './layout';

/**
 * Level29.unity: a laser hanging from the ceiling shoots straight down and travels the whole
 * room back and forth (6 s each way), switching off for a moment at each end (Level29.cs). One
 * key on the right, the button in the middle.
 */
export const movingLaser: LevelLayout = {
  rock: {
    seed: 29,
    stones: [
      [-5.31, 0.42, 0.18], [-4.13, 0.15, 0.06], [-2.19, 0.16, 0.08], [-0.91, 0.3, 0.12], [1.93, 0.13, 0.06],
      [3.36, 0.28, 0.13], [3.58, 0.18, 0.09], [5.18, 0.36, 0.14], [5.43, 0.19, 0.09], [7.19, 0.17, 0.08],
    ],
    hollows: [[-3.27, 0.55, 0.11], [1.09, 0.66, 0.1]],
  },
  branches: [
    ['branch-low', { x: -6.78, y: 0.06, scale: 0.68, flip: true }],
    ['branch-low', { x: -3.55, y: 3.6, scale: 1.06 }],
    ['branch', { x: -0.32, y: 3.6, scale: 0.92, flip: true }],
    ['roots', { x: 2.25, y: 3.59, scale: 1.05 }],
    ['branch-small', { x: 5.51, y: 3.6, scale: 0.93, flip: true }],
    ['branch-low', { x: 6.79, y: -0.43, flip: true }],
    ['branch-low', { x: -6.56, y: 2.71, scale: 0.9, flip: true, angle: 20 }],
    ['branch-small', { x: 6.54, y: 1.66, flip: true, angle: -45 }],
    ['branch-low', { x: -6.56, y: 1.51, flip: true, angle: 29 }],
  ],
  woods: [
    ...ROOM_DECOR,
    prefab('wood_13', -7.77, -1.87),
    prefab('wood_22', -7.44, -2.28, { scale: [1.460385, 2.23] }),
    prefab('wood_21', -7.474, 0.12, { scale: [1.5252643, 1.5] }),
    prefab('wood_21', 7.3, -0.37),
    prefab('wood_40', 4.84, -1.23),
    prefab('wood_4', -3.0306, -0.79, { scale: [1.699458, 1.5] }),
    prefab('wood_18', 1.1525, -0.752, { scale: [2.8002841, 1.5] }),
    prefab('wood_19', -3.3407, 1.05, { scale: [1.297989, 1.5] }),
    prefab('wood_32', 4.26, 1.32, { scale: [1.7965758, 1.5] }),
    prefab('wood_11', 0.674, 1.01, { scale: [1.5351, 1.5] }),
  ],
  // Starts at LazerStartPosition, travels to LazerEndPosition and back.
  lasers: [{ x: 5.71, y: 3.463, angle: 180, sweep: { to: -5.73, duration: 6 } }],
  keys: [{ x: 6, y: 2.51 }],
  door: { ...DOOR, x: 6.03 },
  // Button.prefab with Top / Bottom moved to its root: 2.29 higher in prefab terms.
  buttons: [{ x: 0.773, y: 1.323 + 2.29, action: 'openDoor' }],
  boy: BOY_START,
};
