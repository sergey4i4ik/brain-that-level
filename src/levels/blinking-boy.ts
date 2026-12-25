import { BOY_START, DOOR, prefab, ROOM_DECOR, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

// Room decor with wood_3 moved.
const decor = ROOM_DECOR.map(([name, p]): (typeof ROOM_DECOR)[number] => [
  name,
  name === 'wood_3' ? { ...p, x: -4.32 } : p,
]);

/**
 * Level14.unity: the boy keeps vanishing (fades out for 2 s, back for 2 s). Six keys, spikes
 * on the floor, spikes sliding out of the walls and dropping from the ceiling; with every key,
 * the button on the high plank on the right opens the door.
 */
export const blinkingBoy: LevelLayout = {
  // The right wall a little lower; the ceiling thicker upwards, hiding the spikes that go up
  // into it (on tall screens the area above the room shows).
  frame: { ceil: [0.02, 4.3572, 16.02, 1.7107], rightWall: [7.19, 1.78, 1.58, 4.5] },
  rock: {
    seed: 14,
    stones: [
      [-4.25, 0.19, 0.09], [-3.96, 0.43, 0.18], [2.04, 0.16, 0.07], [4.5, 0.12, 0.05], [7.18, 0.11, 0.06],
    ],
    hollows: [[-1.39, 0.72, 0.1], [3.54, 0.61, 0.1]],
  },
  branches: [
    ['branch-small', { x: -6.68, y: 0.06, scale: 0.72 }],
    ['branch-low', { x: -3.55, y: 3.6, scale: 0.9, flip: true }],
    ['branch', { x: -0.32, y: 3.6, scale: 1.08, flip: true }],
    ['roots', { x: 2.25, y: 3.58, scale: 1.03, flip: true }],
    ['branch-small', { x: 5.51, y: 3.6, flip: true }],
    ['branch-small', { x: 6.79, y: -0.44, scale: 1.07 }],
    ['branch-low', { x: -6.56, y: 2.71, scale: 1.06, flip: true, angle: 26 }],
    ['branch-low', { x: 6.54, y: 0.59, scale: 0.56, angle: -20 }],
  ],
  woods: [
    ...decor,
    ...START_AND_EXIT.filter(([name]) => name !== 'wood_25'),
    prefab('wood_25', 6.25, -0.37),
    prefab('wood_36', 0, -2.12),
    prefab('wood_27', -1.74, -0.45),
    prefab('wood_32', -3.94, 0.68),
    prefab('wood_19', -1.19, 1.85),
    prefab('wood_4', 4.16, 1.97),
    prefab('wood_30', 1.41, 0.59),
  ],
  spikes: [
    ...[-2.98, 2.71, -5.16].map((x) => ({ x, y: -2.08, angle: 90, scale: 0.8 })),
    // PeakHidding: out of the left wall, pointing right; with rotate, out of the right wall.
    { x: -6.07, y: 1.86, scale: 0.8, hiding: { sink: 'left' } },
    { x: 6.02, y: 1.26, angle: 180, scale: 0.8, hiding: { sink: 'right' } },
    // PeakVHidding with rotate: hanging from the ceiling, pointing down.
    { x: -1.35, y: 3.118, angle: -90, scale: 0.8, hiding: { sink: 'up' } },
    { x: 3.59, y: 3.12, angle: -90, scale: 0.8, hiding: { sink: 'up' } },
  ],
  keys: [
    { x: -6.184, y: 0.605 },
    { x: -0.86, y: 2.5 },
    { x: 4.4, y: 2.53 },
    { x: 1.467, y: 1.212 },
    { x: -3.54, y: -1.55 },
    { x: 3.176, y: -1.427 },
  ],
  door: DOOR,
  buttons: [{ x: 5.64, y: 2.238, action: 'openDoor' }],
  blinkingBoy: true,
  boy: BOY_START,
};
