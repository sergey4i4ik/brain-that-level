import { BOY_START, DOOR, grass, spikesUp, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * New (not from Unity): light burns through a rope. The box over the button hangs on one; the mirror
 * under the ceiling sends the light across it, once the box with the other mirror is pushed under.
 * The boy gets to it on a rope of his own.
 */
export const cutTheRope: LevelLayout = {
  ropes: [{ x: -3.7, length: 4.5 }],
  spikes: spikesUp(-4.75, -2.75, 5),
  beams: [{ x: 4.5, y: -2.07, angle: 90 }],
  mirrors: [{ x: 0.8, y: 2.5, angle: 45, rod: 'ceiling' }],
  crates: [
    { x: -0.4, y: -2.05, mirror: true, noRotate: true },
    { x: 2.7, y: 0.6, hung: true, noRotate: true },
  ],
  extraFrame: [[4.7, -2.1, 0.3, 0.73]],
  door: DOOR,
  buttons: [{ x: 2.7, y: 0, noBoy: true, action: (lv) => { lv.beams[0].off(); lv.openDoor(); } }],
  boy: BOY_START,
  woods: [...grass([4, -2.2], [1, -1.4], [5, 0.5], [3, 5.3], [6, 7]), ...START_AND_EXIT],
  rock: {
    seed: 92,
    stones: [[-5.6, 0.24, 0.11], [1.4, 0.18, 0.08], [3.8, 0.2, 0.09], [7.2, 0.2, 0.09]],
    hollows: [[0.1, 0.5, 0.08]],
  },
  branches: [
    ['vines-2', { x: -1.5, y: 3.59, scale: 1.05 }],
    ['branch-4', { x: 4.6, y: 3.62, scale: 0.95, flip: true, angle: 40 }],
    ['twig', { x: -6.0, y: 3.6, scale: 0.75 }],
    ['branch-5', { x: -6.56, y: 1.7, scale: 0.95, flip: true }],
    ['vines-5', { x: 6.54, y: 1.3, scale: 1.1, flip: true, angle: -10 }],
    ['vines-4', { x: -7, y: 0.05, scale: 0.67, flip: true }],
    ['branch-low', { x: 7.4, y: -0.42 }],
  ],
};
