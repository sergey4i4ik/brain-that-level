import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import type { Key } from '../objects/Key';
import { random } from '../random';
import type { Shuriken } from '../objects/Shuriken';
import { wu } from '../world';
import { BOY_START, DOOR, prefab, ROOM_DECOR, type Wood } from './common';
import { keyCounter, later, showLeft } from './keyCounter';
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

/**
 * Level58: keys one at a time; three shurikens turn up at random, each gone after 3 s, the next 1 s later,
 * until the last key (the owner's choice; in Unity they go on).
 */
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
      const sx = (s.image.x - GAME_WIDTH / 2) / wu(1);
      const sy = -(s.image.y - GAME_HEIGHT / 2) / wu(1);
      return Math.abs(x - sx) < r && Math.abs(y - sy) < r;
    });
  const place = (z: typeof KEYS_ZONE) => {
    for (let i = 0; i < 10; i++) {
      const x = z.x + (random() - 0.5) * z.w;
      const y = z.y + (random() - 0.5) * z.h;
      if (!tooClose(x, y)) return { x, y };
    }
    return { x: 0, y: 0 };
  };

  const check = () => {
    if (key) {
      if (!key.picked) return later(scene, 0.25, check);
      left--;
      showLeft(text, left);
      lv.removeKey(key);
      key = undefined;
    }
    if (left < 1) {
      for (const s of lances) s.vanish(() => lv.removeShuriken(s));
      lances.length = 0;
      return lv.openDoor();
    }
    const p = place(KEYS_ZONE);
    key = lv.addKey(p.x, p.y);
    later(scene, 0.25, check);
  };
  later(scene, 0.25, check);

  // Level58.CreateLance: fades in where there is room, gone after 3 s, another 1 s later.
  const lance = () => {
    if (left < 1) return;
    const p = place(LANCES_ZONE);
    const s = lv.addShuriken(p);
    s.image.setAlpha(0);
    scene.tweens.add({ targets: s.image, alpha: 1, duration: 500 });
    lances.push(s);
    later(scene, 3, () => {
      if (left < 1) return;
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
 * places, each for 3 s. Two springs help up. After the last key the door opens.
 */
export const randomShurikens: LevelLayout = {
  rock: {
    seed: 58,
    stones: [
      [-5.22, 0.18, 0.09], [-3.4, 0.38, 0.17], [-3.15, 0.14, 0.07], [-1.18, 0.2, 0.1], [0.47, 0.4, 0.18],
      [0.74, 0.16, 0.08], [2.46, 0.2, 0.1], [4.48, 0.18, 0.07], [7.15, 0.2, 0.1],
    ],
    hollows: [[3.05, 0.68, 0.11]],
  },
  branches: [
    ['branch-3', { x: -6.72, y: 0.06, scale: 0.55, angle: 2 }],
    ['branch', { x: -3.55, y: 3.6, flip: true }],
    ['roots', { x: -0.32, y: 3.59, scale: 0.95, flip: true }],
    ['twig', { x: 2.25, y: 3.59 }],
    ['branch-small', { x: 5.51, y: 3.6, scale: 0.96, flip: true }],
    ['branch-low', { x: 6.79, y: -0.44, scale: 1.03, flip: true }],
    ['twig-4', { x: -6.56, y: 2.71, scale: 1.1, flip: true, angle: 40 }],
    ['twig-5', { x: 6.54, y: 0.79, scale: 1.12, flip: true, angle: -35 }],
    ['vines-5', { x: -6.56, y: 1.12, scale: 1.12, angle: 16 }],
  ],
  woods: [
    ...ROOM_DECOR,
    // A second big wood_6 in the grass.
    ['wood_6', { ...ROOM_DECOR[6][1], x: -0.14 }],
    ...SOLID,
  ],
  // The second one is new in the port: a single spring had to be pushed to and fro (the owner's choice).
  jumpers: [{ x: -3.679297, y: -2.214 }, { x: 3.88, y: -2.214 }],
  door: DOOR,
  onStart: start,
  boy: BOY_START,
};
