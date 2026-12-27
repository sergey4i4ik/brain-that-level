import { BOY_START, DOOR, grass, prefab, spikesDown, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * New (not from Unity): the wind holds a box with a mirror up in a beam. The box is light: pushed off
 * the plank and onto the second grate, it floats up to the light and turns it to the eye over it. The
 * boy must not follow it onto the grate: the same light is waiting for him.
 */
export const floatingMirror: LevelLayout = {
  fans: [
    { x: -4.4, y: -2.465, blows: 'up', mouth: 0.95, reach: 4.6 },
    { x: 2.0, y: -2.465, blows: 'up', mouth: 1.2, reach: 3.4 },
  ],
  beams: [{ x: 6.3, y: 1.2, angle: 90 }],
  receivers: [{ x: 2.0, y: 3.37, angle: 180, action: (lv) => { lv.beams[0].off(); lv.fans[1].set(false); lv.openDoor(); } }],
  crates: [{ x: -1.6, y: 0.44, mirror: true, noRotate: true, light: true }],
  extraFrame: [[-0.2, 2.35, 0.3, 2.4]],
  spikes: spikesDown(-4.7, -4.1, 2),
  door: DOOR,
  boy: BOY_START,
  woods: [
    ...grass([2, -5.6], [4, -3.1], [1, -1.3], [5, 3.5], [3, 5], [6, 7]),
    ...START_AND_EXIT,
    prefab('wood_11', -1.9, -0.1, { look: 'wood_5', flipX: true }),
  ],
  rock: {
    seed: 91,
    stones: [[-2.2, 0.22, 0.1], [0.3, 0.16, 0.07], [4.3, 0.24, 0.11], [7.2, 0.2, 0.09]],
    hollows: [[-0.4, 0.62, 0.1]],
  },
  branches: [
    ['roots-1', { x: -2.4, y: 3.59, scale: 1 }],
    ['twig-2', { x: 0.7, y: 3.6, scale: 0.75 }],
    ['branch', { x: 5.2, y: 3.6, scale: 0.85 }],
    ['roots-6', { x: -6.56, y: 2, scale: 1.05, angle: 30 }],
    ['twig-6', { x: 6.54, y: 2.2, scale: 1, angle: -20 }],
    ['vines-1', { x: -7, y: 0.05, scale: 0.75 }],
    ['branch-small', { x: 7.2, y: -0.42, scale: 0.8 }],
  ],
};
