import { BOY_START, prefab, ROOM_DECOR, roomDecor, type Wood } from './common';
import type { LevelLayout } from './layout';

const R2 = 22;
const R2S = R2 + 0.01; // Sticks (1)

// The second room's arrival points: [x, y] (their Teleport scripts are off: they send nowhere).
const ARRIVALS: [number, number][] = [
  [-5.52, 2.46], // 9: Teleport (2)
  [-2.8, 2.46], // 10: Teleport (3)
  [0, 2.46], // 11: Teleport (4)
  [2.8, 2.46], // 12: Teleport (5)
  [-4.3, 1], // 13: Teleport (7)
  [-1.5, 1], // 14: Teleport (8)
  [1.5, 1], // 15: Teleport (9)
  [4.3, 1], // 16: Teleport (10)
  [6.741, 2.107], // 17: Teleport End, by the way out
];

// Spikes along the second room's floor (four Peaks groups) and their x in each.
const PEAKS: [number, number[]][] = [
  [-4.79, [-1.303, -0.703, -0.103, 0.497, 1.097]],
  [-0.68, [-1.303, -0.703, -0.103]],
  [2.1, [-1.303, -0.703, -0.103]],
  [4.91, [-1.303, -0.703, -0.103, 0.497, 1.097]],
];

const deco = (i: number, x: number, y: number, more: Partial<Wood[1]> = {}): Wood => [ROOM_DECOR[i][0], { ...ROOM_DECOR[i][1], x, y, ...more }];

/**
 * Level78.unity (MultiLevel): nine teleports in the first room, each to a different spot in the
 * second, most of them over spikes or into shurikens. Only "Teleport Start" (on the right of the
 * upper row) lands by the way out of the second room, on its right.
 */
export const nineTeleports: LevelLayout = {
  frame: {
    floor: [-0.7087, -3.34, 17.548775, 1.75],
    ceil: [0.02, 4.0788, 16.02, 1.1539108],
    rightWall: [7.19, 0.7425, 1.58, 6.873236],
    rightOver: null,
    finishWall: [R2 + 9.16, 0.02, 1.11, 8.4],
  },
  rooms: [
    {
      x: R2,
      frame: {
        floor: [0.8999, -3.34, 17.658287, 1.75],
        ceil: [0.02, 4.0788, 16.02, 1.1539108],
        leftWall: [-7.18, 0.7604, 1.45, 6.9217396],
        rightWall: null,
        startWall: null,
        leftOver: null,
        finishWall: null,
      },
    },
  ],
  woods: [
    ...roomDecor(0, {
      0: { x: 2.07 },
      1: { x: 7.06, y: -1.58, angle: 35.9 },
      6: { x: 6.49, y: 0.88 },
      7: { x: -7.13, y: 2.02, angle: 26.7 },
      8: { x: 3.49 },
      10: { x: -5.04 },
      11: { x: 3.87 },
      13: { x: 0.86 },
    }),
    deco(0, R2S + 1.29, 3.44),
    deco(1, R2S + 6.23, 0.03, { angle: 98.9 }),
    deco(2, R2S - 3.55, 2.94),
    deco(3, R2S + 4.89, 3.36),
    deco(4, R2S - 1.3, 3.58),
    deco(5, R2S - 6.77, 3.44),
    deco(7, R2S - 7.13, 2.02, { angle: 26.7 }),
    deco(6, R2S - 6.53, -1.04, { flipY: true }),
    ...roomDecor(R2, { 0: null, 1: null, 2: null, 3: null, 4: null, 5: null, 6: null, 7: null, 8: { x: 2.79 }, 9: { x: -0.27 }, 10: { x: -2.83 }, 11: { x: 4.25 }, 12: { x: 0.06 }, 13: { x: -5.32 }, 14: { x: 5.81 } }),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_21', -7.6351, 0.12, { scale: [1.3694999, 1.5] }),
    prefab('wood_21', -4.1767, 0.91, { scale: [1.7281554, 1.5] }),
    prefab('wood_21', 3.9334, 0.91, { scale: [1.8186179, 1.5] }),
    prefab('wood_18', 0.0005, 0.922, { scale: [1.2452493, 1.5] }),
    prefab('wood_40', -2.136904, -1.2113833),
    prefab('wood_42', -1.5058072, 0.07053208),
    prefab('wood_25', R2 + 7.23, 1.51, { flipX: true, flipY: true }),
  ],
  teleports: [
    { x: -5.15, y: 1.5, target: 13 },
    { x: -3.38, y: 1.5, target: 10 },
    { x: -0.044, y: 1.5, target: 14 },
    { x: 3.1, y: 1.5, target: 17 },
    { x: 5.02, y: 1.5, target: 12 },
    { x: -3.78, y: -2.025, target: 16 },
    { x: -0.68, y: -2.025, target: 11 },
    { x: 2.11, y: -2.025, target: 9 },
    { x: 5.23, y: -2.025, target: 15 },
    ...ARRIVALS.map(([x, y]) => ({ x: R2 + x, y })),
  ],
  spikes: PEAKS.flatMap(([gx, xs]) => xs.map((x) => ({ x: R2 + gx + x, y: -2.23 + 0.133, angle: 90, scale: 0.8 }))),
  shurikens: [-2.8, 2.8, 0].map((x) => ({ x: R2 + x, y: -1.21 })),
  boy: BOY_START,
};
