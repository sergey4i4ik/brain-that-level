import type { ArrowGunPlacement } from '../objects/ArrowGun';
import { BOY_START, prefab, roomDecor, type Wood } from './common';
import type { LevelApi, LevelLayout } from './layout';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { wu } from '../world';

// The top room (Top) stands 15 higher than the first (Bottom); a narrow shaft joins them.
const TOP = 15;
const up = (woods: Wood[]): Wood[] => woods.map(([n, p]) => [n, { ...p, y: p.y + TOP }]);

// None shoots by itself: Level63.OnMoving fires one when the boy passes level with it.
// Their arrows are slower than usual, to be jumped over (the owner's choice).
const GUNS = ([
  { x: -6.359, y: 2.744, autoStart: false, start: 1.5, reload: 2 },
  { x: 6.3, y: 0.75, left: true, autoStart: false, start: 1, reload: 1.5 },
  // The shaft: left, right, left, evenly, the end ones as far from its ends (the owner's choice;
  // in Unity four, left and right by turns).
  { x: -1.333, y: 5.04, autoStart: false, start: 1.5, reload: 2 },
  { x: 0.875, y: 8, left: true, autoStart: false, start: 1, reload: 1.5 },
  { x: -1.333, y: 10.96, autoStart: false, start: 1.5, reload: 2 },
  { x: -6.359, y: TOP + 0.88, autoStart: false, start: 1.5, reload: 2 },
] as ArrowGunPlacement[]).map((g) => ({ ...g, force: 0.82 }));

/**
 * Level63.OnMoving: each frame, the first idle gun the boy is level with (within 0.1 up or down)
 * and less than 2.5 away from shoots.
 */
function start(lv: LevelApi) {
  const { scene } = lv;
  const watch = () => {
    const boy = lv.boy;
    if (!boy || lv.over) return;
    const bx = (boy.body.position.x - GAME_WIDTH / 2) / wu(1);
    const by = -(boy.body.position.y - GAME_HEIGHT / 2) / wu(1);
    for (let i = 0; i < GUNS.length; i++) {
      const gun = lv.arrowGuns[i];
      if (gun.flying) continue;
      if (Math.abs(bx - GUNS[i].x) < 2.5 && Math.abs(by - GUNS[i].y) <= 0.1) {
        gun.shoot();
        break;
      }
    }
  };
  scene.events.on('update', watch);
  scene.events.once('shutdown', () => scene.events.off('update', watch));
}

/**
 * Level63.unity (MovingLevel, upwards): two rooms, one over the other, and between them a narrow
 * shaft with a plank going up and down it (9 s a way). Arrow guns along the way fire as the boy
 * passes them. From the top room the way out is on the right.
 */
