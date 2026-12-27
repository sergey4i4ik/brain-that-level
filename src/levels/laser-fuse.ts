import { BOY_START, DOOR, grass, prefab } from './common';
import type { LevelLayout } from './layout';

/**
 * New (not from Unity): the first cold bomb, which only a laser sets off, and at once. There is just
 * one, up on the left: the way to it goes over the slanting plank to the right, up, and back left
 * past two shurikens. The beam runs along the floor to the stones; put down on the slanting plank,
 * the bomb rolls off it into the light, beside the stones. Behind them is the eye.
 */
export const laserFuse: LevelLayout = {
  controls: { special: true },
  bombs: [{ x: -6.05, y: 0.5, cold: true, fuse: 0 }],
  beams: [{ x: -2.65, y: -1.95, angle: -90 }],
  cracked: [{ x: 1.75, y: -1.565, w: 0.7, h: 1.8 }],
  receivers: [{ x: 4.15, y: -1.95, angle: 90, action: (lv) => { for (const b of lv.beams) b.off(); lv.openDoor(); } }],
  extraFrame: [[-3.2, -1.97, 1, 1], [1.75, 1.6, 0.7, 4.53], [4.4, -2.0, 0.5, 0.95]],
  shurikens: [
    { x: -2.13, y: 2.9, scale: 0.36, move: { from: 2.9, to: 0.45, duration: 1.6, vertical: true } },
    { x: -4.785, y: 0.2, scale: 0.36, move: { from: 2.7, to: -0.2, duration: 1.7, vertical: true } },
  ],
  door: DOOR,
  boy: BOY_START,
  woods: [
    ...grass([2, -5.2], [4, -4.2], [1, -1.6], [5, 0.8], [3, 5.2], [6, 7]),
    prefab('wood_13', -7.66, -1.87),
    // Longer than usual: the bomb lies on it. Ends short of the shuriken, which goes up and down past it.
    prefab('wood_21', -7.15, 0.12, { scale: [1.66, 1.5] }),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_4', -0.9, -0.8, { angle: -14 }),
    prefab('wood_40', 0.95, 0.25, { scale: [2.1, 1.5], look: 'wood_42' }),
    prefab('wood_27', -0.9, 1.3, { look: 'wood_30' }),
    prefab('wood_11', -3.43, 1.3, { scale: [0.67, 1.5], look: 'wood_32', flipX: true }),
  ],
  rock: {
    seed: 87,
    stones: [[-5.6, 0.24, 0.11], [-0.7, 0.18, 0.08], [2.8, 0.2, 0.09], [5.4, 0.2, 0.1], [7.2, 0.2, 0.09]],
    hollows: [[-0.1, 0.6, 0.09]],
  },
  branches: [
    ['branch-4', { x: -2.6, y: 3.62, scale: 0.95, angle: -40 }],
    ['vines-2', { x: 0.7, y: 3.59, scale: 1.05 }],
    ['roots', { x: 4.6, y: 3.59, scale: 0.85 }],
    ['branch-5', { x: -6.56, y: 1.8, scale: 0.9, flip: true }],
    ['vines-5', { x: 6.54, y: 1.4, scale: 1.05, flip: true, angle: -10 }],
    ['roots-2', { x: -7.02, y: 0.03, scale: 1.1 }],
    ['branch-low', { x: 7.4, y: -0.42 }],
  ],
};
