import { BOY_START, decorMoved, prefab } from './common';
import type { LevelLayout } from './layout';

const FLOOR = -2.0600662;
const HIGH = 1.742;

/**
 * Level35.unity: no keys or buttons, a maze of thirteen teleports. Six on the floor, four on
 * the two long shelves, two on the middle one; each sends to another, and only the right chain
 * gets the boy to the last one, behind the door (it only receives), from where he walks out.
 */
export const teleportMaze: LevelLayout = {
  woods: [
    ...decorMoved({
      2: { x: -2.86, y: 3.63 }, // wood_16
      8: { x: 0.3 }, // wood_1
      9: { x: -4.27 }, // wood_2
      10: { x: -5.49 }, // wood_3
      11: { x: 5.78 }, // wood_6
      12: { x: -1.61 }, // wood_7
      13: { x: 1.05 }, // wood_8
      14: { x: 3.84 }, // wood_6, the big one
    }),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_18', -4.51, 1.17, { scale: [1.8972956, 1.5] }),
    prefab('wood_18', 4.3135, 1.17, { scale: [2.0258667, 1.5] }),
    prefab('wood_21', -0.14, 1.39),
  ],
  // Teleport .. Teleport (12) in order; target: index of the one it sends to (targetTeleport).
  teleports: [
    { x: -4.44, y: FLOOR, target: 11 },
    { x: -2.59, y: FLOOR, target: 10 },
    { x: -0.67, y: FLOOR, target: 1 },
    { x: 1.18, y: FLOOR, target: 12 },
    { x: 4.79, y: FLOOR, target: 7 },
    { x: 2.92, y: FLOOR, target: 9 },
    { x: 6.93, y: FLOOR },
    { x: -5.43, y: HIGH, target: 6 },
    { x: -3.59, y: HIGH, target: 2 },
    { x: 3.3699994, y: HIGH, target: 0 },
    { x: 5.3, y: HIGH, target: 3 },
    { x: -1.01, y: 1.98, target: 10 },
    { x: 0.72, y: 1.98, target: 5 },
  ],
  door: { x: 6.05, y: -1.462 },
  boy: BOY_START,
};
