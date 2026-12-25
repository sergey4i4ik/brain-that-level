import { BOY_START, prefab, ROOM_DECOR, roomDecor, type Wood } from './common';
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

const R2_STICKS: Wood[] = [
  [ROOM_DECOR[0][0], { ...ROOM_DECOR[0][1], x: R2 - 3, y: 4.18 }], // wood_15
  [ROOM_DECOR[1][0], { ...ROOM_DECOR[1][1], x: R2 + 6.68, y: 0.38, angle: 81.5 }], // wood_15 (1)
  [ROOM_DECOR[3][0], { ...ROOM_DECOR[3][1], x: R2 + 3.51, y: 3.36 }], // wood_43
  [ROOM_DECOR[7][0], { ...ROOM_DECOR[7][1], x: R2 - 6.7, y: 0.28, angle: 26.7 }], // wood_14
];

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
  woods: [
    ...roomDecor(0, { 0: { x: 2.07 }, 6: { x: 6.59, y: -0.09 }, 7: { x: -7.13, y: 2.02, angle: 26.7 }, 8: { x: 3.49 }, 11: { x: 3.87 }, 13: { x: 0.27 } }),
    ...R2_STICKS,
    ...roomDecor(R2, { 0: null, 1: null, 2: null, 3: null, 4: null, 5: null, 6: null, 7: null, 9: { x: -1.31 }, 10: { x: -3.8 }, 12: { x: -0.84 }, 13: { x: 1.03 }, 14: { x: 2.45 } }),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_19', 5.083, 1.344272),
    prefab('wood_21', 1.1003004, 0.7963935),
    prefab('wood_32', -2.14, 0),
    prefab('wood_30', -4.4443264, -1.0039196),
    prefab('wood_25', R2 + 7.32, 0.91),
    prefab('wood_25', R2 + 7.51, 2.91, { flipX: true }),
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
  ].map(([x, y]) => ({ x, y, pickable: true, gravity: -1 })),
  teleports: [
    { x: 2.22, y: -2.07, target: 1 },
    { x: R2 - 5.56, y: -2.07, target: 0 },
  ],
  jumpers: [
    { x: R2 - 2.959999, y: 3.26, force: 6.25, flip: true },
    { x: R2 + 0.88, y: 3.26, force: 5.5, flip: true },
    { x: R2 + 4.45, y: 3.26, force: 4.5, flip: true },
  ],
  spikes: [-4.37, -3.7699995, -0.328, 0.226, 1.59, 2.1439998, 2.703, 5.32].map((x) => ({ x: R2 + x, y: 3.12, angle: -90, scale: 0.8 })),
  switchers: [
    { x: R2 + 6.121, y: -0.67, mirror: true, action: startBoy },
    { x: R2 + 6.121, y: -1.9, mirror: true, twoSides: true, action: toggleGravity },
  ],
  onStart: start,
  boy: BOY_START,
  moreBoys: [{ x: R2 - 5.47, y: 1.29, antigravity: true, independent: true }],
};
