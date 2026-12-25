import { BOY_START, decorWith, DOOR, prefab } from './common';
import type { LevelLayout } from './layout';

/**
 * Level34.unity (useSpecialKey): a ball rolls out of the tube under the ceiling; the special key
 * puts it back in the tube to fall again (Level34.SpecialKey: movingObjects[0].Reset). Three
 * springs stand on the floor: the boy pushes them into place so the ball, once he rolls it off
 * the ledge, bounces along them onto the button on the high left ledge. The boy himself cannot
 * press that button (restrictedTags Boy).
 */
export const ballOnSprings: LevelLayout = {
  controls: { special: true },
  rock: {
    seed: 34,
    stones: [
      [-5.42, 0.37, 0.15], [-5.18, 0.14, 0.07], [-3.62, 0.13, 0.06], [-1.7, 0.15, 0.06], [-0.32, 0.28, 0.12],
      [-0.11, 0.17, 0.08], [1.26, 0.13, 0.05], [2.5, 0.12, 0.06], [2.75, 0.4, 0.18], [4.86, 0.16, 0.07],
      [7.07, 0.13, 0.06],
    ],
    hollows: [[-4.11, 0.69, 0.09]],
  },
  branches: [
    ['twig', { x: -7.07, y: 0.06, scale: 0.62 }],
    ['branch-low', { x: -2.86, y: 3.6, scale: 0.97 }],
    ['branch', { x: -0.32, y: 3.6, scale: 0.97 }],
    ['roots', { x: 2.25, y: 3.59, scale: 0.95 }],
    ['branch-small', { x: 5.51, y: 3.6, scale: 0.95, flip: true }],
    ['vines-4', { x: 6.79, y: -0.44, scale: 0.57, flip: true }],
    ['vines-5', { x: -6.56, y: 2.71, scale: 1.12, angle: 10 }],
    ['branch-5', { x: -6.56, y: 1.2, scale: 0.94, flip: true, angle: 9 }],
    ['twig-1', { x: 6.54, y: 0.79, scale: 0.76, flip: true, angle: -26 }],
  ],
  woods: [
    ...decorWith([
      ['wood_3', { x: -4.95 }],
      ['wood_8', { x: 1.05 }],
    ]),
    prefab('wood_21', -6.9381, 0.12, { scale: [2.0430515, 1.5] }),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_4', 3.32, 0.95639205),
    prefab('wood_42', 4.58245, -1.2640702),
  ],
  // Tube.prefab at (-0.25, 0.27): its box at (3.94, 3.05) from there. Nothing drops on a timer.
  tube: { x: 3.69, y: 3.32 },
  // wood_47: localScale 1.6, mass 5, gravityScale 0.85, linear damping 0.17.
  crates: [{ x: 3.68, y: 3.174, ball: { scale: 1.6, mass: 5, gravity: 0.85, damping: 0.17 } }],
  specialResetsBall: true,
  // Jumper with Bottom at localScale.x 0.8 and the cap at 0.6.
  jumpers: [
    { x: -1.33, y: -2.16 },
    { x: 2.47, y: -2.1 },
    { x: 4.74, y: -1.95 },
  ].map((j) => ({ ...j, wide: { foot: 0.8, cap: 0.6 } })),
  door: DOOR,
  // Button.prefab with Top / Bottom moved to its root: 2.29 higher in prefab terms.
  buttons: [{ x: -5.69, y: 0.43 + 2.29, action: 'openDoor', noBoy: true }],
  boy: BOY_START,
};
