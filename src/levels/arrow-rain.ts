import type { Key } from '../objects/Key';
import { BOY_START, DOOR, prefab, ROOM_DECOR } from './common';
import { inZone, keyCounter, later } from './keyCounter';
import type { LevelApi, LevelLayout } from './layout';

const KEYS = 10;
const ZONE: [number, number, number, number] = [-0.02, -1.57, 11.44, 1.31];

/** Level44: keys one at a time low in the room, while 7 of the 13 guns fire every 2.3 s. */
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
      text.setText(String(left));
      lv.removeKey(key);
      key = undefined;
    }
    if (left < 1) return lv.openDoor();
    const p = inZone(ZONE);
    key = lv.addKey(p.x, p.y);
    later(scene, 0.25, check);
  };
  later(scene, 0.25, check);

  // Level44.ShootArrows: seven guns at random.
  const shoot = () => {
    const guns = [...lv.arrowGuns].sort(() => Math.random() - 0.5).slice(0, 7);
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
  woods: [
    ...ROOM_DECOR,
    // A second wood_2 in the grass.
    ['wood_2', { ...ROOM_DECOR[9][1], x: 0.21 }],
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
