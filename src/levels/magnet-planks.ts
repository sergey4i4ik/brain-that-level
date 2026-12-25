import { BOY_START, decorMoved, prefab, ROOM_DECOR } from './common';
import type { LevelLayout } from './layout';

/**
 * Level54.unity: no door. The whole floor is spikes, which only sink for good when the lever on
 * the right is pulled. Five loose planks lie on the shelves on either side; the magnet in the
 * middle (driven from the joystick on the left shelf) can carry them over.
 */
export const magnetPlanks: LevelLayout = {
  woods: [
    ...decorMoved({
      1: { x: 7.21, y: -0.09 }, // wood_15
      2: { x: -3.09, y: 2.96 }, // wood_16
      5: { x: -6.33 }, // wood_26
      6: { x: 6.6, y: 1.99 }, // wood_35
      7: { x: -7.08, y: 0.16, angle: 8.5 }, // wood_14
      8: { x: 3.11 }, // wood_1
      9: { x: -2.56 }, // wood_2
    }),
    // Two more big wood_6 in the grass.
    ['wood_6', { ...ROOM_DECOR[14][1], x: 0.83 }],
    ['wood_6', { ...ROOM_DECOR[14][1], x: 0.51 }],
    prefab('wood_25', 6.56, 0.059999973),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_21', -7.1526, 0.01, { scale: [1.835645, 1.5] }),
    prefab('wood_4', -6.511365, 1.52),
    prefab('wood_11', 6.48, 1.65),
  ],
  frame: {
    rightWall: [7.19, 2.098, 1.58, 4.1625185],
    leftWall: [-7.18, 2.1415, 1.45, 4.1593328],
  },
  // Twenty-four spikes 0.55 apart along the floor, still until the lever (autoStart off).
  spikes: Array.from({ length: 24 }, (_, i) => ({ x: -5.497 + i * 0.55, y: -2.08, angle: 90, scale: 0.8, hiding: { auto: false } })),
  switchers: [{ x: 6.115, y: 0.71, mirror: true, action: 'hidePeaks' }],
  crates: [
    { x: -5.5799994, y: 2.31 },
    { x: 5.4199996, y: 2.35 },
    { x: -4.67, y: -1.231 },
    { x: -5.52, y: 1.9299998 },
    { x: 5.51, y: 1.99 },
  ].map((c) => ({ ...c, plank: { scaleX: 1.1 } })),
  // Track parent scaled 3.5: Line 3.4 x 3.5, groove 3.3 x 3.5.
  magnet: { x: 0, y: 3.184, track: { w: 11.9, groove: 11.55 }, fullTime: 14, joystick: { x: -6.19, y: 0.517 }, panel: { x: 5.1, y: -0.55 } },
  boy: BOY_START,
};
