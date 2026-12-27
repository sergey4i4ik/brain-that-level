import { label } from '../ui';
import { BOY_START, DOOR, prefab, roomDecor } from './common';
import type { LevelApi, LevelLayout } from './layout';

const R2 = 22;
// They sink by weight, like real scales: the same weight, the same height (the owner's choice).
const SCALES = { y: 1.3, perKg: 0.2, cord: 2.46 };

// The boxes in the second room (wood_17 at 0.7, linear damping 1) and their masses.
const BOXES: [x: number, y: number, mass: number][] = [
  [-3.64, 1.89, 1.2],
  [-2.69, 1.87, 4.8],
  [0.46, 1.39, 5.1],
  [1.26, 1.35, 3.3],
  [-0.4, 1.41, 2.7],
  [3.55, 2.18, 1.8],
  [-4.56, 1.89, 3.9],
  [4.33, 2.18, 4.2],
  [5.17, 2.14, 2.4],
  [4.23, 0.1874, 4.5],
  [-3.658, -0.1239, 5.4],
  [5.03, 0.2074, 2.1],
  [-2.858, -0.1039, 3],
  [5.76, 0.2074, 3.6],
  [-2.128, -0.1039, 1.5],
];

/**
 * Level69.CheckWeight: what lies on each scales, shown as "left / right" at the top of the main
 * room (only while the camera is there); the door opens once both weigh the same, and more than
 * nothing.
 */
function start(lv: LevelApi) {
  const { scene } = lv;
  const cam = scene.cameras.main;
  // Screen UI (constant pixel size, 75 left of and 358 above the middle, size 80).
  const text = label(scene, cam.width / 2 - 75, cam.height / 2 - 358, '', 80, { originX: 0.5 })
    .setOrigin(0.5)
    .setScrollFactor(0)
    .setDepth(10);
  const [left, right] = lv.scales;
  const check = () => {
    const l = Math.round(left.weight * 10) / 10;
    const r = Math.round(right.weight * 10) / 10;
    text.setText(`${l.toFixed(1)} / ${r.toFixed(1)}`);
    if (l > 0 && l === r) lv.openDoor();
  };
  left.onChange = right.onChange = check;
  check();
  // MultiLevel.OnSceneZoneChange: the text only in the main room.
  const show = () => text.setVisible(cam.scrollX < 1);
  scene.events.on('update', show);
  scene.events.once('shutdown', () => scene.events.off('update', show));
}

/**
 * Level69.unity (MultiLevel, canPickBox): two scales in the main room, and in the second room
 * (through the teleport) fifteen small boxes of different weights. Carry boxes back and put them
 * on the scales: when both sides weigh the same, the door opens.
 */
export const weights: LevelLayout = {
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
    seed: 69,
    stones: [
      [-5.63, 0.42, 0.18], [-5.37, 0.12, 0.06], [-2.21, 0.2, 0.09], [0.72, 0.34, 0.13], [0.94, 0.11, 0.06],
      [3.82, 0.14, 0.05], [6.58, 0.13, 0.06], [18.04, 0.13, 0.07], [19.61, 0.2, 0.09],
      [23.34, 0.13, 0.06], [26.56, 0.17, 0.09],
    ],
    hollows: [[-1.5, 0.44, 0.07], [5.35, 0.7, 0.11], [16.04, 0.68, 0.11]],
  },
  branches: [
    ['roots-3', { x: -5.91, y: 3.58, scale: 0.91, flip: true }],
    ['vines-2', { x: -4.1, y: 3.58, scale: 1.09, flip: true }],
    ['twig-7', { x: -0.2, y: 3.6, scale: 1.05, angle: -4 }],
    ['twig-2', { x: 3.2, y: 3.6, scale: 0.92, angle: 3 }],
    ['branch-3', { x: 5.95, y: 3.6, scale: 0.95, flip: true, angle: -2 }],
    ['twig', { x: 19.22, y: 3.6, flip: true }],
    ['vines-9', { x: 22.28, y: 3.58, scale: 1.07, flip: true }],
    ['roots-1', { x: 25.6, y: 3.58, scale: 1.05, flip: true }],
    ['branch-small', { x: -7.01, y: 0.06, scale: 0.77 }],
    ['twig-5', { x: 6.79, y: -0.44, scale: 1.07, angle: -1 }],
    ['roots-6', { x: -6.56, y: 1.82, scale: 0.92, angle: 31 }],
    ['twig-6', { x: 15.44, y: 2.71, scale: 1.09, flip: true, angle: 16 }],
    ['twig-3', { x: 15.44, y: -1.59, angle: 30 }],
    ['branch-low', { x: 28.53, y: -1.42, scale: 0.93, angle: -23 }],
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
    prefab('wood_40', 4.557805, -1.3420622),
    prefab('wood_42', 6.06, 0.85),
    prefab('wood_5', R2 - 3.73, 1.34),
    prefab('wood_11', R2 + 0.45, 0.85),
    prefab('wood_4', R2 + 4.387577, 1.699978),
    prefab('wood_19', R2 + 4.97, -0.36),
    prefab('wood_18', R2 - 2.78, -0.63),
  ],
  // Both move a plank that is switched off (wood_42, inactive): nothing to see.
  scales: [
    // Lower than in Unity (1.76, sinking by 0.5): there a box put down at the end was too high to jump
    // over, and shut the way onto the scales.
    { x: -3.26, y: SCALES.y, perKg: SCALES.perKg, cord: SCALES.cord },
    { x: 2.22, y: SCALES.y, perKg: SCALES.perKg, cord: SCALES.cord },
  ],
  crates: BOXES.map(([x, y, mass]) => ({ x: R2 + x, y, mass, scale: 0.7, damping: 1, pickable: true })),
  jumpers: [{ x: R2 - 4.251339, y: -2.0838153 }],
  shurikens: [
    { x: -3.38, y: -1.49, hiding: {} },
    { x: -0.51, y: 0.31, hiding: { start: 4 } },
    { x: 2.63, y: -1.49, hiding: { start: 3 } },
    { x: R2 + 2.64, y: -1.49, hiding: {} },
    { x: R2 - 5.47, y: 0.05, hiding: {} },
  ],
  teleports: [
    { x: -0.55, y: -2.07, target: 1 },
    { x: R2, y: -2.017, target: 0 },
  ],
  door: DOOR,
  onStart: start,
  boy: BOY_START,
};
