import { BOY_START, prefab, ROOM_DECOR, type Wood } from './common';
import type { LevelLayout } from './layout';

// Room decor with a few pieces moved (Level25 against Level1).
const MOVED: Record<number, { x?: number; y?: number }> = {
  2: { x: -2.89 }, // wood_2
  3: { x: -5.3 }, // wood_3
  5: { x: -2.11 }, // wood_7
  7: { x: -0.11 }, // wood_6, the big one
};
const decor: Wood[] = [
  ...ROOM_DECOR.map(([name, p], i): Wood => [name, { ...p, ...MOVED[i] }]),
];
const SHELF = [1.21365, 1.5] as [number, number];

/**
 * Level25.unity: no door, keys or button. The right wall is lowered, so the way out is at the
 * top right; the boy climbs there over shelves past spikes (some sinking and shooting back up,
 * two sliding out of the walls) and six shurikens that fade away and come back, each on its
 * own timer.
 */
export const highExit: LevelLayout = {
  frame: {
    ceil: [0.4525, 3.86, 16.885, 0.71],
    leftWall: [-7.18, 1.8458, 1.45, 4.7508],
    rightWall: [7.1423, -2.0531, 1.6722, 4.1832],
  },
  // In the released game (not in the Unity scene we have) the right wall also stands above the
  // top-right ledge, from the ledge up to the ceiling: the way out is only between the ledges.
  extraFrame: [[7.186, 2.68, 1.585, 2.36]],
  rock: {
    seed: 25,
    stones: [
      [-6.2, 0.2, 0.08], [-3.36, 0.19, 0.09], [1.63, 0.38, 0.16], [1.89, 0.17, 0.09],
    ],
    hollows: [[-0.34, 0.64, 0.11], [5.36, 0.55, 0.1]],
  },
  branches: [
    ['twig', { x: -3.55, y: 3.59, scale: 1.06, flip: true }],
    ['twig', { x: 0.24, y: 3.59, scale: 0.92 }],
    ['branch-low', { x: 2.25, y: 3.6, flip: true }],
    ['branch-small', { x: 5.92, y: 3.6, scale: 1.08, flip: true }],
    ['branch-small', { x: 6.94, y: 1.46, scale: 1.04 }],
    ['twig', { x: -6.56, y: 3.12, scale: 0.49, angle: 20 }],
    ['branch-low', { x: -6.56, y: 1.1, scale: 1.09, flip: true, angle: 19 }],
  ],
  woods: [
    ...decor,
    prefab('wood_21', -7.6293, -0.63, { scale: [1.37505, 1.5] }),
    prefab('wood_25', 7.22, 0.05, { flipY: true }),
    prefab('wood_13', -7.5954, -2.27, { scale: [1.336104, 2.2] }),
    prefab('wood_5', 7.877, 1.513),
    prefab('wood_21', -4.57, -0.93),
    prefab('wood_21', -2.14, -0.57),
    prefab('wood_21', 3.13, -0.57, { scale: SHELF }),
    prefab('wood_21', 4.02, 1.53, { scale: SHELF }),
    prefab('wood_21', 1.31, 1.53, { scale: SHELF }),
    prefab('wood_21', -1.51, 1.53, { scale: SHELF }),
    prefab('wood_21', -4.32, 1.35, { scale: SHELF }),
    prefab('wood_21', 5.524, 0.9038, { scale: [0.728433, 1.5], angle: 90 }),
    prefab('wood_21', 0.54, -0.93),
    prefab('wood_40', 5.63, -1.626114),
    prefab('wood_42', -6.07, 0.09),
  ],
  spikes: [
    ...[
      [3.1, -0.14],
      [-1.91, -0.14],
      [-4.31, 1.88],
      [1.31, 2.02],
    ].map(([x, y]) => ({ x, y, angle: 90, scale: 0.8 })),
    // PeakVHidding: sinking into the floor and shooting back up.
    { x: -4.43, y: -2.1, angle: 90, scale: 0.8, hiding: {} },
    { x: 0.68, y: -2.1, angle: 90, scale: 0.8, hiding: {} },
    // PeakHidding: out of the right wall pointing left (rotate), and out of the left wall.
    { x: 5.926, y: -0.94, angle: 180, scale: 0.8, hiding: { sink: 'right' } },
    { x: -6.086, y: 2.04, scale: 0.8, hiding: { sink: 'left' } },
  ],
  // Lance with isHidding: each fades away after its startHideTime, gone 2 s, back for 2 s.
  shurikens: [
    { x: -2.05, y: -1.52, hiding: { start: 2 } },
    { x: 3.21, y: -1.52, hiding: { start: 3 } },
    { x: 0.62, y: 0.31, hiding: { start: 4 } },
    { x: -4.61, y: 0.21, hiding: { start: 5 } },
    { x: -1.5, y: 2.57, hiding: { start: 6 } },
    { x: 4.06, y: 2.6, hiding: { start: 7 } },
  ],
  boy: { ...BOY_START, y: -1.64 },
};
