import { BOY_START, DOOR, grass, prefab, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * New (not from Unity): a fan carries a bomb. The box is shut in over the column by a lid of stones:
 * only a bomb left in the wind gets up there. The stones fall onto the fan, which stops, and the box
 * comes down: pushed to the right, it is the step up to two planks, each with a key and an arrow
 * gun of its own. With both keys the button by the door works.
 */
export const bombLift: LevelLayout = {
  controls: { special: true },
  tube: { x: -4.7, y: 3.05 },
  bombs: [{ x: -4.7, y: 3.05, fuse: 6 }],
  fans: [{ x: -1.2, y: -2.465, blows: 'up', mouth: 1, reach: 3.45 }],
  extraFrame: [[-2.0, 2.4, 0.3, 2.3], [-0.4, 2.4, 0.3, 2.3]],
  cracked: [{ x: -1.2, y: 1.47, w: 1.3, h: 0.42, action: (lv) => lv.fans[0].set(false) }],
  crates: [{ x: -1.2, y: 2.08 }],
  door: DOOR,
  buttons: [{ x: 4.05, y: 0, action: 'openDoor' }],
  keys: [{ x: 3.45, y: 0.15 }, { x: 0.75, y: 1.5 }],
  arrowGuns: [
    { x: 3.45, y: 3.45, vertical: true, start: 1, reload: 1.4 },
    { x: -0.15, y: 1.6, start: 1.8, reload: 2.4 },
  ],
  boy: BOY_START,
  woods: [
    ...grass([2, -3.6], [4, -2.6], [1, 0.3], [5, 1.8], [6, 7]),
    ...START_AND_EXIT,
    prefab('wood_27', 3.1, -0.45, { scale: [1.85, 1.5], look: 'wood_32' }),
    prefab('wood_27', 1.15, 0.9, { scale: [1.75, 1.5] }),
  ],
  rock: {
    seed: 89,
    stones: [[-5.6, 0.26, 0.12], [-3.1, 0.16, 0.07], [2.1, 0.2, 0.09], [7.2, 0.2, 0.09]],
    hollows: [[1.1, 0.62, 0.09]],
  },
  branches: [
    ['twig-1', { x: -3.6, y: 3.6, scale: 0.75 }],
    ['branch-1', { x: 1.1, y: 3.6, scale: 0.85, angle: -30 }],
    ['vines-9', { x: 5.2, y: 3.59, scale: 1.05 }],
    ['twig-3', { x: -6.56, y: 2.1, scale: 1.05, angle: 30 }],
    ['branch-5', { x: 6.54, y: 1.6, scale: 0.95 }],
    ['vines-4', { x: -7, y: 0.05, scale: 0.67, flip: true }],
    ['branch-low', { x: 7.4, y: -0.42 }],
  ],
};
