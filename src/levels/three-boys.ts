import { BOY_START, prefab, roomDecor } from './common';
import type { LevelLayout } from './layout';

// Three rooms (MainZone, (1), (2)), 22 units apart.
const R2 = 22;
const R3 = 44;
const SPIKE = { angle: 90, scale: 0.8 };
// shurikens[0]: the one the lever in the second room sends away (Level53.lance).
const LANCE = 0;

/**
 * Level53.unity (MultiLevel, multiBoys Switching): three boys in the first room, the special key
 * switching between them. The teleport high on the left goes to the second room and back; the
 * one high on the right to the third room, with the button and the door. The lever in the second
 * room sends its shuriken away for a moment (and again when it springs back after 3 s).
 */
export const threeBoys: LevelLayout = {
  controls: { special: true },
  frame: {
    floor: [-0.7431, -3.34, 17.47961, 1.75],
    ceil: [0.02, 4.0788, 16.02, 1.1539108],
    rightWall: [7.19, 0.6373, 1.58, 7.083837],
    finishWall: [R3 + 9.16, 0.02, 1.11, 8.4],
  },
  rooms: [
    {
      x: R2,
      frame: {
        ceil: [0.02, 4.1195, 16.02, 1.2354293],
        rightWall: [8.0442, 0.6582, 3.3012252, 7.042185],
        leftWall: [-7.9446, 0.8437, 2.9807122, 6.754834],
      },
    },
    {
      x: R3,
      frame: {
        floor: [0.9061, -3.34, 17.646759, 1.75],
        ceil: [0.02, 4.0788, 16.02, 1.1539108],
        leftWall: [-7.18, 0.7286, 1.45, 6.9850345],
      },
    },
  ],
  woods: [
    ...roomDecor(0, { 1: { x: 6.28, y: -0.69 }, 6: { x: 6.64, y: 1.88 }, 7: { x: -7.13, y: 2.02, angle: 26.7 }, 13: { x: 1.58 }, 14: { x: 6.02 } }),
    ...roomDecor(R2, {
      0: { x: 0.28, y: 3.96 },
      1: { x: 6.43, y: -1.01 },
      2: { x: -2.78, y: 3.7 },
      3: { x: 4.44, y: 3.36 },
      4: null,
      6: null,
      7: { x: -6.43, y: -1.18 },
      9: { x: -3.14 },
      10: { x: -5.28 },
      12: { x: -2.67 },
      14: { x: -0.02 },
    }),
    ...roomDecor(R3, { 6: { x: 6.49, y: 0.78 }, 7: { x: -7.13, y: 2.02, angle: 26.7 }, 13: { x: 1.03 } }),
    // First room.
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_36', 0, -2.12),
    prefab('wood_19', -4.6685457, 1.114331),
    prefab('wood_18', 4.0278993, 1.1629591),
    prefab('wood_40', -1.88, -0.66),
    prefab('wood_40', -0.15, 0.68),
    prefab('wood_42', 1.64, -0.63),
    prefab('wood_42', 1.47, 1.68),
    prefab('wood_42', -1.91, 1.51),
    prefab('wood_30', 4.49, -0.56),
    // Second room.
    prefab('wood_32', R2 + 0.12620163, 0.48),
    prefab('wood_18', R2 - 4.73, 1.46),
    prefab('wood_40', R2 + 2.3099995, 1.14),
    prefab('wood_19', R2 + 5.123667, 1.84),
    // Third room.
    prefab('wood_25', R3 + 6.97, -0.37),
    prefab('wood_19', R3 - 4.709999, 1.145),
    prefab('wood_4', R3 - 0.27700043, 1.82),
    prefab('wood_30', R3 + 4.1399994, 0.56),
    prefab('wood_40', R3 + 2.4500008, 1.3178859),
  ],
  teleports: [
    { x: -4.73, y: 1.746, target: 2 }, // 0: first room, left: to the second room
    { x: 4.04, y: 1.746, target: 4 }, // 1: first room, right: to the third room
    { x: R2 - 4.746, y: 2.047, target: 0 }, // 2: second room, high left: back
    { x: R2 + 2.909, y: -2.026, target: 0 }, // 3: second room, floor: back too
    { x: R3 - 4.8299975, y: 1.774, target: 1 }, // 4: third room: back to the first
  ],
  shurikens: [
    { x: R2 - 2.65, y: 0.21, hiding: { start: 1 } },
    { x: R3 - 2.84, y: 2.18 },
    { x: R3 + 2.08, y: 2.48 },
    { x: R3 + 2.76, y: -1.56, hiding: { start: 1 } },
  ],
  spikes: [
    { x: -3.53, y: -2.08, ...SPIKE },
    { x: 3.04, y: -2.08, ...SPIKE },
    { x: R2 - 1.22, y: -2.08, ...SPIKE },
    { x: R2 + 3.59, y: 3.13, angle: -90, scale: 0.8, hiding: { sink: 'up' } },
    { x: R2 - 6.091, y: -0.03, scale: 0.8, hiding: { sink: 'left' } },
    { x: R3 - 6.091, y: -0.03, scale: 0.8, hiding: { sink: 'left' } },
    { x: R3 - 3.56, y: -2.08, ...SPIKE },
    { x: R3 - 0.36, y: -2.08, ...SPIKE },
  ],
  switchers: [{ x: R2 + 6.115, y: 2.477, mirror: true, autoOff: 3, action: (lv) => lv.shurikens[LANCE].hideSelf() }],
  // Button.prefab with Top / Bottom moved to its root: 2.29 higher in prefab terms.
  buttons: [{ x: R3 - 0.3, y: 2.12 + 2.29, action: 'openDoor' }],
  door: { x: R3 + 6.22, y: -1.462 },
  boy: BOY_START,
  switchBoys: [
    { x: 5.27, y: -2.04 },
    { x: 4.45, y: 0.01 },
  ],
};
