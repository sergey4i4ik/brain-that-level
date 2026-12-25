import { BOY_START, decorMoved, DOOR, prefab, ROOM_DECOR } from './common';
import type { LevelLayout } from './layout';

// Two shelves high up (Buttons at x -1.18 and Buttons (1) at 6.1), each with two buttons and a
// teleport between them, linked with one on the floor below.
const G1 = -1.18;
const G2 = 6.1;
const UP = 1.579 + 2.29;

/**
 * Level50.unity (Level10 script): five buttons to press in the right order (the wrong one lets
 * them all back up). The high shelves are reached by the teleports on the floor.
 */
export const fiveButtons: LevelLayout = {
  rock: {
    seed: 50,
    stones: [
      [-4.95, 0.14, 0.07], [-4.72, 0.35, 0.17], [-0.91, 0.31, 0.14], [0.6, 0.14, 0.07], [3.79, 0.19, 0.08],
      [6.69, 0.12, 0.06],
    ],
    hollows: [[-1.64, 0.72, 0.1], [5.11, 0.58, 0.12]],
  },
  branches: [
    ['branch-low', { x: -6.84, y: 0.06, scale: 0.67, flip: true }],
    ['branch', { x: -3.55, y: 3.6 }],
    ['roots', { x: -0.32, y: 3.59, flip: true }],
    ['twig', { x: 2.25, y: 3.59 }],
    ['branch-small', { x: 5.51, y: 3.6, flip: true }],
    ['branch-low', { x: 6.79, y: -0.44, scale: 0.92, flip: true }],
    ['branch-low', { x: -6.56, y: 2.71, scale: 1.07, flip: true, angle: 23 }],
    ['branch-small', { x: 6.54, y: 2.17, scale: 0.93, flip: true, angle: -45 }],
    ['branch-low', { x: -6.56, y: 0.69, scale: 0.73, flip: true, angle: 21 }],
  ],
  woods: [
    ...decorMoved({
      1: { x: -2.54 }, // wood_2
      2: { x: -5 }, // wood_3
      4: { x: -2.14 }, // wood_7
      5: { x: 1.04 }, // wood_8
    }),
    // A second wood_3 in the grass.
    ['wood_3', { ...ROOM_DECOR[2][1], x: -0.45 }],
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_19', 0.04481852, -0.7250035),
    prefab('wood_21', G1 - 2.5068, 1.26, { scale: [2.5, 1.7056084] }),
    prefab('wood_21', G2 - 2.5068, 1.26, { scale: [2.5, 1.7056084] }),
  ],
  buttons: [
    { x: G2 - 4.26, y: UP, action: 'pressInOrder' }, // 0: right shelf, left
    { x: G1 - 0.81, y: UP, action: 'pressInOrder' }, // 1: left shelf, right
    { x: 0.013, y: -0.381 + 2.29, action: 'pressInOrder' }, // 2: the middle plank
    { x: G1 - 4.24, y: UP, action: 'pressInOrder' }, // 3: left shelf, left
    { x: G2 - 0.79, y: UP, action: 'pressInOrder' }, // 4: right shelf, right
  ],
  buttonOrder: [0, 1, 2, 3, 4],
  teleports: [
    { x: G1 - 2.55, y: 1.857, target: 2 },
    { x: G2 - 2.53, y: 1.857, target: 3 },
    { x: -3.56, y: -2.021, target: 0 },
    { x: 2.65, y: -2.021, target: 1 },
  ],
  door: { ...DOOR, allButtons: true },
  boy: BOY_START,
};
