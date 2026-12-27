import { BOY_START, DOOR, grass, prefab, spikesUp, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * New (not from Unity): bombs again. The box stands on a pile of stones out of reach: blown up, they
 * let it down. It is the step up to the plank, where a second bomb frees the key from its stones, and
 * the button is.
 */
export const bombShelf: LevelLayout = {
  controls: { special: true },
  tube: { x: -4.7, y: 3.05 },
  bombs: [{ x: -4.7, y: 3.05, fuse: 9 }],
  cracked: [
    { x: 2.6, y: -1.365, w: 1.4, h: 2.2 },
    { x: -2.4, y: 0.093, w: 0.9, h: 0.9, hollow: true },
  ],
  crates: [{ x: 2.6, y: 0.13 }],
  keys: [{ x: -2.4, y: 0.093 }],
  door: DOOR,
  buttons: [{ x: -0.75, y: -0.363 + 2.465, action: 'openDoor' }],
  spikes: spikesUp(4.45, 5.05, 2),
  boy: BOY_START,
  woods: [
    ...grass([2, -3.4], [4, -1.9], [1, 0.4], [5, 1.45], [6, 7]),
    ...START_AND_EXIT,
    prefab('wood_11', -1.3, -0.5, { look: 'wood_25' }),
  ],
  rock: {
    seed: 85,
    stones: [[-5.6, 0.26, 0.12], [-2.6, 0.16, 0.07], [3.8, 0.2, 0.09], [7.2, 0.2, 0.09]],
    hollows: [[-0.7, 0.62, 0.1]],
  },
  branches: [
    ['branch-1', { x: -3.4, y: 3.6, scale: 0.8, angle: -30 }],
    ['roots-1', { x: 1.0, y: 3.59, scale: 1 }],
    ['branch', { x: 5.0, y: 3.6, scale: 0.85 }],
    ['twig-5', { x: -6.56, y: 2.2, scale: 1, angle: 25 }],
    ['branch-4', { x: 6.54, y: 1.6, scale: 0.9, flip: true, angle: -8 }],
    ['vines-1', { x: -7, y: 0.05, scale: 0.75 }],
    ['branch-low', { x: 7.4, y: -0.42 }],
  ],
};
