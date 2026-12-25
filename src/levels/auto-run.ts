import { contactsOf } from '../physics';
import { BOY_START, DOOR, prefab, ROOM_DECOR, type Wood } from './common';
import type { LevelApi, LevelLayout } from './layout';

/**
 * Level67.Reset / OnBoyCollision: the boy runs right by himself and turns round whenever he runs
 * into something side-on (a contact normal within 0.95 of level). The arrows are hidden
 * (controls below): only jump is his.
 */
function start(lv: LevelApi) {
  const { scene } = lv;
  let dir: -1 | 1 = 1;
  const run = () => {
    const boy = lv.boy;
    if (!boy?.alive) return;
    const wall = contactsOf(scene, boy.body).find((c) => Math.abs(c.nx) >= 0.95 && c.nx * dir > 0);
    if (wall) dir = wall.nx > 0 ? -1 : 1;
    if (boy.moving !== dir) boy.setMove(dir);
  };
  scene.events.on('update', run);
  scene.events.once('shutdown', () => scene.events.off('update', run));
}

const MOVED: Record<number, number> = { 0: 2.12, 3: 2.63, 5: 5.43 }; // wood_1, wood_6, wood_8

/**
 * Level67.unity: the boy cannot stop or steer, only jump. Four keys to collect and a button up on
 * a high plank that opens the door once they are all taken; spikes in the floor on both sides.
 */
export const autoRun: LevelLayout = {
  controls: { left: false, right: false },
  rock: {
    seed: 67,
    stones: [
      [-5.36, 0.11, 0.05], [-5.11, 0.42, 0.17], [-2.17, 0.16, 0.07], [1.47, 0.17, 0.07], [3.54, 0.2, 0.11],
      [5.07, 0.13, 0.06], [7.08, 0.11, 0.06],
    ],
    hollows: [[-1.6, 0.55, 0.1], [3, 0.59, 0.12]],
  },
  branches: [
    ['branch-small', { x: -7.1, y: 0.06, scale: 0.65 }],
    ['twig', { x: -3.55, y: 3.59, scale: 0.96, flip: true }],
    ['roots', { x: -0.32, y: 3.59, scale: 1.08, flip: true }],
    ['branch-small', { x: 2.25, y: 3.6, scale: 1.06, flip: true }],
    ['vines', { x: 5.1, y: 3.59, scale: 0.93, flip: true }],
    ['branch-small', { x: 6.79, y: -0.44, scale: 1.05 }],
    ['branch-low', { x: -6.56, y: 2.71, scale: 1.04, flip: true, angle: 19 }],
    ['branch-small', { x: -6.56, y: 1.51, angle: 51 }],
    ['branch-low', { x: 6.54, y: 0.79, scale: 1.06, angle: -26 }],
  ],
  woods: [
    ...ROOM_DECOR.map(([n, p], i): Wood => [n, i in MOVED ? { ...p, x: MOVED[i] } : p]),
    prefab('wood_21', -7.1908, 0.12, { scale: [1.79865, 1.5] }),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_36', 0, -2.12),
    prefab('wood_40', 1.59, -0.6),
    prefab('wood_40', -3.73, 0.4),
    prefab('wood_42', 3.64, 0.34),
    prefab('wood_42', -1.9, -0.47),
    prefab('wood_19', -0.7396283, 1.4767671),
  ],
  spikes: [-3.4037075, 4.41].map((x) => ({ x, y: -2.08, angle: 90, scale: 0.8 })),
  keys: [
    { x: 5.28, y: 1.58 },
    { x: -6.19, y: 0.6 },
    { x: 5.73, y: -1 },
    { x: -0.05, y: -0.81 },
  ],
  buttons: [{ x: -0.605, y: 1.832 + 2.29, action: 'openDoor' }],
  door: DOOR,
  onStart: start,
  boy: BOY_START,
};
