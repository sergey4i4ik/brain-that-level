import { BOY_START, DOOR, prefab, ROOM_DECOR, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * Level18.unity: the button is on the high plank on the left, out of reach, but a teleport on
 * the tall block in the middle leads to its twin up there (and back). A plank rises and falls
 * on the right; spikes come and go along the floor.
 */
export const teleport: LevelLayout = {
  rock: {
    seed: 18,
    stones: [
      [-5.68, 0.18, 0.09], [-4.48, 0.12, 0.05], [-3.15, 0.37, 0.15], [-0.96, 0.11, 0.05], [-0.74, 0.35, 0.15],
      [1.02, 0.18, 0.09], [1.28, 0.37, 0.16], [2.92, 0.11, 0.05], [4.42, 0.13, 0.07], [7.22, 0.2, 0.09],
    ],
    hollows: [[2.19, 0.67, 0.11], [5.16, 0.69, 0.12]],
  },
  branches: [
    ['branch', { x: -3.55, y: 3.6, flip: true }],
    ['roots', { x: -0.32, y: 3.59 }],
    ['twig', { x: 2.25, y: 3.59, scale: 0.95, flip: true }],
    ['branch-small', { x: 5.51, y: 3.6, flip: true }],
    ['branch-small', { x: 6.79, y: -0.44, scale: 1.08 }],
    ['branch-low', { x: -6.56, y: 2.71, flip: true, angle: 34 }],
    ['branch-small', { x: 6.54, y: 1.66, flip: true, angle: -47 }],
    ['branch-low', { x: -6.56, y: 1.51, scale: 0.86, flip: true, angle: 24 }],
  ],
  woods: [
    ...ROOM_DECOR,
    ...START_AND_EXIT,
    prefab('wood_4', -3.7772, 1.4635, { scale: [1.8828, 1.5] }),
    prefab('wood_22', 1.9, 1.15, { scale: [1.53, 2] }),
  ],
  spikes: [-3.79, -1.39, 0.54, 3.57].map((x) => ({ x, y: -2.08, angle: 90, scale: 0.8, hiding: {} })),
  floating: [{ x: 4.57, y: 0.75, from: 1.5, to: -1.18, duration: 3, vertical: true }],
  teleports: [
    { x: 1.8, y: 1.767, target: 1 },
    { x: -2.82, y: 2.049, baseY: -0.395, target: 0 },
  ],
  door: DOOR,
  // Button.prefab with Top / Bottom moved to its root: 2.29 higher in prefab terms.
  buttons: [{ x: -4.75, y: 1.77 + 2.29, action: 'openDoor' }],
  boy: BOY_START,
};
