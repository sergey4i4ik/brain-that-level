import { BOY_START, DOOR, grass, prefab, spikesUp } from './common';
import type { LevelLayout } from './layout';
import { WIDE_FRAME, WIDE_SCROLL } from './long-room';

/**
 * New (not from Unity): all the new things in one long room. A rope over the spikes; a bomb carried up
 * by the wind to the stones in the wall; a box with a mirror to push in the face of a beam; and a
 * last rope past a shuriken.
 */
export const allTogether: LevelLayout = {
  scroll: WIDE_SCROLL,
  frame: WIDE_FRAME,
  controls: { special: true },
  ropes: [{ x: -2.9, length: 4.5 }, { x: 12.95, length: 4.3 }],
  spikes: [...spikesUp(-4.1, -1.2, 6), ...spikesUp(11.9, 14.7, 6)],
  tube: { x: 0.7, y: 3.05 },
  bombs: [{ x: 0.7, y: 3.05, fuse: 6 }],
  fans: [{ x: 3.9, y: -2.465, blows: 'up', mouth: 1.1, reach: 4 }],
  cracked: [{ x: 5.0, y: 1.4, w: 0.6, h: 1.6 }],
  extraFrame: [[5.0, -0.93, 0.6, 3.07], [5.0, 2.87, 0.6, 1.35], [11.0, -2.1, 0.3, 0.73]],
  beams: [{ x: 10.8, y: -2.07, angle: 90 }],
  crates: [{ x: 7.1, y: -2.05, mirror: true, noRotate: true }],
  receivers: [{ x: 9.2, y: 3.37, angle: 180, action: (lv) => { lv.beams[0].off(); lv.openDoor(); } }],
  shurikens: [{ x: 14.9, y: 2.5, scale: 0.42 }],
  door: { x: 16.98, y: DOOR.y },
  boy: BOY_START,
  woods: [
    ...grass([2, -5.4], [4, -0.4], [1, 1.7], [5, 2.7], [3, 6.1], [0, 8.3], [4, 9.9], [5, 15.7], [6, 17.8]),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_25', 17.74, -0.37),
  ],
  rock: {
    seed: 100,
    stones: [[-5.7, 0.2, 0.1], [-0.7, 0.2, 0.09], [2.2, 0.16, 0.07], [6.3, 0.2, 0.09], [10.3, 0.2, 0.1], [16.2, 0.22, 0.1], [18, 0.2, 0.09]],
    hollows: [[1.3, 0.6, 0.1], [8.9, 0.6, 0.09]],
  },
  branches: [
    ['branch-3', { x: -5.6, y: 3.6, scale: 0.85 }],
    ['roots-1', { x: -0.7, y: 3.59, scale: 1 }],
    ['twig-2', { x: 2.4, y: 3.6, scale: 0.9 }],
    ['vines', { x: 7.4, y: 3.59, scale: 0.9 }],
    ['branch-2', { x: 10.6, y: 3.6, scale: 0.85 }],
    ['vines-9', { x: 14.4, y: 3.59, scale: 1 }],
    ['branch-4', { x: 17.38, y: 1.6, scale: 0.9, flip: true, angle: -8 }],
    ['twig-4', { x: -6.56, y: 1.8, scale: 1, flip: true, angle: 25 }],
    ['vines-4', { x: -7, y: 0.05, scale: 0.67, flip: true }],
    ['twig-7', { x: 17.9, y: -0.44, scale: 0.9 }],
  ],
};
