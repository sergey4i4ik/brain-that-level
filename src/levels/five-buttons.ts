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
  woods: [
    ...decorMoved({
      6: { x: 6.64, y: 1.76 }, // wood_35
      9: { x: -2.54 }, // wood_2
      10: { x: -5 }, // wood_3
      12: { x: -2.14 }, // wood_7
      13: { x: 1.04 }, // wood_8
    }),
    // A second wood_3 in the grass.
    ['wood_3', { ...ROOM_DECOR[10][1], x: -0.45 }],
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
