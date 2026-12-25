import { BOY_START, DOOR, prefab, ROOM_DECOR } from './common';
import type { LevelLayout } from './layout';

/**
 * Level45.unity: the special key turns gravity over for the boy and for the three boxes
 * (Level45.SpecialKey); the one in the middle (wood_main) starts the other way, falling up.
 * Four buttons, three of them hanging from above, must all be held down at once.
 */
export const boxGravity: LevelLayout = {
  controls: { special: true },
  rock: {
    seed: 45,
    evenCeiling: true,
    stones: [
      [-5.14, 0.19, 0.09], [-3.13, 0.16, 0.06], [-0.89, 0.15, 0.06], [2.97, 0.2, 0.08], [4.8, 0.16, 0.08],
      [5.05, 0.37, 0.15], [6.65, 0.37, 0.18],
    ],
    hollows: [[3.55, 0.69, 0.11]],
  },
  branches: [
    ['branch-low', { x: -6.89, y: 0.06, scale: 0.64, flip: true }],
    ['twig', { x: -3.55, y: 3.59, scale: 1.06 }],
    ['roots', { x: -0.32, y: 3.59, scale: 1.08, flip: true }],
    ['branch-small', { x: 1.84, y: 3.6 }],
    ['roots-1', { x: 5.51, y: 3.59, scale: 1.12 }],
    ['vines-4', { x: 6.79, y: -0.44, scale: 0.66, flip: true }],
    ['vines-5', { x: -6.56, y: 2.71, scale: 1.12, angle: 14 }],
    ['branch-1', { x: -6.56, y: 1.1, scale: 0.6, angle: 6 }],
    ['branch-5', { x: 6.54, y: 1.61, scale: 0.96, angle: -14 }],
  ],
  woods: [
    ...ROOM_DECOR,
    // A second wood_2 in the grass.
    ['wood_2', { ...ROOM_DECOR[1][1], x: 0.21 }],
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_4', -1.13, 1.33),
  ],
  crates: [
    { x: 0.16, y: -1.95, gravity: -1 }, // wood_main
    { x: -3.27, y: -1.31 },
    { x: 5.58, y: 0.32886142 },
  ],
  // Button.prefab with Top / Bottom moved to its root; the hanging ones are flipped.
  buttons: [
    { x: 3.54, y: 3.327 - 2.29, flip: true, action: 'openDoor' },
    { x: -1.1700001, y: 1.01 - 2.29, flip: true, action: 'openDoor' },
    { x: -4.96, y: 3.327 - 2.29, flip: true, action: 'openDoor' },
    { x: 1.64, y: -2.29 + 2.29, action: 'openDoor' },
  ],
  door: { ...DOOR, allButtons: true },
  special: (lv) => {
    for (const c of lv.crates) c.flipGravity();
    lv.toggleGravity();
  },
  boy: BOY_START,
};
