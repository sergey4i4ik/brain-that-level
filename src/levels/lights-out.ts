import { BOY_START, DOOR, prefab, ROOM_DECOR } from './common';
import type { LevelApi, LevelLayout } from './layout';

/**
 * Level62.Reset: the lights go out over and over: 1.5 s clear, darkening in 1 s (OutExpo), 0.5 s
 * dark, back over 1.5 s (InQuad). Over everything but the controls and title.
 */
function start(lv: LevelApi) {
  const { scene } = lv;
  const cam = scene.cameras.main;
  const dark = scene.add.rectangle(cam.width / 2, cam.height / 2, cam.width, cam.height, 0x000000).setAlpha(0).setScrollFactor(0).setDepth(5);
  scene.tweens.chain({
    targets: dark,
    loop: -1,
    tweens: [
      { alpha: 1, delay: 1500, duration: 1000, ease: 'Expo.easeOut' },
      { alpha: 0, delay: 500, duration: 1500, ease: 'Quad.easeIn' },
    ],
  });
}

/** shurikens[0]: the one along the floor. */
const FLOOR = 0;

/** The lever: the door opens and, new in the port, the shuriken on the floor goes for good. */
function switched(lv: LevelApi) {
  lv.openDoor();
  lv.shurikens[FLOOR].vanish();
}

/**
 * Level62.unity: small shurikens glide back and forth (one along the floor, three up and down),
 * and every few seconds the room goes dark. The lever up on the left opens the door
 * and clears the floor of its shuriken.
 */
export const lightsOut: LevelLayout = {
  rock: {
    seed: 62,
    stones: [
      [-4.41, 0.11, 0.05], [-3.06, 0.3, 0.14], [-2.86, 0.11, 0.05], [-1.5, 0.2, 0.09], [0.98, 0.14, 0.05],
      [3.22, 0.13, 0.06], [4.9, 0.15, 0.07], [6.65, 0.2, 0.08],
    ],
    hollows: [[2.49, 0.65, 0.11]],
  },
  branches: [
    ['branch-2', { x: -6.94, y: 0.06, scale: 0.55, angle: 3 }],
    ['twig', { x: -2.34, y: 3.59 }],
    ['vines', { x: 0.5, y: 3.59, flip: true }],
    ['branch-low', { x: 2.25, y: 3.6, scale: 1.04, flip: true }],
    ['branch', { x: 5.51, y: 3.6, scale: 0.97 }],
    ['roots-1', { x: 6.79, y: -0.44, scale: 0.81, flip: true }],
    ['vines-5', { x: -6.56, y: 2.71, scale: 1.12, angle: 5 }],
    ['twig-7', { x: -6.56, y: 0.69, scale: 0.76, flip: true, angle: 29 }],
    ['branch-small', { x: 6.54, y: 0.79, scale: 1.04, flip: true, angle: -53 }],
  ],
  woods: [
    ...ROOM_DECOR,
    prefab('wood_21', -7.3168, 0.12, { scale: [1.677, 1.5] }),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_40', 4.4390583, -1.0809336),
    prefab('wood_42', 2.4529881, -0.4060553),
    prefab('wood_42', -1.51, -0.27),
    prefab('wood_42', -6.49, 1.28),
    prefab('wood_40', 0.5826112, -0.8302645),
    prefab('wood_40', -3.78, -0.64),
    prefab('wood_21', -4.4984, 2.08, { scale: [0.8536741, 1.5] }),
    prefab('wood_21', -3.81, 3.1986468, { scale: [0.9970499, 1.5], angle: 90 }),
  ],
  // LanceMovers (FloatingDeckScript) carrying small shurikens (0.4, a turn a second).
  shurikens: [
    { x: -0.27, y: -1.87, scale: 0.4, turn: 1, move: { from: -5.34, to: 4.73, duration: 4 } },
    { x: 4.59, y: 1.88, scale: 0.4, turn: 1, move: { from: 2.82, to: -0.13, duration: 2, vertical: true } },
    { x: 2.45, y: 0.99, scale: 0.4, turn: 1, move: { from: 2.82, to: 0.41, duration: 3, vertical: true } },
    { x: -1.42, y: 1.86, scale: 0.4, turn: 1, move: { from: 2.82, to: 0.47, duration: 3, vertical: true } },
  ],
  switchers: [{ x: -4.233, y: 2.693, mirror: true, action: switched }],
  door: DOOR,
  onStart: start,
  boy: BOY_START,
};
