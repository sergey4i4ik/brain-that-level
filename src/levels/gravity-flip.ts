import { BOY_START, decorMoved, prefab, ROOM_DECOR } from './common';
import type { LevelLayout } from './layout';

/**
 * Level42.unity (canToggleBoyGravity): no door. The floor is four rows of spikes and four
 * shurikens spin high up: the special key turns the boy's gravity over, so he runs along the
 * ceiling, and back down past the last spike on the exit's shelf.
 */
export const gravityFlip: LevelLayout = {
  controls: { special: true },
  gravityToggle: true,
  woods: [
    ...decorMoved({
      6: { x: 6.6, y: 1.26 }, // wood_35
      8: { x: 3.95 }, // wood_1
      10: { x: -5.37 }, // wood_3
      11: { x: 4.25 }, // wood_6
      13: { x: 1.33 }, // wood_8
      14: { x: 5.49 }, // wood_6, the big one
    }),
    // A second wood_2 in the grass.
    ['wood_2', { ...ROOM_DECOR[9][1], x: 0.51 }],
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
  ],
  shurikens: [-2.29, 0.88, 4.1, -5.43].map((x) => ({ x, y: 2.43 })),
  spikes: [
    // Peak groups: three spikes 0.525 apart each.
    ...[-4.55, -1.18, 2.02, 5.97].flatMap((gx) => [0, 0.525, 1.06].map((dx) => ({ x: gx + dx, y: -2.09, angle: 90, scale: 0.8 }))),
    { x: 5.906, y: 0.145, angle: 90, scale: 0.8 },
  ],
  boy: BOY_START,
};
