import type { Key } from '../objects/Key';
import { random } from '../random';
import { BOY_START, DOOR, prefab, ROOM_DECOR } from './common';
import { inZone, keyCounter, later, showLeft } from './keyCounter';
import type { LevelApi, LevelLayout } from './layout';

const KEYS = 10;
const ZONE: [number, number, number, number] = [-0.02, -1.57, 11.44, 1.31];

/**
 * Level44: keys one at a time low in the room, while 7 of the 13 guns fire every 2.3 s,
 * until the last key (the owner's choice; in Unity they go on).
 */
function start(lv: LevelApi) {
  const { scene } = lv;
  let left = KEYS;
  let key: Key | undefined;
  const text = keyCounter(scene, left);

  // Level44.CheckKeysAppear, every 0.25 s; the door opens after the last.
  const check = () => {
    if (key) {
      if (!key.picked) return later(scene, 0.25, check);
      left--;
      showLeft(text, left);
      lv.removeKey(key);
      key = undefined;
    }
    if (left < 1) {
      for (const g of lv.arrowGuns) g.stop();
      return lv.openDoor();
    }
    const p = inZone(ZONE);
    key = lv.addKey(p.x, p.y);
    later(scene, 0.25, check);
  };
  later(scene, 0.25, check);

  // Level44.ShootArrows: seven guns at random.
  const shoot = () => {
    if (left < 1) return;
    const guns = [...lv.arrowGuns].sort(() => random() - 0.5).slice(0, 7);
    for (const g of guns) g.shoot();
    later(scene, 2.3, shoot);
  };
  later(scene, 2.3, shoot);
}

/**
 * Level44.unity: a row of 13 arrow guns along the ceiling. Ten keys turn up one after another
 * near the floor, the counter showing how many are left; after the last the door opens.
 */
export const arrowRain: LevelLayout = {
  rock: {
    seed: 44,
    stones: [
      [-5.47, 0.2, 0.08], [-4.4, 0.17, 0.08], [-1.66, 0.16, 0.07], [0.42, 0.14, 0.07], [3.11, 0.12, 0.06],
      [5.27, 0.15, 0.07], [7.16, 0.15, 0.07],
    ],
    hollows: [[-3.63, 0.66, 0.11]],
  },
  branches: [
    ['vines-9', { x: -6.97, y: 0.06, scale: 1.12, flip: true }],
    ['roots', { x: -3.55, y: 3.59, flip: true }],
    ['twig', { x: -0.32, y: 3.59 }],
    ['vines', { x: 2.25, y: 3.59, flip: true }],
    ['branch-small', { x: 5.51, y: 3.6, scale: 1.07, flip: true }],
    ['branch-low', { x: 6.79, y: -0.44, scale: 0.9, flip: true }],
    ['roots-6', { x: -6.56, y: 3.12, angle: 33 }],
    ['branch-5', { x: -6.56, y: 1.51, scale: 0.93, flip: true, angle: 15 }],
    ['twig-7', { x: 6.54, y: 0.79, scale: 1.12, angle: -27 }],
  ],
  woods: [
    ...ROOM_DECOR,
    // A second wood_2 in the grass.
    ['wood_2', { ...ROOM_DECOR[1][1], x: 0.21 }],
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
  ],
  arrowGuns: Array.from({ length: 13 }, (_, i) => ({ x: -5.58 + i * 0.9, y: 3.41, vertical: true, autoStart: false, reload: 1.5 })),
  door: { ...DOOR, allButtons: true },
  onStart: start,
  boy: BOY_START,
};
