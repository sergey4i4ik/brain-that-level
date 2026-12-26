import { BOY_START, prefab, roomDecor } from './common';
import type { LevelLayout } from './layout';

// Three rooms (MainZone, (1), (2)), 22 units apart.
const R2 = 22;
const R3 = 44;
const SPIKE = { angle: 90, scale: 0.8 };
// The shuriken by the button in the third room, which the lever in the second sends away (Level53.lance).
const LANCE = 2;

/**
 * Level53.unity (MultiLevel, multiBoys Switching): three boys in the first room, the special key
 * switching between them. The teleport high on the left goes to the second room and back; the
 * one high on the right to the third room, with the button and the door. The lever in the second
 * room sends away the shuriken by the button in the third, for 3 s: one boy pulls it, then another
 * jumps to the button.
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
  rock: {
    seed: 53,
    stones: [
      [-5.61, 0.39, 0.17], [-5.35, 0.16, 0.08], [-2.89, 0.41, 0.18], [-2.62, 0.17, 0.08], [1.31, 0.2, 0.1],
      [4.06, 0.19, 0.09], [16.38, 0.11, 0.05], [17.91, 0.2, 0.09], [19.48, 0.15, 0.06], [21.64, 0.11, 0.05],
      [22.67, 0.14, 0.06], [25.95, 0.3, 0.15], [28.16, 0.16, 0.08], [38.21, 0.28, 0.13], [38.4, 0.12, 0.06],
      [41.05, 0.13, 0.06], [44.51, 0.16, 0.06], [47.93, 0.17, 0.07], [49.38, 0.26, 0.11], [49.58, 0.16, 0.08],
      [51.08, 0.12, 0.04],
    ],
    hollows: [[-1.33, 0.57, 0.09], [27.4, 0.57, 0.09], [39.81, 0.4, 0.07]],
  },
  branches: [
    ['twig-1', { x: -5.91, y: 3.6, angle: 2 }],
    ['branch-1', { x: -3.55, y: 3.6, scale: 0.93, angle: -33 }],
    ['vines-2', { x: -0.32, y: 3.58, scale: 0.94 }],
    ['roots-3', { x: 2.25, y: 3.58, scale: 1.08 }],
    ['vines-9', { x: 5.51, y: 3.58, scale: 1.12, flip: true }],
    ['branch-3', { x: 38.09, y: 3.6, scale: 0.93, angle: 4 }],
    ['twig-7', { x: 40.45, y: 3.6, scale: 1.04, flip: true, angle: -9 }],
    ['roots-2', { x: 43.68, y: 3.58, flip: true }],
    ['twig-2', { x: 47.48, y: 3.6, scale: 1.06, angle: -5 }],
    ['vines-1', { x: 49.51, y: 3.58, scale: 1.11 }],
    ['branch-2', { x: 19.22, y: 3.6, scale: 1.04, flip: true, angle: -5 }],
    ['roots-1', { x: 22.28, y: 3.58 }],
    ['vines-4', { x: 26.44, y: 3.58, flip: true }],
    ['branch-small', { x: -6.87, y: 0.06, scale: 0.69 }],
    ['twig-5', { x: 50.79, y: -0.44, scale: 1.03, angle: 1 }],
    ['branch-4', { x: -6.56, y: 1.82, scale: 0.96, angle: 12 }],
    ['branch-low', { x: 6.54, y: 1.5, scale: 0.85, angle: -27 }],
    ['twig-3', { x: 6.54, y: -0.69, flip: true, angle: -41 }],
    ['vines-5', { x: 15.44, y: 2.71, scale: 1.06, angle: 4 }],
    ['roots-6', { x: 15.44, y: -1.18, scale: 1.09, angle: 37 }],
    ['branch-5', { x: 28.53, y: -1.01, scale: 0.9, angle: -17 }],
    ['twig-6', { x: 37.44, y: 1.82, scale: 1.04, flip: true, angle: 23 }],
    ['twig-4', { x: 50.54, y: 0.78, scale: 0.94, angle: -36 }],
  ],
  woods: [
    ...roomDecor(0, { 5: { x: 1.58 }, 6: { x: 6.02 } }),
    ...roomDecor(R2, {
      1: { x: -3.14 },
      2: { x: -5.28 },
      4: { x: -2.67 },
      6: { x: -0.02 },
    }),
    ...roomDecor(R3, { 5: { x: 1.03 } }),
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
    { x: R3 + 2.08, y: 2.48, hiding: { away: 3, onCall: true } },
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
