import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { wu, wx, wy } from '../world';
import { BOY_START, DOOR, prefab, ROOM_DECOR } from './common';
import { later } from './keyCounter';
import type { LevelApi, LevelLayout } from './layout';

const PLACES: [number, number][] = [
  [-5.15, 2.51],
  [5.14, -1.55],
  [-5.12, -1.35],
  [4.79, 2.55],
  [-0.04, -1.05],
];
// KeyZone: an invisible trigger circle (radius 0.5 at 1.2) around the key, moving with it.
const ZONE_R = 0.6;

/**
 * Level70.ChangePosition: the moment the boy comes near the key, it is gone, and 2.8 s later it
 * turns up at the next place (in turn). Only standing where it is about to appear catches it: it
 * is taken as it shows up, before it can run again.
 */
function start(lv: LevelApi) {
  const { scene } = lv;
  const OX = GAME_WIDTH / 2;
  const OY = GAME_HEIGHT / 2;
  const key = lv.keys[0];
  let index = 0;
  let armed = true;
  // Frames to wait after showing up: the level picks the key up first, if he stands there.
  let wait = 0;
  const at = () => ({ x: OX + wx(PLACES[index][0]), y: OY + wy(PLACES[index][1]) });

  const watch = () => {
    const boy = lv.boy;
    if (!armed || !boy?.alive) return;
    if (wait > 0) return void wait--;
    const c = at();
    if (!Phaser.Geom.Intersects.CircleToRectangle(new Phaser.Geom.Circle(c.x, c.y, wu(ZONE_R)), boy.rect)) return;
    armed = false;
    key.setShown(false);
    const from = at();
    index = (index + 1) % PLACES.length;
    later(scene, 2.8, () => {
      const to = at();
      key.move(to.x - from.x, to.y - from.y);
      key.setShown(true);
      armed = true;
      wait = 2;
    });
  };
  scene.events.on('update', watch);
  scene.events.once('shutdown', () => scene.events.off('update', watch));
}

/**
 * Level70.unity: one key that will not be caught, and a button up on a plank that opens the door
 * once it is taken. Spikes in the floor on both sides.
 */
export const fleeingKey: LevelLayout = {
  rock: {
    seed: 70,
    stones: [
      [-5.05, 0.18, 0.07], [-2.82, 0.43, 0.17], [-2.54, 0.16, 0.08], [1.19, 0.17, 0.08], [4.46, 0.16, 0.07],
      [6.63, 0.17, 0.07],
    ],
    hollows: [[-1.52, 0.61, 0.12], [2.11, 0.55, 0.1]],
  },
  branches: [
    ['branch', { x: -3.55, y: 3.6, scale: 1.06, flip: true }],
    ['vines', { x: -0.32, y: 3.59, flip: true }],
    ['branch-small', { x: 2.25, y: 3.6 }],
    ['roots', { x: 5.51, y: 3.59 }],
    ['branch-low', { x: 6.79, y: -0.44, scale: 0.91, flip: true }],
    ['twig', { x: -6.56, y: 2.71, scale: 0.62, angle: 22 }],
    ['branch-small', { x: -6.56, y: 1.51, scale: 0.91, angle: 43 }],
    ['twig', { x: 6.54, y: 0.79, scale: 0.7, flip: true, angle: -26 }],
  ],
  woods: [
    ...ROOM_DECOR,
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_36', 0, -2.12),
    prefab('wood_19', -0.65, 1.45),
    prefab('wood_42', -1.98, -0.69894946),
    prefab('wood_30', -4.1, 0.46),
    prefab('wood_40', 1.78, -0.61),
    prefab('wood_32', 4.656062, 1.5361513),
    prefab('wood_42', 3.08, 0.49),
  ],
  spikes: [-3.4037075, 3.27].map((x) => ({ x, y: -2.08, angle: 90, scale: 0.8 })),
  keys: [{ x: PLACES[0][0], y: PLACES[0][1] }],
  buttons: [{ x: -0.67, y: 1.809 + 2.29, action: 'openDoor' }],
  door: DOOR,
  onStart: start,
  boy: BOY_START,
};
