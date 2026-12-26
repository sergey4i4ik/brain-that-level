import { BOY_START, DOOR, grass, spikesUp, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * New (not from Unity): ropes again. A thick wall stands in the way: only a good swing throws the
 * boy up onto it. The button is there, but the key hangs over the way out, at the far end of the
 * second rope's swing: over with it, and back to the wall.
 */
export const ropeOverWall: LevelLayout = {
  ropes: [
    { x: -2.7, length: 4.4 },
    { x: 3.7, length: 3.7 },
  ],
  extraFrame: [[0.9, -1.0, 1.6, 2.93]],
  spikes: [...spikesUp(-0.75, -0.25, 2), ...spikesUp(2.05, 4.45, 6)],
  keys: [{ x: 5.85, y: 1.35 }],
  door: DOOR,
  buttons: [{ x: 0.9, y: 0.465 + 2.465, action: 'openDoor' }],
  boy: BOY_START,
  woods: [...grass([2, -5.2], [1, -3.7], [4, -1.5], [3, 5.2], [6, 7]), ...START_AND_EXIT],
  rock: {
    seed: 83,
    stones: [[-5.6, 0.24, 0.11], [-4.3, 0.16, 0.07], [-1.15, 0.2, 0.09], [7.2, 0.2, 0.09]],
    hollows: [[-2.4, 0.62, 0.1]],
  },
  branches: [
    ['branch-3', { x: -5.7, y: 3.6, scale: 0.85 }],
    ['vines-9', { x: 0.6, y: 3.59, scale: 1.05 }],
    ['twig-1', { x: 5.9, y: 3.6, scale: 0.85, flip: true }],
    ['roots-6', { x: -6.56, y: 1.9, scale: 1.05, angle: 30 }],
    ['twig-3', { x: -6.56, y: 0.95, scale: 1, angle: 30 }],
    ['vines-4', { x: -7, y: 0.05, scale: 0.67, flip: true }],
    ['branch-low', { x: 7.4, y: -0.42 }],
  ],
};
