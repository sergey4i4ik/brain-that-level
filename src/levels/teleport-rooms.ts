import { BOY_START, DOOR, prefab, ROOM_DECOR, type Wood } from './common';
import type { LevelLayout } from './layout';

// The second room (MainZone (1)), 22 units to the right.
const R2 = 22;

/** Room decor (ROOM_DECOR, by index) with pieces moved or left out, shifted by dx. */
function decor(dx: number, moved: Record<number, { x?: number; y?: number } | null>): Wood[] {
  return ROOM_DECOR.flatMap(([name, p], i): Wood[] => {
    if (moved[i] === null) return [];
    const q = { ...p, ...moved[i] };
    return [[name, { ...q, x: q.x + dx }]];
  });
}

/**
 * Level28.unity (MultiLevel, canPickBox): two rooms joined by a teleport. The main one has the
 * door, which needs all three buttons down at once, a spring and two shurikens that fade away and
 * come back; the second, shut in by its walls, has two small boxes. The boy carries the boxes
 * over through the teleport onto two of the buttons and stands on the third.
 */
export const teleportRooms: LevelLayout = {
  controls: { special: true },
  frame: { ceil: [0.02, 4.1167, 16.02, 0.874] },
  rooms: [{ x: R2, frame: { rightWall: [8.0442, 0.6582, 3.3012, 7.0422], leftWall: [-7.9446, 0.8437, 2.9807, 6.7548] } }],
  rock: {
    seed: 28,
    stones: [
      [-5.63, 0.18, 0.09], [-3.78, 0.13, 0.06], [-1.69, 0.27, 0.11], [-1.49, 0.18, 0.09], [0.29, 0.29, 0.11],
      [0.5, 0.15, 0.07], [2.42, 0.32, 0.13], [2.65, 0.19, 0.09], [3.58, 0.4, 0.18], [3.83, 0.13, 0.06],
      [5.39, 0.13, 0.07], [6.51, 0.14, 0.07], [6.71, 0.29, 0.13], [16.05, 0.38, 0.18], [19.86, 0.15, 0.07],
      [23.99, 0.19, 0.09], [25.91, 0.13, 0.06], [27.31, 0.11, 0.06], [27.57, 0.43, 0.18],
    ],
    hollows: [[-0.77, 0.68, 0.11], [4.91, 0.67, 0.11], [22.1, 0.44, 0.07], [28.07, 0.39, 0.06]],
  },
  branches: [
    ['roots-3', { x: -3.01, y: 3.76 }],
    ['twig-7', { x: -0.85, y: 3.78, scale: 1.12, angle: 2 }],
    ['branch-1', { x: 1.63, y: 3.78, flip: true, angle: 35 }],
    ['vines-3', { x: 5.1, y: 3.76, scale: 1.12 }],
    ['roots-4', { x: 18.99, y: 3.59, scale: 0.93, flip: true }],
    ['twig-4', { x: 21.15, y: 3.6, scale: 1.07, flip: true, angle: 2 }],
    ['vines-1', { x: 24.93, y: 3.59, scale: 0.92 }],
    ['branch-5', { x: 27.51, y: 3.6, scale: 0.94, angle: 28 }],
    ['twig-5', { x: -6.71, y: 0.06, scale: 0.72, angle: 1 }],
    ['branch-low', { x: 6.79, y: -0.43, flip: true }],
    ['twig-1', { x: -6.56, y: 3.12, angle: 22 }],
    ['branch-small', { x: -6.56, y: 1.1, scale: 0.73, angle: 48 }],
    ['vines-5', { x: 15.44, y: 2.71, angle: 11 }],
    ['twig-6', { x: 15.44, y: 0.9, scale: 0.91, flip: true, angle: 16 }],
    ['branch-3', { x: 28.53, y: 0.35, scale: 0.92, flip: true, angle: -19 }],
  ],
  woods: [
    // wood_6 (both) moved.
    ...decor(0, { 3: { x: 2.18 }, 6: { x: -0.02 } }),
    ...decor(R2, {
      2: { x: -5.28 },
      6: { x: -0.36 },
    }),
    // Main room.
    prefab('wood_25', 6.19, -0.3061, { scale: [1.6708579, 1.9674] }),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_5', -4.65, 1.79, { flipX: true }),
    prefab('wood_11', 4.4242, 1.798, { scale: [1.44345, 1.5] }),
    prefab('wood_18', 0.051846027, 1.39),
    // Second room.
    prefab('wood_36', R2 - 3.93, -2.11),
    prefab('wood_32', R2 + 2.19, 0.8100004),
    prefab('wood_18', R2 + 4.74, 1.44),
    prefab('wood_30', R2 - 5.5450807, -0.740942),
    prefab('wood_19', R2 - 0.82, 1.0900002),
    prefab('wood_27', R2 - 3.58, 0.4300003),
  ],
  jumpers: [{ x: 0.01, y: -2.24 }],
  shurikens: [
    { x: -2.13, y: 0.16, hiding: { start: 2 } },
    { x: 2.22, y: 0.16, hiding: { start: 3 } },
    { x: R2 + 1.24, y: 1.97, hiding: { start: 2 } },
  ],
  spikes: [
    // PeakHidding with rotate: out of the right wall, pointing left.
    { x: 6.014, y: 0.92, angle: 180, scale: 0.8, hiding: { sink: 'right' } },
    { x: R2 + 0.74, y: -2.085, angle: 90, scale: 0.8 },
    { x: R2 - 1.19, y: -2.085, angle: 90, scale: 0.8 },
  ],
  crates: [
    { x: R2 + 5.4, y: 2.11, scale: 0.7, pickable: true },
    { x: R2 + 4.07, y: 2.14, scale: 0.7, pickable: true },
  ],
  teleports: [
    { x: 0.004, y: 1.976, target: 1 },
    { x: R2 + 2.97, y: -2.017, target: 0 },
  ],
  door: { ...DOOR, allButtons: true },
  // Button.prefab with Top / Bottom moved to its root: 2.29 higher in prefab terms.
  buttons: [
    { x: -4.6813574, y: 2.1101315 + 2.29, action: 'openDoor' },
    { x: 4.398642, y: 2.1101315 + 2.29, action: 'openDoor' },
    { x: 5.57, y: 0.07 + 2.29, action: 'openDoor' },
  ],
  boy: BOY_START,
};