export const shaft: LevelLayout = {
  scroll: {
    maxX: 0,
    maxY: TOP,
    bg: [
      { x: 0, scaleX: 0.86 },
      // Upside down, so that its light end meets the light top of the first room, and its dark end
      // the dark bottom of the other. As wide as the rooms (0.1496 in Unity), the walls hiding the
      // rest, so that it matches from side to side too.
      { x: 0, y: 7.3966, scaleX: 0.86, scaleY: 0.7352, flipY: true },
      { x: 0, y: TOP, scaleX: 0.86 },
    ],
  },
  frame: {
    ceil: [-4.7063, 7.3175, 6.566692, 7.6312623],
    rightWall: [7.19, 0.7836, 1.58, 6.7917795],
    finishWall: [9.16, TOP + 0.02, 1.11, 8.4],
    rightOver: null,
  },
  // The right side of the shaft, then the top room's frame (its floor in two parts with the shaft
  // between them, its left wall thick; no start wall).
  extraFrame: [
    [4.8816, 7.2889, 7.841523, 7.5741205],
    [5.3451, TOP - 3.3403, 8.768624, 1.7539331],
    [-5.4531, TOP - 3.34, 8.059182, 1.75],
    [-7.9071, TOP + 0.7513, 2.9056718, 6.9398813],
    [0.02, TOP + 3.86, 16.02, 0.71],
    [7.19, TOP + 1.93, 1.58, 4.5],
  ],
  rock: {
    seed: 63,
    stones: [
      [-5.34, 0.41, 0.18], [-5.07, 0.17, 0.08], [-4.07, 0.12, 0.05], [-1.63, 0.13, 0.05], [1.02, 0.15, 0.07],
      [3.86, 0.18, 0.08], [6.17, 0.14, 0.06], [9.29, 0.15, 0.07],
    ],
    hollows: [[5.24, 0.69, 0.11]],
  },
  branches: [
    ['branch-1', { x: -3.55, y: 18.6, scale: 0.95, flip: true, angle: 27 }],
    ['vines-4', { x: 0.5, y: 18.59, scale: 0.94, flip: true }],
    ['roots', { x: 2.25, y: 18.59 }],
    ['twig-2', { x: 5.51, y: 18.6, scale: 0.9, flip: true, angle: -5 }],
    ['twig-4', { x: 7.2, y: 14.78, flip: true, angle: 3 }],
    ['roots-1', { x: -5.74, y: 3.58, scale: 1.04 }],
    ['vines', { x: -2.15, y: 3.58, scale: 0.93, flip: true }],
    ['branch-low', { x: -6.83, y: 0.06, scale: 0.74, flip: true }],
    ['roots-6', { x: -6.56, y: 1.51, scale: 0.94, angle: 29 }],
    ['branch-3', { x: -6.56, y: 17.35, scale: 0.87, angle: 24 }],
    ['vines-5', { x: -1.53, y: 7.2, scale: 0.96, angle: 11 }],
    ['twig-1', { x: 6.54, y: 16.05, scale: 1.04, flip: true, angle: -20 }],
    ['branch-4', { x: 6.54, y: 2.95, flip: true, angle: -13 }],
    ['twig-3', { x: 6.54, y: -0.7, scale: 0.92, flip: true, angle: -32 }],
  ],
  woods: [
    ...roomDecor(0, {
      6: { x: 0.37 }, // wood_6, the big one
    }),
    ...up(
      roomDecor(0, {
        1: { x: -2.29 }, // wood_2
        2: { x: -5.39 }, // wood_3
        4: { x: -1.57 }, // wood_7
      }),
    ),
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_30', -4.5939565, -1.0905308),
    prefab('wood_40', -2.5462298, -0.13492513),
    prefab('wood_40', 1.22, 1.81),
    prefab('wood_42', -0.28, 0.028893113),
    prefab('wood_42', -4.58, 1.43),
    prefab('wood_32', 3.43, 1.04),
    prefab('wood_32', -3.3541634, TOP + 1.524643),
    prefab('wood_40', -1.7032487, TOP + 0.38730717),
    prefab('wood_40', 0.56, TOP + 0.38730717),
    prefab('wood_40', 2.74, TOP + 0.38730717),
  ],
  floating: [
    { x: 5.15, y: 1.64, from: 2.33, to: -1.88, duration: 2, vertical: true },
    { x: -0.23, y: 1.96, from: 13.04, to: 1.16, duration: 9, vertical: true },
    { x: -5.16, y: TOP - 0.52, from: TOP + 2.11, to: TOP - 1.5, duration: 3, vertical: true },
  ],
  shurikens: [
    { x: -3.01, y: -1.6365913 },
    { x: -0.28, y: -1.6365913 },
    { x: 2.13, y: -1.6365913, hiding: {} },
    { x: 1.71, y: TOP - 1.24 },
    { x: 0.59, y: TOP + 1.52, hiding: { slow: 1.1 } },
    { x: 4.25, y: TOP - 1.24 },
  ],
  arrowGuns: GUNS,
  onStart: start,
  boy: BOY_START,
};
