import type { ArrowGunPlacement } from '../objects/ArrowGun';
import { BOY_START, prefab, ROOM_DECOR, roomDecor, type Wood } from './common';
import type { LevelApi, LevelLayout } from './layout';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { wu } from '../world';

// The top room (Top) stands 15 higher than the first (Bottom); a narrow shaft joins them.
const TOP = 15;
const up = (woods: Wood[]): Wood[] => woods.map(([n, p]) => [n, { ...p, y: p.y + TOP }]);

// None shoots by itself: Level63.OnMoving fires one when the boy passes level with it.
const GUNS: ArrowGunPlacement[] = [
  { x: -6.359, y: 2.744, autoStart: false, start: 1.5, reload: 2 },
  { x: 6.3, y: 0.75, left: true, autoStart: false, start: 1, reload: 1.5 },
  { x: -1.333, y: 4.02, autoStart: false, start: 1.5, reload: 2 },
  { x: -1.333, y: 9.27, autoStart: false, start: 1.5, reload: 2 },
  { x: 0.875, y: 6.71, left: true, autoStart: false, start: 1, reload: 1.5 },
  { x: 0.875, y: 12.18, left: true, autoStart: false, start: 1, reload: 1.5 },
  { x: -6.359, y: TOP + 0.88, autoStart: false, start: 1.5, reload: 2 },
];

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
export const level63: LevelLayout = {
  scroll: {
    maxX: 0,
    maxY: TOP,
    bg: [
      { x: 0, scaleX: 0.86 },
      { x: -0.22, y: 7.3966, scaleX: 0.1496, scaleY: 0.7352 },
      { x: 0, y: TOP, scaleX: 0.86 },
    ],
  },
  frame: {
    ceil: [-4.7063, 7.3175, 6.566692, 7.6312623],
    rightWall: [7.19, 0.7836, 1.58, 6.7917795],
    finishWall: [9.16, TOP + 0.02, 1.11, 8.4],
    rightOver: null,
  },
  // The top room's frame (its floor only on the left, its left wall thick; no start wall).
  extraFrame: [
    [-5.4531, TOP - 3.34, 8.059182, 1.75],
    [-7.9071, TOP + 0.7513, 2.9056718, 6.9398813],
    [0.02, TOP + 3.86, 16.02, 0.71],
    [7.19, TOP + 1.93, 1.58, 4.5],
  ],
  woods: [
    ...roomDecor(0, {
      1: { x: 6.44, y: -0.7 }, // wood_15
      2: { x: -2.15, y: 3.38 }, // wood_16
      4: null,
      5: { x: -6.15, y: 3.31 }, // wood_26
      6: null,
      14: { x: 0.37 }, // wood_6, the big one
    }),
    ['wood_14', { ...ROOM_DECOR[7][1], x: -1.63, y: 6.41, angle: 8.26 }],
    ['wood_35', { ...ROOM_DECOR[6][1], x: 1.02, y: 10.9 }],
    ...up(
      roomDecor(0, {
        6: { x: 6.59, y: 1.05 }, // wood_35
        7: { x: -6.45, y: 0.13 }, // wood_14
        9: { x: -2.29 }, // wood_2
        10: { x: -5.39 }, // wood_3
        12: { x: -1.57 }, // wood_7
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
    { x: 0.59, y: TOP + 1.52, hiding: {} },
    { x: 4.25, y: TOP - 1.24 },
  ],
  arrowGuns: GUNS,
  onStart: start,
  boy: BOY_START,
};
