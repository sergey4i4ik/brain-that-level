import { BOY_START, prefab, ROOM_DECOR } from './common';
import type { LevelLayout } from './layout';

/**
 * Level66.unity (canBoyMultiJump): the boy can jump again in mid-air, as often as he likes. Lasers
 * run along the floor and under the ceiling, three shurikens hang across the middle, and five
 * keys float about (nothing needs them: there is no button). The lever by the exit switches the
 * lasers off. No door.
 */
export const multiJump: LevelLayout = {
  multiJump: true,
  woods: [
    ...ROOM_DECOR,
    prefab('wood_21', -7.4099, 0.12, { scale: [1.5869999, 1.5] }),
    prefab('wood_25', 6.866, -0.37, { scale: [1.5231934, 1.5] }),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
  ],
  lasers: [
    { x: -6.412, y: 3.28, angle: -90, width: 90 },
    { x: -5.95, y: -2.3, angle: -90, width: 100 },
  ],
  shurikens: [{ x: 0, y: 0 }, { x: -3.41, y: 0 }, { x: 3.5, y: 0 }],
  switchers: [{ x: 6.115, y: 0.257, mirror: true, action: 'disableLasers' }],
  keys: [
    { x: -6.141529, y: 0.55787027 },
    { x: -1.82, y: -1.08 },
    { x: -1.78, y: 1.94 },
    { x: 1.62, y: 1.8 },
    { x: 1.86, y: -1.08 },
  ],
  boy: BOY_START,
};
