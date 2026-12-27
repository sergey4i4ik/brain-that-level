import { random } from '../random';
import { label } from '../ui';
import type { Key } from '../objects/Key';
import type { Laser } from '../objects/Laser';
import { BOY_START, prefab, ROOM_DECOR, type Wood } from './common';
import { showLeft } from './keyCounter';
import type { LevelApi, LevelLayout } from './layout';

const SOLID: Wood[] = [
  prefab('wood_13', -7.66, -1.87),
  prefab('wood_22', -7.25, -2.28),
  prefab('wood_21', -7.5857, 0.12, { scale: [1.6683, 1.5] }),
  prefab('wood_25', 7.15, -0.37),
  prefab('wood_30', 0.4, -1.2169493),
  prefab('wood_32', 3.78, -1.261907),
  prefab('wood_27', -3.05, -1.2394282),
  prefab('wood_42', -4.44, 0.019999996),
  prefab('wood_42', -1.27, 0.18),
  prefab('wood_40', 2.01, 0.13999999),
  prefab('wood_40', -6.48, 1.65),
  prefab('wood_4', -3, 1.49, { scale: [0.63839996, 1.5] }),
  prefab('wood_18', 0.38, 1.68, { scale: [0.8082, 1.5] }),
  prefab('wood_19', 4.02, 1.12, { scale: [1.17075, 1.5] }),
];
// KeysZone: where keys turn up (12.2 x 5.4 around (0, 0.53)), never within 0.5 of a wood.
const ZONE = { x: 0, y: 0.53, w: 12.2, h: 5.4 };
const MARGIN = 0.5;
const KEYS = 6;
// lasers: Lazer, (6), (7) across (lazersH), (1)-(4) down from the ceiling (lazersV), (5) the
// one in front of the exit (mainLazer), always on.
const H = [0, 1, 2];
const V = [3, 4, 5, 6];

function tooClose(x: number, y: number) {
  return SOLID.some(([, p]) => {
    const [w, h] = p.body ?? [0, 0];
    const [sx, sy] = (p.scale ?? [1, 1]).map(Math.abs);
    return Math.abs(x - p.x) < (w * sx) / 2 + MARGIN && Math.abs(y - p.y) < (h * sy) / 2 + MARGIN;
  });
}

/** Level41.GetKeyRndPosition: somewhere in the zone clear of the woods (ten tries, else 0, 0). */
function keyPlace() {
  for (let i = 0; i < 10; i++) {
    const x = ZONE.x + (random() - 0.5) * ZONE.w;
    const y = ZONE.y + (random() - 0.5) * ZONE.h;
    if (!tooClose(x, y)) return { x, y };
  }
  return { x: 0, y: 0 };
}

/**
 * Level41: keys one at a time, the lasers taking turns. The last key turns all of them off, not
 * only the exit's as in Unity, and the count goes instead of showing 0 (the owner's choice).
 */
function start(lv: LevelApi) {
  const { scene } = lv;
  let left = KEYS;
  let key: Key | undefined;
  // The count of keys still to find, in the middle of the screen (screen UI in Unity).
  const text = label(scene, scene.cameras.main.width / 2, scene.cameras.main.height / 2, String(left), 120, { originX: 0.5 })
    .setOrigin(0.5)
    .setScrollFactor(0)
    .setDepth(10);
  const later = (s: number, fn: () => void) => scene.time.delayedCall(s * 1000, fn);

  // Level41.CheckKeysAppear, every 0.25 s.
  const check = () => {
    if (key) {
      if (!key.picked) return later(0.25, check);
      left--;
      showLeft(text, left);
      lv.removeKey(key);
      key = undefined;
    }
    if (left < 1) {
      for (const l of lv.lasers) l.off();
      return;
    }
    const p = keyPlace();
    key = lv.addKey(p.x, p.y);
    later(0.25, check);
  };
  later(0.25, check);

  // Level41.SwitchLazers, every 3 s: in each group the one that is on goes off, and 1 s later
  // another of them, at random, comes on.
  const switchGroup = (group: number[]) => {
    const lasers: Laser[] = group.map((i) => lv.lasers[i]);
    const on = lasers.find((l) => l.isActive);
    const off = lasers.filter((l) => !l.isActive);
    const next = off[Math.floor(random() * off.length)];
    on?.off();
    later(1, () => left > 0 && next.on());
  };
  const switchAll = () => {
    if (left < 1) return;
    switchGroup(V);
    switchGroup(H);
    later(3, switchAll);
  };
  later(3, switchAll);
}

/**
 * Level41.unity: no door or button. Six keys turn up one at a time at random in the middle of
 * the room; the counter shows how many are left. Lasers take turns, one across the room and one
 * down from the ceiling at a time, switching every 3 s. The last key switches them all off,
 * the one barring the exit on the right too.
 */
export const timedKeys: LevelLayout = {
  rock: {
    seed: 41,
    stones: [
      [-5.06, 0.15, 0.07], [-2.22, 0.14, 0.07], [-0.77, 0.12, 0.06], [1.16, 0.17, 0.08], [1.39, 0.32, 0.08],
      [3.44, 0.14, 0.07], [4.59, 0.14, 0.07], [6.7, 0.27, 0.08],
    ],
    hollows: [[5.61, 0.66, 0.11]],
  },
  branches: [
    ['branch-low', { x: -3.55, y: 3.6 }],
    ['branch', { x: -0.32, y: 3.6 }],
    ['roots', { x: 2.25, y: 3.59, flip: true }],
    ['branch-small', { x: 5.51, y: 3.6, flip: true }],
    ['vines-2', { x: 7.2, y: -0.44, scale: 0.55, flip: true }],
    ['twig-3', { x: -6.56, y: 3.12, scale: 1.12, angle: 37 }],
    ['twig-1', { x: 6.54, y: 1.2, scale: 0.84, flip: true, angle: -32 }],
    ['vines-5', { x: -6.56, y: 1.02, scale: 0.9, angle: 6 }],
  ],
  woods: [
    ...ROOM_DECOR,
    // A second big wood_6 in the grass.
    ['wood_6', { ...ROOM_DECOR[6][1], x: -0.14 }],
    ...SOLID,
  ],
  lasers: [
    { x: -5.95, y: -2.197, angle: -90, width: 100, autoStart: false },
    { x: -6.412, y: 2.39, angle: -90, width: 100, autoStart: false },
    { x: 6.35, y: 0.53, angle: 90, width: 100 },
    ...[-5.08, -1.92, 1.39, 4.19].map((x, i) => ({ x, y: 3.463, angle: 180, autoStart: i === 1 })),
    { x: 6.85, y: -0.557, angle: 180, width: 14 },
  ],
  onStart: start,
  boy: BOY_START,
};
