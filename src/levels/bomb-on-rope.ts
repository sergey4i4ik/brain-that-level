import { BOY_START, DOOR, grass, spikesUp, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * New (not from Unity): over the spikes on a rope with a lit bomb in the hands. The island before the
 * stones is a trap: too short to get away from the blast once he is down there with the bomb, and
 * the blast is larger here, so that a jump over it does not save him either.
 * The answer is to let go of the bomb in the swing and to stay on the rope until the stones are gone.
 */
export const bombOnRope: LevelLayout = {
  controls: { special: true },
  tube: { x: -4.7, y: 3.05 },
  bombs: [{ x: -4.7, y: 3.05, fuse: 10, blast: 1.9 }],
  ropes: [{ x: -2.0, length: 4.5 }],
  spikes: [...spikesUp(-3.2, 0.4, 7), ...spikesUp(4.95, 4.95, 1)],
  cracked: [{ x: 2.45, y: -1.565, w: 0.7, h: 1.8 }],
  extraFrame: [[2.45, 1.6, 0.7, 4.53]],
  door: DOOR,
  buttons: [{ x: 3.7, y: 0, action: 'openDoor' }],
  boy: BOY_START,
  woods: [...grass([2, -5.3], [4, -4.0], [5, 1.5], [6, 7]), ...START_AND_EXIT],
  rock: {
    seed: 90,
    stones: [[-5.7, 0.22, 0.1], [1.75, 0.16, 0.07], [2.85, 0.16, 0.07], [7.2, 0.2, 0.09]],
    hollows: [[0.95, 0.56, 0.09]],
  },
  branches: [
    ['branch-small', { x: -3.5, y: 3.6, scale: 0.9 }],
    ['roots-3', { x: 0.6, y: 3.59, scale: 0.9 }],
    ['branch-3', { x: 5.2, y: 3.6, scale: 0.85, flip: true }],
    ['twig-4', { x: -6.56, y: 2, scale: 1, flip: true, angle: 25 }],
    ['vines-5', { x: 6.54, y: 1.3, scale: 1.1, flip: true, angle: -10 }],
    ['roots-2', { x: -7.02, y: 0.03, scale: 1.1 }],
    ['twig-7', { x: 7.4, y: -0.44, scale: 0.9 }],
  ],
};
