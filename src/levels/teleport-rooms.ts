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
  woods: [
    // wood_15, wood_16, wood_26 moved, no wood_35, wood_6 (both) moved.
    ...decor(0, { 0: { x: 1.63, y: 3.48 }, 2: { x: -3.01, y: 3.7 }, 4: { x: -0.85, y: 3.6 }, 6: null, 11: { x: 2.18 }, 14: { x: -0.02 } }),
    ...decor(R2, {
      0: { x: 1.63, y: 3.48 },
      1: { x: 6.36, y: 0.76 },
      2: { x: -3.01, y: 3.7 },
      4: { x: -0.85, y: 3.6 },
      6: null,
      7: { x: -6.37, y: 0.9 },
      10: { x: -5.28 },
      14: { x: -0.36 },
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
