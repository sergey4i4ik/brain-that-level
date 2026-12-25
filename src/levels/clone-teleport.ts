import { BOY_START, DOOR, prefab, ROOM_DECOR } from './common';
import type { LevelLayout } from './layout';

/**
 * Level52.unity (multiBoys Switching): a green cloning teleport on the floor. Standing in it
 * makes a second boy on the teleport high on the right, who takes the controls; the special key
 * switches between them. Two buttons must be held down at once. Four shurikens come and go.
 */
export const cloneTeleport: LevelLayout = {
  controls: { special: true },
  rock: {
    seed: 52,
    stones: [
      [-5.27, 0.12, 0.06], [-2.27, 0.11, 0.05], [2.12, 0.31, 0.16], [3.62, 0.16, 0.07], [5.09, 0.33, 0.15],
      [5.32, 0.17, 0.09], [6.63, 0.11, 0.05],
    ],
    hollows: [[-3.32, 0.63, 0.11], [1.07, 0.62, 0.1]],
  },
  branches: [
    ['branch-low', { x: -7.08, y: 0.06, scale: 0.71, flip: true }],
    ['twig', { x: -3.55, y: 3.59, scale: 0.96, flip: true }],
    ['twig', { x: -0.32, y: 3.59, scale: 1.04 }],
    ['branch-low', { x: 2.25, y: 3.6, scale: 0.91 }],
    ['branch', { x: 5.51, y: 3.6, scale: 1.07 }],
    ['branch-low', { x: 6.79, y: -0.44, scale: 1.08, flip: true }],
    ['branch-low', { x: -6.56, y: 2.71, scale: 1.08, flip: true, angle: 29 }],
    ['twig', { x: -6.56, y: 1.51, scale: 0.63, angle: 28 }],
    ['twig', { x: 6.54, y: 0.79, scale: 0.71, flip: true, angle: -26 }],
  ],
  woods: [
    ...ROOM_DECOR,
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_4', 3.7447624, 1.248113),
    prefab('wood_19', -0.2, -0.06867893),
    prefab('wood_18', -3.92, 0.98),
  ],
  teleports: [
    { x: -0.15, y: -2.019, target: 1, cloner: true },
    { x: 4.04, y: 1.843 },
  ],
  shurikens: [
    { x: -3.4514067, y: -1.3455296, hiding: { start: 1 } },
    { x: 3.06, y: -1.3455296, hiding: { start: 2 } },
    { x: 1.22, y: 1.53, hiding: { start: 4 } },
    { x: -1.68, y: 1.53, hiding: { start: 3 } },
  ],
  // Button.prefab with Top / Bottom moved to its root: 2.29 higher in prefab terms.
  buttons: [
    { x: -3.943, y: 1.291 + 2.29, action: 'openDoor' },
    { x: -0.26698846, y: 0.285 + 2.29, action: 'openDoor' },
  ],
  door: { ...DOOR, allButtons: true },
  boy: BOY_START,
  switchBoys: [],
};
