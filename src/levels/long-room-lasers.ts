import { BOY_START, prefab } from './common';
import type { LevelLayout } from './layout';
import { WIDE_DECOR, WIDE_FRAME, WIDE_SCROLL } from './long-room';

// Ten planks going up and down between y 2.38 and -2.05 (3 s a run), each from its own height.
const DECKS: [number, number][] = [
  [-4.61, 1.1],
  [-2.65, -1.22],
  [-0.42, 1.88],
  [2.1, -1.59],
  [3.98, 0.98],
  [6.26, -1.49],
  [8.61, 1.75],
  [11.02, -1.09],
  [13.43, 1.18],
  [15.3, -1.47],
];

/**
 * Level51.unity (MovingLevel): the long room, two lasers across its whole length, one along the
 * floor and one under the ceiling. The way is over planks going up and down; at the far end a
 * lever switches the lasers off.
 */
export const longRoomLasers: LevelLayout = {
  scroll: WIDE_SCROLL,
  frame: WIDE_FRAME,
  woods: [
    ...WIDE_DECOR,
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_25', 17.74, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
  ],
  floating: DECKS.map(([x, y]) => ({ x, y, from: 2.38, to: -2.05, duration: 3, vertical: true })),
  lasers: [
    { x: -5.95, y: -2.3, angle: -90, width: 170 },
    { x: -6.416, y: 3.22, angle: -90, width: 170 },
  ],
  switchers: [{ x: 16.972, y: 0.28, mirror: true, action: 'disableLasers' }],
  boy: BOY_START,
};
