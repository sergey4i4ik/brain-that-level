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
  woods: [
    ...decorWith([
      ['wood_16', { x: -2.86, y: 3.63 }],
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
