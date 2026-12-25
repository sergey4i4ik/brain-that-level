import { BOY_START, DOOR, prefab, ROOM_DECOR } from './common';
import type { LevelLayout } from './layout';

/**
 * Level23.unity (canPickBox): three buttons, all of which must be down at once
 * (checkAllButtonsPressed), so boxes have to be carried onto two of them with the special key
 * while the boy stands on the third.
 */
export const threeButtons: LevelLayout = {
  controls: { special: true },
  rock: {
    seed: 23,
    stones: [
      [-5.54, 0.39, 0.15], [-5.29, 0.14, 0.07], [-4.38, 0.16, 0.08], [-3.19, 0.16, 0.07], [-1.64, 0.15, 0.08],
      [-0.4, 0.14, 0.06], [2.88, 0.17, 0.08], [3.98, 0.29, 0.12], [4.18, 0.13, 0.07], [5.27, 0.2, 0.08],
      [6.69, 0.31, 0.16], [6.89, 0.11, 0.06],
    ],
    hollows: [[-0.94, 0.67, 0.11]],
  },
  branches: [
    ['vines-4', { x: -6.69, y: 0.06, scale: 0.74 }],
    ['roots', { x: -3.55, y: 3.59, scale: 1.06, flip: true }],
    ['twig', { x: -0.32, y: 3.59, flip: true }],
    ['vines', { x: 2.25, y: 3.59, flip: true }],
    ['branch-small', { x: 5.51, y: 3.6, scale: 0.93, flip: true }],
    ['branch-low', { x: 6.79, y: -0.43, scale: 1.04, flip: true }],
    ['twig-3', { x: -6.56, y: 2.71, scale: 1.12, angle: 33 }],
  ],
  woods: [
    ...ROOM_DECOR,
    prefab('wood_25', 6.89, -0.3061, { scale: [1.5, 1.9674] }),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_21', -7.2474, 0.12, { scale: [1.74405, 1.5] }),
    prefab('wood_18', 4.9, 1.53, { scale: [1.5516448, 1.5] }),
    prefab('wood_19', 2.1693811, -1.42),
    prefab('wood_5', -4.72, 1.71, { flipX: true }),
    prefab('wood_27', -2.15, -0.78, { scale: [1.9145999, 1.5] }),
    prefab('wood_11', 0.46, 1.14, { scale: [1.3212, 1.5] }),
  ],
  crates: [
    { x: -6.12, y: 1.09 },
    { x: -3.8, y: -0.83 },
    { x: -1.62, y: -1.73 },
    { x: 2.22, y: -2.03 },
    { x: 6.04, y: 0.28 },
  ].map((c) => ({ ...c, scale: 0.7, pickable: true })),
  door: { ...DOOR, allButtons: true },
  // Button.prefab with Top / Bottom moved to its root: 2.29 higher in prefab terms.
  buttons: [
    { x: -4.552, y: 2.041 + 2.29, action: 'openDoor' },
    { x: 0.44, y: 1.439832 + 2.29, action: 'openDoor' },
    { x: 4.7837, y: 1.83 + 2.29, action: 'openDoor' },
  ],
  boy: BOY_START,
};
