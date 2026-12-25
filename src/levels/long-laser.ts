import { BOY_START, prefab } from './common';
import type { LevelLayout } from './layout';
import { WIDE_DECOR, WIDE_FRAME, WIDE_SCROLL } from './long-room';

/**
 * Level65.unity (MovingLevel): the long room again, a laser along the floor and spikes hanging
 * from the ceiling all the way. A small plank glides the length of the room just over the laser (13 s a way);
 * at the far end a lever switches the laser off. No door: the way out is at the far right.
 */
export const longLaser: LevelLayout = {
  scroll: WIDE_SCROLL,
  frame: WIDE_FRAME,
  woods: [
    ...WIDE_DECOR.map(([n, p], i): (typeof WIDE_DECOR)[number] => [n, i === 2 ? { ...p, x: -3.2, y: 2.96 } : p]),
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_25', 17.81, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
  ],
  floating: [{ x: 1.112, y: -2.01, from: 15.86, to: -4.82, duration: 13, scale: [0.7254115, 0.97665] }],
  lasers: [{ x: -5.95, y: -2.3, angle: -90, width: 170 }],
  spikes: [-4.83, -2.1, 0.56, 3.49, 6.47, 10.01, 13.37].map((x) => ({ x, y: 3.12, angle: -90, scale: 0.8 })),
  switchers: [{ x: 16.972, y: 0.28, mirror: true, action: 'disableLasers' }],
  boy: BOY_START,
};
