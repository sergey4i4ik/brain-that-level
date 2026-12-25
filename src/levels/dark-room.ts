import { BOY_START, DOOR, prefab, ROOM_DECOR, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * Level20.unity: the room is dark; the boy carries a light. Six keys to find around the room
 * before the button on the high right plank opens the door. A plank glides left and right.
 */
export const darkRoom: LevelLayout = {
  dark: true,
  rock: {
    seed: 20,
    stones: [
      [-5.37, 0.35, 0.15], [1.34, 0.14, 0.07], [3.97, 0.18, 0.07], [6.59, 0.26, 0.11],
    ],
    hollows: [[-1.46, 0.61, 0.11]],
  },
  branches: [
    ['branch', { x: -3.55, y: 3.6, scale: 0.94, flip: true }],
    ['roots', { x: -0.73, y: 3.59, scale: 0.9 }],
    ['twig', { x: 2.25, y: 3.59, flip: true }],
    ['branch-small', { x: 5.51, y: 3.6, flip: true }],
    ['branch-low', { x: 6.79, y: -0.44, flip: true }],
    ['twig-5', { x: -6.56, y: 2.71, scale: 0.83, angle: 25 }],
    ['twig-1', { x: 6.54, y: 1.25, scale: 0.78, flip: true, angle: -30 }],
    ['twig-6', { x: -6.56, y: 1.51, scale: 1.04, flip: true, angle: 17 }],
  ],
  woods: [
    ...ROOM_DECOR,
    ...START_AND_EXIT,
    prefab('wood_36', 0, -2.12),
    prefab('wood_40', 1.6312171, -0.84281904),
    prefab('wood_32', 0.01, 1.54),
    prefab('wood_19', 5.5615187, 2.0488966),
    prefab('wood_42', 3.4165998, 1.2535286),
    prefab('wood_30', -3.5443456, 1.3233111),
    prefab('wood_18', -6.388425, 1.98),
  ],
  // FloatingStartPosition / FloatingEndPosition, 7 s each way.
  floating: [{ x: -4.4, y: -0.03, from: -4.98, to: 4.1, duration: 7 }],
  spikes: [
    { x: -3.52, y: -2.11, angle: 90, scale: 0.8, hiding: {} },
    { x: 2.98, y: -2.11, angle: 90, scale: 0.8, hiding: {} },
  ],
  keys: [
    { x: -6.190001, y: 0.5461499 },
    { x: 6.05, y: 0.15 },
    { x: -5.8592944, y: 3.241411 },
    { x: 0.19, y: 3.15 },
    { x: 5.71, y: -2.12 },
    { x: -4.85, y: -0.96 },
  ],
  door: DOOR,
  // Button.prefab with Top / Bottom moved to its root: 2.29 higher in prefab terms.
  buttons: [{ x: 5.57, y: 2.41 + 2.29, action: 'openDoor' }],
  boy: BOY_START,
};
