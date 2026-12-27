import { BOY_START, prefab, roomDecor } from './common';
import type { LevelApi, LevelLayout } from './layout';

const R2 = 22;
// boys[1]: the second boy, upside down on the ceiling of the second room.
const OTHER = 1;

/** Level76.Reset: the boxes fall up; only the other boy can go out. */
function start(lv: LevelApi) {
  if (lv.boy) lv.boy.canFinish = false;
}

/** Level76.StartBoy: the other boy sets off to the right and keeps going. */
function startBoy(lv: LevelApi) {
  lv.boys[OTHER]?.setMove(1);
}

/** LevelScript.ToggleMovingObjectsGravity: every box falls the other way. */
function toggleGravity(lv: LevelApi) {
  for (const c of lv.crates) c.flipGravity();
}

/**
 * Level76.unity (MultiLevel, canPickBox): five boxes that fall upwards, and through the teleport
 * a second room where another boy stands upside down on the ceiling, which bristles with spikes
 * and springs. The boy cannot go out himself: he brings boxes to cover the spikes (a lever turns
 * the boxes' gravity over), then the other lever sends the other boy walking right, out of the
 * second room.
 */
export const boxesFallUp: LevelLayout = {
  controls: { special: true },
  frame: {
    floor: [-0.7087, -3.34, 17.548775, 1.75],
    ceil: [0.02, 4.0788, 16.02, 1.1539108],
    rightWall: [7.19, 0.7425, 1.58, 6.873236],
    rightOver: null,
    // The second room's (the main room's is gone).
    finishWall: [R2 + 9.16, 0.02, 1.11, 8.4],
  },
  rooms: [
    {
      x: R2,
      frame: {
        floor: [0.8999, -3.34, 17.658287, 1.75],
        ceil: [0.02, 4.0788, 16.02, 1.1539108],
        rightWall: [7.19, 3.5302, 1.58, 1.2984889],
        leftWall: [-7.18, 0.7604, 1.45, 6.9217396],
        startWall: null,
        leftOver: null,
        finishWall: null,
      },
    },
  ],
  // The second room's right wall, under the way out.
  extraFrame: [[R2 + 7.186, -1.6247, 1.5847656, 4.90765]],
  rock: {
    seed: 76,
    evenCeiling: true,
    stones: [
      [-5.11, 0.4, 0.18], [-4.84, 0.18, 0.09], [-2.96, 0.3, 0.15], [-2.76, 0.14, 0.07], [-0.71, 0.29, 0.13],
      [-0.5, 0.18, 0.09], [1.25, 0.18, 0.08], [3.12, 0.14, 0.07], [4.24, 0.28, 0.11], [4.45, 0.18, 0.09],
      [5.28, 0.41, 0.18], [5.53, 0.13, 0.07], [17.91, 0.2, 0.09], [19.09, 0.2, 0.08], [20.32, 0.26, 0.12],
      [20.5, 0.14, 0.07], [21.62, 0.35, 0.14], [23.41, 0.42, 0.18], [23.68, 0.15, 0.07], [25.17, 0.12, 0.06],
      [27.37, 0.15, 0.06], [28.72, 0.41, 0.18], [29, 0.19, 0.1],
    ],
    hollows: [[6.01, 0.47, 0.08], [25.58, 0.49, 0.08]],
  },
  branches: [
    ['vines-3', { x: -3.55, y: 3.58, scale: 1.08, flip: true }],
    ['twig-2', { x: -1.14, y: 3.6, angle: 2 }],
    ['branch', { x: 2.42, y: 3.6, scale: 1.12, flip: true }],
    ['roots-2', { x: 5.74, y: 3.58, scale: 1.12 }],
    ['twig-7', { x: 19.03, y: 3.6, scale: 0.6, angle: 2 }],
    ['branch-small', { x: 25.92, y: 3.6, flip: true }],
    ['roots-6', { x: 6.54, y: -0.09, scale: 1.1, flip: true, angle: -32 }],
    ['twig-6', { x: 15.44, y: 0.28, scale: 1.08, flip: true, angle: 17 }],
    ['twig-4', { x: 29.75, y: 1.79, scale: 1.05, angle: -38 }],
  ],
  woods: [
    ...roomDecor(0, { 0: { x: 3.49 }, 3: { x: 3.87 }, 5: { x: 0.27 } }),
    ...roomDecor(R2, { 1: { x: -1.31 }, 2: { x: -3.8 }, 4: { x: -0.84 }, 5: { x: 1.03 }, 6: { x: 2.45 } }),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_19', 5.083, 1.344272),
    prefab('wood_21', 1.1003004, 0.7963935),
    prefab('wood_32', -2.14, 0),
    prefab('wood_30', -4.4443264, -1.0039196),
    prefab('wood_25', R2 + 7.32, 0.91),
    // 5 px longer to the left than in Unity: the other boy does not bump into its end so easily.
    prefab('wood_25', R2 + 7.49, 2.91, { scale: [1.52, 1.5], flipX: true }),
    prefab('wood_36', R2 - 5.51, 2.66, { scale: [1.88, 4.698872], flipX: true, flipY: true }),
    prefab('wood_36', R2 - 1.39, 3.13, { scale: [1.88, 1.88], flipX: true, flipY: true }),
    prefab('wood_42', R2 + 5.76, -1.2395712),
  ],
  crates: [
    [-5.65, 1.61],
    [0.25, 2.2],
    [4.98, 2.16],
    [1.92, 1.63],
    [-2.02, 2.73],
  ].map(([x, y]) => ({ x, y, pickable: true, gravity: -1, settles: true })),
  teleports: [
    { x: 2.22, y: -2.07, target: 1 },
    { x: R2 - 5.56, y: -2.07, target: 0 },
  ],
  jumpers: [
    { x: R2 - 2.959999, y: 3.26, force: 6.25, flip: true },
    { x: R2 + 0.994, y: 3.26, force: 5.5, flip: true },
    { x: R2 + 4.45, y: 3.26, force: 4.5, flip: true },
  ],
  // The pairs stand closer than in Unity (0.48, not 0.55-0.6): a box lies on two tips more easily.
  // The middle one is also a little to the left: off a box lying flat there he still gets onto the spring.
  spikes: [-4.31, -3.83, -0.346, 0.134, 1.704, 2.184, 2.664, 5.32].map((x) => ({ x: R2 + x, y: 3.12, angle: -90, scale: 0.8 })),
  switchers: [
    { x: R2 + 6.121, y: -0.67, mirror: true, action: startBoy },
    { x: R2 + 6.121, y: -1.99, mirror: true, twoSides: true, action: toggleGravity },
  ],
  onStart: start,
  boy: BOY_START,
  moreBoys: [{ x: R2 - 5.47, y: 1.29, antigravity: true, independent: true }],
};
