import { BOY_START, DOOR, prefab, ROOM_DECOR, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * Level6.unity: a plank glides across the room; ride it to the keys by the walls (each under a
 * spike sticking out of the wall) and up to the button, which hangs a spike beneath its plank.
 */
export const glidingPlank: LevelLayout = {
  woods: [
    ...ROOM_DECOR,
    ...START_AND_EXIT,
    prefab('wood_36', 0, -2.12),
    prefab('wood_5', -0.81, 2, { flipX: true }),
    prefab('wood_42', 1.99, -0.74),
  ],
  // FloatingStartPosition / FloatingEndPosition, 8 s each way.
  floating: [{ x: -4.24, y: 0.54, from: -5.7, to: 5.68, duration: 8 }],
  spikes: [
    { x: -3.32, y: -2.08, angle: 90, scale: 0.8 },
    { x: 3.38, y: -2.08, angle: 90, scale: 0.8 },
    // Hanging under the button's plank, point down.
    { x: -0.646, y: 1.482, angle: -90, scale: 0.8 },
    // Out of the left and right walls (Peak prefab).
    { x: -6.066, y: 1.09, angle: 0, scale: 0.8 },
    { x: 6.03, y: 1.09, angle: 180, scale: 0.8 },
  ],
  keys: [
    { x: -5.8, y: 2.234 },
    { x: 6.151, y: 0.03 },
  ],
  door: DOOR,
  buttons: [{ x: -0.691, y: 4.621, action: 'openDoor' }],
  boy: BOY_START,
};
