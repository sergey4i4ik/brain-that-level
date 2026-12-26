import { BOY_START, DOOR, grass, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * New (not from Unity): rope, laser and bomb. The floor under the rope belongs to the laser. A cold
 * bomb let go of at the end of a swing falls through the light and lies by the stones; once they are
 * gone, the light gets to the eye.
 */
export const bombFromRope: LevelLayout = {
  controls: { special: true },
  tube: { x: -5.1, y: 3.05 },
  bombs: [{ x: -5.1, y: 3.05, cold: true }],
  ropes: [{ x: -0.9, length: 3.9 }],
  beams: [{ x: -2.65, y: -1.95, angle: -90 }],
  cracked: [{ x: 2.3, y: -1.565, w: 0.7, h: 1.8 }],
  receivers: [{ x: 4.05, y: -1.95, angle: 90, action: (lv) => { for (const b of lv.beams) b.off(); lv.openDoor(); } }],
  extraFrame: [[-3.2, -1.97, 1, 1], [2.3, 1.6, 0.7, 4.53], [4.3, -2.0, 0.5, 0.95]],
  door: DOOR,
  boy: BOY_START,
  woods: [...grass([2, -4.4], [4, -1.4], [5, 0.9], [1, 3.3], [3, 5.2], [6, 7]), ...START_AND_EXIT],
  rock: {
    seed: 99,
    stones: [[-5.6, 0.24, 0.11], [-0.6, 0.18, 0.08], [5.5, 0.2, 0.1], [7.2, 0.2, 0.09]],
    hollows: [[0.1, 0.6, 0.09]],
  },
  branches: [
    ['branch-4', { x: -3.6, y: 3.62, scale: 0.95, angle: -40 }],
    ['roots-1', { x: 0.7, y: 3.59, scale: 0.95 }],
    ['twig-1', { x: 5.6, y: 3.6, scale: 0.85, flip: true }],
    ['twig-3', { x: -6.56, y: 1.8, scale: 1.05, angle: 30 }],
    ['branch-5', { x: 6.54, y: 1.6, scale: 0.95 }],
    ['roots-2', { x: -7.02, y: 0.03, scale: 1.1 }],
    ['branch-low', { x: 7.4, y: -0.42 }],
  ],
};
