import { BOY_START, decorMoved, DOOR, prefab, ROOM_DECOR } from './common';
import type { LevelLayout } from './layout';

/**
 * Level43.unity (multiBoys Sync): two boys obey the same controls, one at the start and one
 * past the wall standing up in the middle of the room. Five keys, then the button on the high
 * left shelf; spikes sink into the floor and shoot back up.
 */
export const boysAndWall: LevelLayout = {
  rock: {
    seed: 43,
    stones: [
      [-5.38, 0.14, 0.06], [-3.19, 0.31, 0.15], [-2.99, 0.1, 0.05], [-1.8, 0.16, 0.07], [-0.52, 0.12, 0.05],
      [2.85, 0.29, 0.13], [5.62, 0.15, 0.07], [7.22, 0.15, 0.06],
    ],
    hollows: [[0.92, 0.58, 0.11]],
  },
  branches: [
    ['branch', { x: -3.55, y: 3.6, scale: 0.95, flip: true }],
    ['branch-small', { x: -0.89, y: 3.6, scale: 0.93, flip: true }],
    ['branch-small', { x: 2.25, y: 3.6, scale: 0.93, flip: true }],
    ['roots', { x: 5.51, y: 3.59, scale: 0.95 }],
    ['branch-low', { x: 6.79, y: -0.44, scale: 1.05, flip: true }],
    ['branch-low', { x: -6.56, y: 2.71, scale: 1.05, flip: true, angle: 33 }],
    ['branch-low', { x: -6.56, y: 1.51, scale: 1.03, flip: true, angle: 33 }],
    ['branch-low', { x: 6.54, y: 1.2, scale: 0.92, angle: -19 }],
  ],
  woods: [
    ...decorMoved({
      0: { x: 3.36 }, // wood_1
      3: { x: 3.81 }, // wood_6
    }),
    // A second wood_2 in the grass.
    ['wood_2', { ...ROOM_DECOR[1][1], x: 0.46 }],
    // The wall in the middle: wood_21 stood on end, three times as long.
    prefab('wood_21', 0, -0.26, { scale: [3, 1.5000001], angle: 90 }),
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_40', 0.3381018, -1.0805352),
    prefab('wood_40', -0.39, 1.79),
    prefab('wood_30', 2.0365582, 0.36936674),
    prefab('wood_32', -3.7009106, -1.0598223),
    prefab('wood_27', -1.6089092, 0.24508943),
    prefab('wood_40', 3.7971532, 1.6742784),
    prefab('wood_42', -4.99, 0.1),
    prefab('wood_42', 0.98, 1.83),
    prefab('wood_19', -3.43, 1.8),
  ],
  spikes: [-3.94, -1.25, 2.25, 4.97].map((x) => ({ x, y: -2.11, angle: 90, scale: 0.8, hiding: {} })),
  keys: [
    { x: 4.01, y: 3.14 },
    { x: 0.64, y: 3 },
    { x: -0.41, y: 3.14 },
    { x: -6.16, y: 0.74 },
    { x: 5.91, y: 0.16 },
  ],
  door: { ...DOOR, allButtons: true },
  // Button.prefab with Top / Bottom moved to its root: 2.29 higher in prefab terms.
  buttons: [{ x: -3.43, y: 2.146 + 2.29, action: 'openDoor' }],
  boy: BOY_START,
  moreBoys: [{ x: 0.53, y: -1.89 }],
};
