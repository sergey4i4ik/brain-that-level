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
  woods: [
    ...decorMoved(
      {
        0: { x: 3.36, y: 3.57 }, // wood_15
        1: { x: 6.34, y: -0.73 }, // wood_15, turned
        2: { x: -2.86, y: 3.63 }, // wood_16
        3: { x: 6.14, y: 3.25 }, // wood_43
        4: { x: 0.3, y: 3.49 }, // wood_26
        5: { x: -6.29, y: 3.03 }, // wood_26
        8: { x: 2.58 }, // wood_1
        9: { x: -2.72 }, // wood_2
        10: { x: -5.49 }, // wood_3
        11: { x: 1.25 }, // wood_6
        12: { x: -0.29 }, // wood_7
        13: { x: -0.92 }, // wood_8
        14: { x: 4.78 }, // wood_6, the big one
      },
      [6], // no wood_35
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
