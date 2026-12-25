import { BOY_START, DOOR, prefab, ROOM_DECOR } from './common';
import type { LevelLayout } from './layout';

/**
 * Level30.unity (canPickBox): a tube under the ceiling drops a small box every 6 s, eleven in
 * all (Level30.cs). The boy stacks them with the special key to climb to the button on the
 * high ledge.
 */
export const boxTube: LevelLayout = {
  controls: { special: true },
  rock: {
    seed: 30,
    stones: [
      [-5.08, 0.12, 0.06], [-3.38, 0.14, 0.06], [-1.6, 0.15, 0.07], [0.78, 0.12, 0.05], [2.04, 0.12, 0.05],
      [3.83, 0.18, 0.07], [5.15, 0.38, 0.18], [5.39, 0.11, 0.06], [7.27, 0.17, 0.08],
    ],
    hollows: [[-0.83, 0.69, 0.11]],
  },
  branches: [
    ['branch-low', { x: -6.75, y: 0.06, scale: 0.65, flip: true }],
    ['twig', { x: -3.55, y: 3.59, scale: 0.95 }],
    ['roots', { x: -0.32, y: 3.59, scale: 1.07 }],
    ['branch-small', { x: 2.25, y: 3.6, flip: true }],
    ['vines', { x: 5.51, y: 3.59 }],
    ['branch-2', { x: 6.79, y: -0.44, scale: 0.55, angle: 4 }],
    ['twig-6', { x: -6.56, y: 3.12, scale: 1.12, flip: true, angle: 17 }],
    ['vines-5', { x: -6.56, y: 1.51, scale: 1.12, angle: 15 }],
    ['roots-6', { x: 6.54, y: 0.79, scale: 1.08, flip: true, angle: -32 }],
  ],
  woods: [
    ...ROOM_DECOR,
    ['wood_2', { x: 0.4, y: -2.27 }],
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_5', -1.8540943, 1.84),
  ],
  // Tube at its BoxPosition, where the boxes appear (scale 0.8).
  tube: { x: 3.94, y: 3.05, every: 6, limit: 11, scale: 0.8 },
  door: DOOR,
  // Button.prefab with Top / Bottom moved to its root: 2.29 higher in prefab terms.
  buttons: [{ x: -2.02, y: 2.17 + 2.29, action: 'openDoor' }],
  boy: BOY_START,
};
