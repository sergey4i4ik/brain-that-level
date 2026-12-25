import type { Key } from '../objects/Key';
import type { Shuriken } from '../objects/Shuriken';
import { wu } from '../world';
import { BOY_START, decorMoved, DOOR, prefab, ROOM_DECOR, type Wood } from './common';
import { keyCounter, later } from './keyCounter';
import type { LevelApi, LevelLayout } from './layout';

const SOLID: Wood[] = [
  prefab('wood_13', -7.66, -1.87),
  prefab('wood_22', -7.25, -2.28),
  prefab('wood_21', -7.5857, 0.12, { scale: [1.6683, 1.5] }),
  prefab('wood_25', 7.15, -0.37),
];
const KEYS_ZONE = { x: -0.01, y: 0.7, w: 12.22, h: 5.06 };
const LANCES_ZONE = { x: 0.04, y: 0.93, w: 10.77, h: 3.43 };
const KEYS = 8;
// Bounds.Expand(1): half a unit on every side.
const MARGIN = 0.5;

/** Level58: keys one at a time; three shurikens turn up at random, each gone after 3 s, the next 1 s later. */
function start(lv: LevelApi) {
  const { scene } = lv;
  let left = KEYS;
  let key: Key | undefined;
  const text = keyCounter(scene, left);
  const lances: Shuriken[] = [];

  // Level58.IsTooCloseToWood: within the woods' bounds (plus margin) or near a shuriken.
  const tooClose = (x: number, y: number) =>
    SOLID.some(([, p]) => {
      const [w, h] = p.body ?? [0, 0];
      const [sx, sy] = (p.scale ?? [1, 1]).map(Math.abs);
      return Math.abs(x - p.x) < (w * sx) / 2 + MARGIN && Math.abs(y - p.y) < (h * sy) / 2 + MARGIN;
    }) ||
    lances.some((s) => {
      const r = s.image.displayWidth / wu(1) / 2 + MARGIN;
      const sx = (s.image.x - scene.cameras.main.width / 2) / wu(1);
      const sy = -(s.image.y - scene.cameras.main.height / 2) / wu(1);
      return Math.abs(x - sx) < r && Math.abs(y - sy) < r;
    });
  const place = (z: typeof KEYS_ZONE) => {
    for (let i = 0; i < 10; i++) {
      const x = z.x + (Math.random() - 0.5) * z.w;
      const y = z.y + (Math.random() - 0.5) * z.h;
      if (!tooClose(x, y)) return { x, y };
    }
    return { x: 0, y: 0 };
  };

  const check = () => {
    if (key) {
      if (!key.picked) return later(scene, 0.25, check);
      left--;
      text.setText(String(left));
      lv.removeKey(key);
      key = undefined;
    }
    if (left < 1) return lv.openDoor();
    const p = place(KEYS_ZONE);
    key = lv.addKey(p.x, p.y);
    later(scene, 0.25, check);
  };
  later(scene, 0.25, check);

  // Level58.CreateLance: fades in where there is room, gone after 3 s, another 1 s later.
  const lance = () => {
    const p = place(LANCES_ZONE);
    const s = lv.addShuriken(p);
    s.image.setAlpha(0);
    scene.tweens.add({ targets: s.image, alpha: 1, duration: 500 });
    lances.push(s);
    later(scene, 3, () => {
      lances.splice(lances.indexOf(s), 1);
      lv.removeShuriken(s);
      later(scene, 1, lance);
    });
  };
  lance();
  lance();
  lance();
}

/**
 * Level58.unity: eight keys turn up one at a time at random; three shurikens appear at random
 * places, each for 3 s. A spring helps up. After the last key the door opens.
 */
export const randomShurikens: LevelLayout = {
  woods: [
    ...decorMoved({ 7: { x: -6.54, y: 0.71 } }), // wood_14
    // A second big wood_6 in the grass.
    ['wood_6', { ...ROOM_DECOR[14][1], x: -0.14 }],
    ...SOLID,
  ],
  jumpers: [{ x: -3.679297, y: -2.214 }],
  door: DOOR,
  onStart: start,
  boy: BOY_START,
};
