import { BOY_START, DOOR, grass, prefab, START_AND_EXIT } from './common';
import { later } from './keyCounter';
import type { LevelApi, LevelLayout } from './layout';

/** The lever turns the light on the bomb for this long (s): with no bomb there, nobody is left shut in above it. */
const LIGHT_S = 5;
function light(lv: LevelApi) {
  lv.mirrors[0].turn();
  later(lv.scene, LIGHT_S, () => lv.beams[0].on && lv.mirrors[0].turn());
}

/**
 * New (not from Unity): wind, laser and bomb. The bomb is on a shelf in an arrow's way. Left in the wind, the cold bomb hangs under the lid of
 * stones and waits for the light; the laser on the floor shuts the way to the door, and its mirror
 * sends the light the wrong way. The lever for it is up by the pillar, up two planks and
 * past an arrow at each. The blast lets the key down and stops the fan and the laser; nobody can pick the key up, it
 * has to be pushed to the door.
 */
export const bombThroughBeam: LevelLayout = {
  controls: { special: true },
  bombs: [{ x: -2.36, y: 1.87, cold: true, fuse: 0.8 }],
  fans: [{ x: -0.9, y: -2.465, blows: 'up', mouth: 1, reach: 3.5 }],
  beams: [{ x: 3.2, y: -2.35, angle: 0 }],
  mirrors: [{ x: 3.2, y: 1.06, angle: 45, rod: 'ceiling' }],
  switchers: [{ x: 0.27, y: 2.18, autoOff: LIGHT_S, action: light }],
  arrowGuns: [
    // Down past the end of the lever's shelf, and down on the first plank.
    { x: 1.2, y: 3.45, vertical: true, start: 1, reload: 1.6 },
    { x: 2.3, y: 3.45, vertical: true, start: 1.8, reload: 1.6 },
    { x: -6.3559, y: 2.28, start: 1.5, reload: 2 },
  ],
  shurikens: [
    { x: 4.5, y: -1.65, move: { from: -1.65, to: 0.2, duration: 1.8, vertical: true } },
  ],
  extraFrame: [[-1.7, 2.4, 0.3, 2.3], [-0.1, 2.4, 0.3, 2.3]],
  cracked: [{ x: -0.9, y: 1.47, w: 1.3, h: 0.42, action: (lv) => { lv.fans[0].set(false); lv.beams[0].off(); } }],
  looseKeys: [{ x: -0.9, y: 1.95, angle: 45, lostLeftOf: -5.3 }],
  door: DOOR,
  boy: BOY_START,
  woods: [
    ...grass([2, -3.7], [4, -2.4], [1, 1.5], [5, 2.6], [3, 4.8], [6, 7]),
    ...START_AND_EXIT,
    prefab('wood_27', 2.3, -1.15, { look: 'wood_30' }),
    prefab('wood_27', 1.2, 0.25),
    prefab('wood_40', 0.55, 1.6, { scale: [2.45, 1.5], look: 'wood_42' }),
    // Up to the bomb.
    prefab('wood_27', -4.59, -0.71, { scale: [0.86, 1.5], look: 'wood_42', flipX: true }),
    prefab('wood_27', -3.86, 0.43, { scale: [0.86, 1.5] }),
    prefab('wood_40', -2.36, 1.5, { scale: [3, 1.5], look: 'wood_32' }),
  ],
  rock: {
    seed: 98,
    stones: [[-5.6, 0.26, 0.12], [-3.0, 0.16, 0.07], [7.2, 0.2, 0.09]],
    hollows: [[-5.0, 0.5, 0.09]],
  },
  branches: [
    ['twig-2', { x: -3.4, y: 3.6, scale: 0.85 }],
    ['roots-3', { x: 4.0, y: 3.59, scale: 0.9 }],
    ['branch', { x: 5.7, y: 3.6, scale: 0.85 }],
    ['twig-4', { x: -6.56, y: 1.9, scale: 1, flip: true, angle: 25 }],
    ['vines-5', { x: 6.54, y: 1.9, scale: 1.05, flip: true, angle: -10 }],
    ['vines-4', { x: -7, y: 0.05, scale: 0.67, flip: true }],
    ['branch-small', { x: 7.2, y: -0.42, scale: 0.8 }],
  ],
};
