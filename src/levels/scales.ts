import { BOY_START, DOOR, prefab, roomDecor } from './common';
import type { LevelLayout } from './layout';

const R2 = 22;

/**
 * Level56.unity (MultiLevel, canPickBox): one small box. The scales hanging in the main room sink
 * under boxes and slide the shelf with the ball on it to the right: five boxes and the ball rolls
 * off, down onto the button. The teleport on the floor goes to the second room, where a green
 * cloner copies a box set down in it onto the teleport on the right.
 */
export const scales: LevelLayout = {
  controls: { special: true },
  frame: { ceil: [0.02, 4.0788, 16.02, 1.1539108] },
  rooms: [
    {
      x: R2,
      frame: {
        ceil: [0.02, 4.1195, 16.02, 1.2354293],
        rightWall: [8.0442, 0.6582, 3.3012252, 7.042185],
        leftWall: [-7.9446, 0.8437, 2.9807122, 6.754834],
      },
    },
  ],
  rock: {
    seed: 56,
    stones: [
      [-5.69, 0.32, 0.14], [-5.45, 0.18, 0.09], [-1.67, 0.28, 0.12], [-1.48, 0.13, 0.06], [0.48, 0.12, 0.05],
      [4.03, 0.15, 0.07], [7.16, 0.15, 0.07], [16.27, 0.15, 0.07], [18.06, 0.14, 0.07], [20.17, 0.19, 0.08],
      [21.1, 0.12, 0.06], [21.32, 0.34, 0.14], [23.06, 0.16, 0.07], [25.96, 0.35, 0.17], [26.19, 0.15, 0.08],
    ],
    hollows: [[-1.05, 0.47, 0.06], [17.35, 0.48, 0.06]],
  },
  branches: [
    ['branch', { x: -5.91, y: 3.6, flip: true }],
    ['twig-1', { x: -3.14, y: 3.6, scale: 1.04, angle: 3 }],
    ['roots-4', { x: 0.91, y: 3.58, scale: 1.09, flip: true }],
    ['branch-small', { x: 3.37, y: 3.6, flip: true }],
    ['vines-3', { x: 5.92, y: 3.58, scale: 1.05 }],
    ['twig-5', { x: 19.22, y: 3.6, scale: 1.15, flip: true, angle: -2 }],
    ['roots-3', { x: 22.28, y: 3.58, scale: 0.94, flip: true }],
    ['vines-9', { x: 25.6, y: 3.58, scale: 1.05, flip: true }],
    ['twig-7', { x: -6.79, y: 0.06, scale: 0.73, flip: true, angle: -2 }],
    ['twig-4', { x: 6.79, y: -0.44, flip: true, angle: -4 }],
    ['branch-4', { x: -6.56, y: 1.82, scale: 1.05, angle: 4 }],
    ['twig-3', { x: 6.54, y: 0.84, scale: 0.9, flip: true, angle: -42 }],
    ['branch-5', { x: 15.44, y: 2.71, scale: 1.08, flip: true, angle: 8 }],
    ['vines-5', { x: 15.44, y: -1.18, angle: 11 }],
    ['roots-6', { x: 28.53, y: -0.6, scale: 0.91, flip: true, angle: -30 }],
  ],
  woods: [
    ...roomDecor(0, { 5: { x: 1.03 } }),
    ...roomDecor(R2, {
      1: { x: -3.14 },
      2: { x: -5.28 },
      4: { x: -2.67 },
      6: { x: -1.01 },
    }),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_21', 3.7851305, -0.36555895),
    prefab('wood_21', 2.42, 1.6202, { scale: [1.7320502, 1.5], angle: -90 }),
    // Second room.
    prefab('wood_32', R2 - 1.2099991, 0),
    prefab('wood_40', R2 + 0.70000076, 0.58),
    prefab('wood_42', R2 - 5.996052, -0.077563405),
    prefab('wood_30', R2 - 4.773926, -1.2946596),
    prefab('wood_19', R2 + 3.086832, 1.0465432),
    prefab('wood_18', R2 - 3.8961906, 0.9799719),
  ],
  // The shelf the ball lies on is the scales' target.
  scales: [{ x: -1.61, y: 1.94, target: prefab('wood_32', 4, 2.3891296) }],
  crates: [
    { x: 4.059309, y: 2.9075298, ball: {} },
    { x: -0.05, y: 2.68, scale: 0.65, pickable: true },
  ],
  floating: [{ x: -4.35, y: 0.17, from: 2.14, to: -1.15, duration: 2, vertical: true }],
  spikes: [
    { x: -0.38, y: -2.09, angle: 90, scale: 0.8 },
    { x: -3.62, y: -2.09, angle: 90, scale: 0.8 },
    { x: R2 + 0.33, y: -2.09, angle: 90, scale: 0.8 },
    { x: R2 + 5.33, y: -2.09, angle: 90, scale: 0.8 },
  ],
  shurikens: [{ x: R2 - 2.7125988, y: -1.397481, hiding: {} }],
  teleports: [
    { x: 2.83, y: -2.07, target: 1 },
    { x: R2 + 3.09, y: -2.017, target: 0 },
    { x: R2 - 3.88, y: 1.56, target: 3, cloner: 'box' },
    { x: R2 + 2.982, y: 1.671 },
  ],
  // Button.prefab with Top / Bottom moved to its root: 2.29 higher in prefab terms.
  buttons: [{ x: 3.46, y: -0.038 + 2.29, action: 'openDoor' }],
  door: DOOR,
  boy: BOY_START,
};
