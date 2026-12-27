import { BOY_START, DOOR, prefab, ROOM_DECOR } from './common';
import type { LevelLayout } from './layout';

/**
 * New (not from Unity): the first level with a beam and mirrors. The light has to go from the
 * ceiling into the box with a mirror, over to the mirror on the right, up, and back across the room to
 * the eye on the left wall. The mirror on the right is turned the wrong way; its lever is up on the
 * left, and only the box is a step high enough to get there. A shuriken guards the plank's right end,
 * so the box has to be pushed left first, past the plank; then the lever; then the box all the way
 * back under the beam (once there, it cannot be had again).
 */
export const mirrors: LevelLayout = {
  beams: [{ x: 1, y: 3.4, angle: 180 }],
  mirrors: [
    { x: 4.55, y: -2.07, angle: -45, rod: 'floor' },
    { x: 4.55, y: 2.35, angle: -45, rod: 'ceiling' },
  ],
  receivers: [
    {
      x: -6.32,
      y: 2.35,
      angle: -90,
      action: (lv) => {
        for (const b of lv.beams) b.off();
        lv.openDoor();
      },
    },
  ],
  crates: [{ x: -0.7, y: -2.05, mirror: true, noRotate: true }],
  switchers: [{ x: -6.19, y: 0.66, action: (lv) => lv.mirrors[0].turn() }],
  shurikens: [{ x: -1.3, y: 0.87 }],
  door: DOOR,
  boy: BOY_START,
  woods: [
    ...ROOM_DECOR.filter((_, i) => i !== 0 && i !== 3), 
    prefab('wood_13', -7.66, -1.87),
    // Longer than usual: room to land before the lever.
    prefab('wood_21', -7.15, 0.12, { scale: [1.79, 1.5] }),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_18', -2.5, -0.5, { look: 'wood_19' }),
  ],
  rock: {
    seed: 81,
    stones: [[-5.6, 0.26, 0.12], [-3.3, 0.18, 0.08], [2.7, 0.24, 0.1], [5.4, 0.26, 0.12], [7.2, 0.2, 0.09]],
    hollows: [[3.4, 0.6, 0.1]],
  },
  branches: [
    ['branch', { x: -4.6, y: 3.58, scale: 0.8, flip: true }],
    ['twig', { x: -1.6, y: 3.6, scale: 0.85 }],
    ['branch-small', { x: 2.9, y: 3.62, scale: 0.9 }],
    ['twig-7', { x: 6.0, y: 3.6, scale: 0.9, flip: true }],
    ['vines-5', { x: 6.54, y: 1.5, scale: 1.1, flip: true, angle: -10 }],
    ['roots-2', { x: -7.02, y: 0.03, scale: 1.1 }],
    ['branch-low', { x: 7.4, y: -0.42 }],
  ],
};
