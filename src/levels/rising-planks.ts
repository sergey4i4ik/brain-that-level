import { BOY_START, decorMoved, prefab, type Wood } from './common';
import type { LevelLayout } from './layout';
import type { SpikePlacement } from '../objects/Spike';

// PeakWall, PeakWall (1), PeakWall (2): 3.47 / 6.91 apart, 0.1 down. A plank stood on end
// (wood_21 turned 90°) with spikes on both sides and one on top.
const WALLS = [0, 3.47, 6.91];
const wallWood = (gx: number): Wood => prefab('wood_21', gx - 3.2378, -0.8, { scale: [1.7739708, 2.4759], angle: 90 });
const wallSpikes = (gx: number): SpikePlacement[] => [
  // Peak at localScale.x -0.8: pointing left.
  ...[-0.59009993, -1.75, 0.6499].map((y) => ({ x: gx - 3.85, y: y - 0.1, angle: 180, scale: 0.8 })),
  ...[-1.1459999, -1.8].map((y) => ({ x: gx - 2.7, y: y - 0.1, scale: 0.8 })),
  // PeakV on top, pointing up.
  { x: gx - 3.256, y: 1.4619 - 0.1, angle: 90, scale: 0.8 },
];
// TopPeaks (and (1)-(3), 3.38 / 6.86 / 10.24 to the right): PeakV mirrored, hanging from the
// ceiling pointing down.
const TOPS = [0, 3.38, 6.86, 10.24].flatMap((gx) => [-5.415, -4.901, -4.38].map((x) => ({ x: gx + x, y: 3.15, angle: -90, scale: 0.8 })));

/**
 * Level36.unity: no door. Four planks on the floor rise to the top once the boy lands on one
 * (wood_27_floating: vertical, startOnCollision, oneWay, 1.3 s). Between them stand planks on
 * end bristling with spikes, and spikes hang from the ceiling: he has to ride each one up and
 * jump across at the right moment. The right wall is low, so the way out is at the top right,
 * past a spike in the floor and one in the ceiling that sink and shoot back up.
 */
export const risingPlanks: LevelLayout = {
  frame: {
    ceil: [0.1093, 3.9118, 19.285393, 0.8198654],
    rightWall: [7.19, -1.72, 1.58, 4.3082247],
  },
  // The wall over the way out.
  extraFrame: [[7.5007, 3.113, 2.4414897, 1.6515989]],
  rock: {
    seed: 36,
    stones: [
      [-4.55, 0.17, 0.09], [-4.34, 0.3, 0.15], [-1.42, 0.37, 0.15], [-1.18, 0.14, 0.07], [0.81, 0.14, 0.06],
      [3, 0.13, 0.05], [5.06, 0.16, 0.08],
    ],
    hollows: [[-4.98, 0.6, 0.12], [-2.11, 0.65, 0.1]],
  },
  branches: [
    ['branch-low', { x: -6.74, y: 0.06, scale: 0.71, flip: true }],
    ['branch-low', { x: -2.86, y: 3.6, scale: 1.04 }],
    ['twig', { x: -0.52, y: 3.58, scale: 0.95 }],
    ['roots', { x: 3.36, y: 3.58, scale: 1.07, flip: true }],
    ['branch-small', { x: 6.96, y: 3.6, scale: 0.91, flip: true }],
    ['branch-low', { x: -6.56, y: 3.03, scale: 0.92, flip: true, angle: 20 }],
    ['branch-low', { x: -6.56, y: 1.92, flip: true, angle: 31 }],
    ['branch-low', { x: 6.54, y: -0.73, scale: 1.08, angle: -24 }],
  ],
  woods: [
    ...decorMoved(
      {
        0: { x: 2.58 }, // wood_1
        1: { x: -2.72 }, // wood_2
        2: { x: -5.49 }, // wood_3
        3: { x: 1.25 }, // wood_6
        4: { x: -0.29 }, // wood_7
        5: { x: -0.92 }, // wood_8
        6: { x: 4.78 }, // wood_6, the big one
      },
    ),
    ...WALLS.map(wallWood),
    prefab('wood_4', 7.62, 2.3779998),
    prefab('wood_11', 7.608, 0.535),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_21', -7.5, 0.12),
  ],
  floating: [-4.97, -1.48, 1.97, 5.38].map((x) => ({
    x,
    y: -1.757,
    vertical: true,
    from: -1.77,
    to: 2.45,
    duration: 1.3,
    autoStart: false,
    startOnLanding: true,
    oneWay: true,
  })),
  spikes: [
    { x: -6.072, y: 1.1362002, scale: 0.8 },
    ...WALLS.flatMap(wallSpikes),
    ...TOPS,
    // PeakVHidding: pointing up, sinking; and with rotate, hanging and going up.
    { x: 6.836, y: 1.023, angle: 90, scale: 0.8, hiding: {} },
    { x: 6.856, y: 1.85, angle: -90, scale: 0.8, hiding: { sink: 'up' } },
  ],
  boy: BOY_START,
};
