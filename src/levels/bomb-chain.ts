import { BOY_START, DOOR, grass, prefab, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * New (not from Unity): one bomb sets off the next. Two walls of stones, each with a laser too far
 * from it for one bomb: the first bomb is laid by the stones, the second one put into the light. The
 * fuse is too short to carry a lit one over, just long enough to run. The tube gives two new ones for
 * the second wall, up on the right, with the button behind it.
 */
const FUSE = 1.4;
// The long shelf on the right: its top.
const SHELF = 0.5;
export const bombChain: LevelLayout = {
  controls: { special: true },
  tube: { x: -4.9, y: 3.05 },
  bombs: [{ x: -5.1, y: 3.25, cold: true, fuse: FUSE }, { x: -4.72, y: 2.8, cold: true, fuse: FUSE }],
  beams: [{ x: -1.45, y: 3.4, angle: 180 }, { x: 1.2, y: 3.4, angle: 180 }],
  cracked: [{ x: 0.5, y: -1.565, w: 0.7, h: 1.8 }, { x: 3.8, y: 2.02, w: 0.6, h: 3.05 }],
  extraFrame: [[0.5, 1.6, 0.7, 4.53]],
  shurikens: [{ x: 4.6, y: -1.9, scale: 0.33, move: { from: -1.9, to: -0.45, duration: 1.4, vertical: true } }],
  door: DOOR,
  buttons: [{ x: 5.3, y: SHELF + 2.45, action: 'openDoor' }],
  boy: BOY_START,
  woods: [
    ...grass([4, -3.9], [1, -2.6], [5, 3.7], [3, 5.2], [6, 7]),
    ...START_AND_EXIT,
    prefab('wood_27', -1.7, -1.15, { look: 'wood_30' }),
    prefab('wood_40', 1.35, SHELF - 0.25, { scale: [2, 1.5], look: 'wood_42' }),
    prefab('wood_40', 2.1, -1.15, { scale: [1.7, 1.5] }),
    prefab('wood_11', 4.43, SHELF - 0.15, { scale: [1.945, 1.5], look: 'wood_25' }),
  ],
  rock: {
    seed: 93,
    stones: [[-2.1, 0.18, 0.08], [1.2, 0.18, 0.08], [3.4, 0.2, 0.09], [7.2, 0.2, 0.09]],
    hollows: [[-3.4, 0.6, 0.09]],
  },
  branches: [
    ['branch-2', { x: -0.7, y: 3.6, scale: 0.6 }],
    ['roots-4', { x: -2.9, y: 3.59, scale: 0.95 }],
    ['twig-1', { x: 5.4, y: 3.6, scale: 0.9, flip: true }],
    ['vines-3', { x: 2.4, y: 3.59, scale: 0.9 }],
    ['twig-5', { x: -6.56, y: 1.9, scale: 1.05, angle: 25 }],
    ['roots-6', { x: 6.54, y: 1.5, scale: 1.05, flip: true, angle: -25 }],
    ['roots-2', { x: -7.02, y: 0.03, scale: 1.1 }],
    ['twig-7', { x: 7.4, y: -0.44, scale: 0.9 }],
  ],
};
