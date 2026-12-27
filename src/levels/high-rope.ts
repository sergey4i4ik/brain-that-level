import { BOY_START, DOOR, grass, prefab, spikesUp, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * New (not from Unity): wind, rope and bomb. The rope is so short that only the column gets the boy up
 * to it, a lit bomb in his hands; it takes him over the spikes to the high plank, where the key is shut
 * in stones. Then up to it by the steps on the right.
 */
export const highRope: LevelLayout = {
  controls: { special: true },
  tube: { x: -5.6, y: 3.05 },
  bombs: [{ x: -5.6, y: 3.05, fuse: 11 }],
  fans: [{ x: -3.7, y: -2.465, blows: 'up', mouth: 0.95, reach: 5.2 }],
  ropes: [{ x: -1.8, length: 2.7 }],
  spikes: spikesUp(-2.6, 0.75, 7),
  cracked: [{ x: 4.2, y: 1.093, w: 0.9, h: 0.9, hollow: true }],
  keys: [{ x: 4.2, y: 1.093 }],
  door: DOOR,
  buttons: [{ x: 2.9, y: 0, action: 'openDoor' }],
  boy: BOY_START,
  woods: [
    ...grass([4, -4.6], [5, 1.6], [3, 4.0], [6, 7]),
    ...START_AND_EXIT,
    prefab('wood_11', 3.1, 0.5, { look: 'wood_25', flipX: true }),
    prefab('wood_27', 4.75, -1.2, { look: 'wood_32' }),
  ],
  rock: {
    seed: 97,
    stones: [[-5.7, 0.2, 0.1], [3.85, 0.18, 0.08], [7.2, 0.2, 0.09]],
    hollows: [[-5.0, 0.5, 0.09]],
  },
  branches: [
    ['branch-small', { x: -4.4, y: 3.6, scale: 0.85 }],
    ['vines', { x: 1.6, y: 3.59, scale: 0.85 }],
    ['branch-1', { x: 4.6, y: 3.6, scale: 0.8, angle: -30 }],
    ['twig-5', { x: -6.56, y: 1.7, scale: 1, angle: 25 }],
    ['roots-6', { x: 6.54, y: 1.9, scale: 1, flip: true, angle: -25 }],
    ['vines-1', { x: -7, y: 0.05, scale: 0.75 }],
    ['branch-low', { x: 7.4, y: -0.42 }],
  ],
};
