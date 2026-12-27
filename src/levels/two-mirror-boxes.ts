import { BOY_START, DOOR, grass, prefab } from './common';
import type { LevelLayout } from './layout';

/**
 * New (not from Unity): two beams shoot at the boy from the right, and he is safe only behind a box.
 * The lower box looks made for the lower beam, but a stone keeps it from ever getting there: it is
 * the step up to the plank, once he has jumped over it and pushed it left. The upper box does both
 * jobs: pushed under the first eye it puts out the upper beam, then it goes off the plank, down
 * beyond the stone, and he pushes it up to the lower laser. Its light then goes up to a mirror that
 * is turned the wrong way: the lever is up on the left, over the same step.
 */
export const twoMirrorBoxes: LevelLayout = {
  beams: [
    { x: 3.4, y: -2.07, angle: 90 },
    { x: 6.3, y: 0.1, angle: 90 },
  ],
  receivers: [
    { x: -6.32, y: 2.35, angle: -90, action: (lv) => { lv.beams[0].off(); if (!lv.beams[1].on) lv.openDoor(); } },
    { x: -0.45, y: 3.37, angle: 180, action: (lv) => { lv.beams[1].off(); if (!lv.beams[0].on) lv.openDoor(); } },
  ],
  mirrors: [{ x: 3.05, y: 2.35, angle: 45, rod: 'ceiling' }],
  switchers: [{ x: -6.19, y: 0.66, action: (lv) => lv.mirrors[0].turn() }],
  extraFrame: [[3.6, -2.1, 0.3, 0.73], [-0.75, -2.1, 0.3, 0.73]],
  crates: [
    { x: -2.1, y: -2.05, mirror: true, noRotate: true },
    { x: -1.6, y: 0.1, mirror: true, noRotate: true },
  ],
  door: DOOR,
  boy: BOY_START,
  woods: [
    ...grass([2, -4.9], [1, -3.5], [4, 0.1], [5, 1.3], [3, 5.2], [6, 7]),
    prefab('wood_13', -7.66, -1.87),
    // Longer than usual: room to land before the lever.
    prefab('wood_21', -7.15, 0.12, { scale: [1.79, 1.5] }),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_27', -4.75, -0.65, { look: 'wood_32' }),
    prefab('wood_5', -1.4, -0.45),
  ],
  rock: {
    seed: 86,
    stones: [[-5.6, 0.2, 0.1], [-4, 0.2, 0.09], [2.7, 0.24, 0.1], [7.2, 0.2, 0.09]],
    hollows: [[4.4, 0.6, 0.09]],
  },
  branches: [
    ['vines-3', { x: -4.4, y: 3.59, scale: 0.95 }],
    ['twig-2', { x: 0.6, y: 3.6, scale: 0.9 }],
    ['branch-3', { x: 4.6, y: 3.6, scale: 0.85, flip: true }],
    ['roots-6', { x: 6.54, y: 1.9, scale: 1, flip: true, angle: -25 }],
    ['vines-4', { x: -7, y: 0.05, scale: 0.67, flip: true }],
    ['branch-small', { x: 7.2, y: -0.42, scale: 0.8 }],
  ],
};
