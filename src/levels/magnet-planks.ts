import { BOY_START, decorMoved, prefab, ROOM_DECOR } from './common';
import type { LevelLayout } from './layout';

/**
 * Level54.unity: no door. The whole floor is spikes, which only sink for good when the lever on
 * the right is pulled. Five loose planks lie on the shelves on either side; the magnet in the
 * middle (driven from the joystick on the left shelf) can carry them over.
 */
export const magnetPlanks: LevelLayout = {
  rock: {
    seed: 54,
  },
  branches: [
    ['branch-small', { x: -7.08, y: -0.05 }],
    ['vines', { x: -3.09, y: 3.59, scale: 1.08 }],
    ['branch', { x: -0.32, y: 3.6, scale: 0.56 }],
    ['roots', { x: 2.25, y: 3.59, scale: 0.94 }],
    ['twig', { x: 5.51, y: 3.59, flip: true }],
    ['branch-low', { x: 6.8, y: -0.01, flip: true }],
    ['twig-5', { x: -6.56, y: 3.12, scale: 0.93, angle: 36 }],
    ['vines-5', { x: 6.54, y: 2.81, scale: 0.78, flip: true, angle: -9 }],
  ],
  woods: [
    ...decorMoved({
      0: { x: 3.11 }, // wood_1
      1: { x: -2.56 }, // wood_2
    }),
    // Two more big wood_6 in the grass.
    ['wood_6', { ...ROOM_DECOR[6][1], x: 0.83 }],
    ['wood_6', { ...ROOM_DECOR[6][1], x: 0.51 }],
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
  // Track parent scaled 3.5: Line 3.4 x 3.5, groove 3.3 x 3.5. As fast as in magnet-boxes (Unity: 14 s,
  // too slow: the owner's choice). The panel over the arrows, as in the other magnet levels.
  magnet: { x: 0, y: 3.184, track: { w: 11.9, groove: 11.55 }, fullTime: 12.3, joystick: { x: -6.19, y: 0.517 }, panel: { x: -5.1, y: -0.55 } },
  boy: BOY_START,
};
