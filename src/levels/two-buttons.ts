import { BOY_START, decorWith, DOOR, prefab, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * Level8.unity: the door opens only while both buttons are down at once (checkAllButtonsPressed),
 * so the box, up on the left plank, has to be brought down onto one of them while the boy stands
 * on the other. A plank rides up and down in the middle.
 */
export const twoButtons: LevelLayout = {
  rock: {
    seed: 8,
    stones: [
      [-5.38, 0.43, 0.17], [-5.11, 0.12, 0.06], [-3.05, 0.19, 0.08], [-1.38, 0.43, 0.18], [-1.11, 0.14, 0.07],
      [2.92, 0.4, 0.18], [4.06, 0.17, 0.09], [5.29, 0.27, 0.12], [5.5, 0.19, 0.1], [7.19, 0.11, 0.05],
    ],
    hollows: [[3.55, 0.7, 0.12]],
  },
  branches: [
    ['roots-3', { x: -7.01, y: 0.06, scale: 0.55, flip: true }],
    ['branch', { x: -3.14, y: 3.6, scale: 0.92 }],
    ['roots', { x: -0.32, y: 3.59, scale: 1.05 }],
    ['twig', { x: 2.25, y: 3.59 }],
    ['branch-small', { x: 5.51, y: 3.6, flip: true }],
    ['branch-low', { x: 6.79, y: -0.44, flip: true }],
    ['twig-1', { x: -6.56, y: 2.71, scale: 0.83, angle: 19 }],
    ['vines-5', { x: -6.56, y: 1.51, scale: 1.08, angle: 16 }],
    ['roots-6', { x: 6.54, y: 0.79, scale: 1.12, flip: true, angle: -31 }],
  ],
  woods: [
    ...decorWith([['wood_8', { x: 2.68 }]]),
    ...START_AND_EXIT,
    prefab('wood_36', 0, -2.12),
    prefab('wood_5', 3.85, 1.15, { flipX: true }),
    prefab('wood_4', -4.32, -0.619, { scale: [1, 1.5] }),
    prefab('wood_18', -2.21, 1.71, { scale: [1.2, 1.5] }),
  ],
  // FloatingStartPosition / FloatingEndPosition, 3 s each way; it first heads down.
  floating: [{ x: 0.83, y: 1.01, from: 1.6, to: -0.89, duration: 3, vertical: true }],
  crates: [{ x: -2.44, y: 2.8 }],
  spikes: [
    { x: 1.91, y: -2.08, angle: 90, scale: 0.8 },
    { x: -3.87, y: -2.11, angle: 90, scale: 0.8, hiding: {} },
  ],
  door: { ...DOOR, allButtons: true },
  buttons: [
    { x: -4.33, y: 1.98, action: 'openDoor' },
    { x: 3.969, y: 3.771, action: 'openDoor' },
  ],
  boy: BOY_START,
};
