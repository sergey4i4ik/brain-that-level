import { BOY_START, DOOR, grass, prefab } from './common';
import { later } from './keyCounter';
import type { LevelApi, LevelLayout } from './layout';

/** The lever starts the wind for this long (s): nobody is left pinned to the wall by it. */
const WIND_S = 4;
function blow(lv: LevelApi) {
  lv.fans[0].set(true);
  later(lv.scene, WIND_S, () => lv.fans[0].set(false));
}

/**
 * New (not from Unity): the wall has a hole too low for the boy, but not for a bomb. Put before the
 * fan on the plank, it is blown through once the lever starts the wind; behind the wall the stones
 * break under the box, which falls on the button hidden in them and opens both doors. The bomb is
 * on a shelf only to be reached off the top of the fan, past a shuriken and out of an arrow's way.
 */
export const bombSlot: LevelLayout = {
  controls: { special: true },
  bombs: [{ x: -4.0, y: 2.24, fuse: 12 }],
  fans: [{ x: -2.0, y: 0.7, blows: 'right', mouth: 0.75, reach: 4.8, off: true }],
  switchers: [{ x: -6.19, y: -0.2 + 1, autoOff: WIND_S, action: blow }],
  // As thick as an arrow is long: its tail must not stick out behind the wall as it leaves the gun.
  extraFrame: [[1.77, 2.2, 1.24, 2.7], [1.77, -0.1, 1.24, 0.7]],
  cracked: [{ x: 3.7, y: -1.5, w: 1.1, h: 1.93 }],
  crates: [{ x: 3.7, y: -0.14, noRotate: true }],
  shurikens: [{ x: -0.78, y: 2.6, move: { from: 2.6, to: 1.05, duration: 1.7, vertical: true } }],
  arrowGuns: [{ x: 1.05, y: 2.65, left: true, start: 1.5, reload: 2 }],
  sideDoor: { x: 1.4, y: -1.462 },
  door: DOOR,
  buttons: [{ x: 3.7, y: 0, noBoy: true, action: (lv) => { lv.openDoor(); lv.openSideDoor(); } }],
  boy: BOY_START,
  woods: [
    ...grass([2, -5.2], [4, -2.2], [1, -0.8], [5, 4.95], [6, 7]),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_21', -7.15, 0.12, { scale: [1.79, 1.5] }),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_11', -0.95, 0.107, { scale: [2.07, 1.5], look: 'wood_5' }),
    prefab('wood_27', -4.1, -1.1),
    prefab('wood_40', -4.0, 1.87, { scale: [3.5, 1.5], look: 'wood_32' }),
  ],
  rock: {
    seed: 94,
    stones: [[-5.7, 0.2, 0.1], [-3.0, 0.2, 0.09], [0.5, 0.18, 0.08], [5.3, 0.2, 0.1], [7.2, 0.2, 0.09]],
    hollows: [[-0.1, 0.6, 0.1]],
  },
  branches: [
    ['twig-2', { x: -2.6, y: 3.6, scale: 0.9 }],
    ['vines-9', { x: -4.6, y: 3.59, scale: 1 }],
    ['branch', { x: 4.6, y: 3.6, scale: 0.85 }],
    ['twig-3', { x: -6.56, y: 2.4, scale: 1.05, angle: 30 }],
    ['branch-4', { x: 6.54, y: 1.5, scale: 0.9, flip: true, angle: -8 }],
    ['vines-1', { x: -7, y: 0.05, scale: 0.75 }],
    ['branch-small', { x: 7.2, y: -0.42, scale: 0.8 }],
  ],
};
