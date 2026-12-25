import { BOY_START, DOOR, prefab, ROOM_DECOR, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * Level22.unity: seven keys scattered over small planks, among five shurikens that vanish and
 * come back at different times. With every key, the button on the top plank opens the door.
 */
export const vanishingShurikens: LevelLayout = {
  rock: {
    seed: 22,
    stones: [
      [-5.31, 0.15, 0.07], [-4.27, 0.12, 0.05], [-2.73, 0.2, 0.1], [-1.7, 0.42, 0.18], [-1.43, 0.16, 0.08],
      [1.36, 0.41, 0.18], [3.16, 0.31, 0.12], [4.94, 0.16, 0.07], [7.17, 0.15, 0.07],
    ],
    hollows: [[-3.32, 0.67, 0.1], [2.27, 0.7, 0.1]],
  },
  branches: [
    ['vines-3', { x: -3.55, y: 3.59, scale: 0.89, flip: true }],
    ['roots', { x: -1.62, y: 3.59, scale: 0.93, flip: true }],
    ['branch-small', { x: 2.25, y: 3.6, scale: 0.97 }],
    ['twig', { x: 5.51, y: 3.59, scale: 0.96, flip: true }],
    ['branch-low', { x: 6.79, y: -0.44, scale: 0.92, flip: true }],
    ['branch-5', { x: -6.56, y: 3.12, scale: 0.75, flip: true, angle: 16 }],
  ],
  woods: [
    ...ROOM_DECOR,
    ...START_AND_EXIT,
    prefab('wood_36', 0, -2.12),
    prefab('wood_19', 0.045, 1.87),
    prefab('wood_30', -1.91, -0.38),
    prefab('wood_32', 4.1, 0.53),
    prefab('wood_27', -4.04, 0.7),
    prefab('wood_4', 2.21, -0.73, { scale: [0.7, 1.5] }),
    prefab('wood_40', 2.456, 1.412),
  ],
  shurikens: [
    { x: -3.47, y: -1.14, hiding: {} },
    { x: 0.1, y: -0.49, hiding: { start: 4 } },
    { x: -5.25, y: 1.65, hiding: { start: 3 } },
    { x: 5.29, y: 1.49, hiding: { start: 6 } },
    { x: 3.9, y: -1.39, hiding: { start: 5 } },
  ],
  keys: [
    { x: 5.954, y: 0.03 },
    { x: -6.247, y: 0.613 },
    { x: 5.392, y: -2.022 },
    { x: -4.045, y: 1.995 },
    { x: 0.123, y: 2.902 },
    { x: 4.118, y: 1.39 },
    { x: -1.864, y: 0.548 },
  ],
  door: DOOR,
  // Button.prefab with Top / Bottom moved to its root: 2.29 higher in prefab terms.
  buttons: [{ x: 0, y: 2.23 + 2.29, action: 'openDoor' }],
  boy: BOY_START,
};
