import { BlackHole } from '../objects/BlackHole';
import type { Key } from '../objects/Key';
import { random } from '../random';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { wu } from '../world';
import { BOY_START, DOOR, prefab, ROOM_DECOR, type Wood } from './common';
import { keyCounter, later, showLeft } from './keyCounter';
import type { LevelApi, LevelLayout } from './layout';

const SOLID: Wood[] = [
  prefab('wood_21', -7.5, 0.12),
  prefab('wood_25', 6.89, -0.37),
  prefab('wood_13', -7.66, -1.87),
  prefab('wood_22', -7.25, -2.28),
  prefab('wood_36', 0, -2.12),
  prefab('wood_30', -3.9897287, -1.0649381),
  prefab('wood_30', 0.13, 1.2),
  prefab('wood_32', -4.03, 1.1808194),
  prefab('wood_32', 3.92, -1.22),
  prefab('wood_40', 1.8448375, -0.4484557),
  prefab('wood_40', -1.44, -0.29),
  prefab('wood_27', 3.6722677, 1.1147678),
  prefab('wood_42', 6.35837, 1.07),
];
const KEYS_ZONE = { x: 0.06, y: 0.7, w: 12.09, h: 5.06 };
const HOLES_ZONE = { x: 0, y: 0.6, w: 11.57, h: 4.67 };
const KEYS = 6;
// Bounds.Expand(1) around a wood: half of it on every side.
const MARGIN = 0.5;
// Between the middles of two holes: their full size and 1.1 of clear room (the owner's choice; in Unity
// a hole still growing was measured as small as it was, so they could end up side by side).
const HOLES_APART = 2.6;

type Zone = typeof KEYS_ZONE;
const pointIn = (z: Zone) => ({ x: z.x + (random() - 0.5) * z.w, y: z.y + (random() - 0.5) * z.h });

/**
 * Level64: keys one at a time, somewhere clear of the woods (six to get), while three black holes
 * come and go at random, never close to one another. One that catches the boy restarts the level.
 * After the last key they close for good (the owner's choice; in Unity they go on).
 */
function start(lv: LevelApi) {
  const { scene } = lv;
  const OX = GAME_WIDTH / 2;
  const OY = GAME_HEIGHT / 2;
  let left = KEYS;
  let key: Key | undefined;
  const text = keyCounter(scene, left);
  const holes: BlackHole[] = [];

  const nearWood = (x: number, y: number) =>
    SOLID.some(([, p]) => {
      const [w, h] = p.body ?? [0, 0];
      const [sx, sy] = (p.scale ?? [1, 1]).map(Math.abs);
      return Math.abs(x - p.x) < (w * sx) / 2 + MARGIN && Math.abs(y - p.y) < (h * sy) / 2 + MARGIN;
    });
  const nearHole = (x: number, y: number) =>
    holes.some((h) => Math.hypot(x - (h.image.x - OX) / wu(1), y + (h.image.y - OY) / wu(1)) < HOLES_APART);
  // Level64.GetRndPosition: some tries, else the middle of the room.
  const place = (z: Zone, tooClose: (x: number, y: number) => boolean, tries = 10) => {
    for (let i = 0; i < tries; i++) {
      const p = pointIn(z);
      if (!tooClose(p.x, p.y)) return p;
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
      for (const h of [...holes]) h.close();
      return lv.openDoor();
    }
    const p = place(KEYS_ZONE, nearWood);
    key = lv.addKey(p.x, p.y);
    later(scene, 0.25, check);
  };
  later(scene, 0.25, check);

  // Level64.CreateWhole / OnWholeRemove: each one gone is replaced; BlackWhole.Kill restarts the
  // level after it took the boy.
  const hole = () => {
    if (left < 1 || (lv.over && !holes.length)) return;
    const p = place(HOLES_ZONE, nearHole, 200);
    const h = new BlackHole(scene, OX, OY, p.x, p.y, (h, sucked) => {
      holes.splice(holes.indexOf(h), 1);
      if (sucked) return lv.restart();
      hole();
    });
    // Behind the boys and the key (sorting order 2 against the key's 4 and the boy's 5): he is
    // drawn into it, not covered by it. Keys made later are above it anyway.
    const front = [...lv.boys.map((b) => b.sprite), ...(key ? [key.image] : [])];
    const lowest = front.reduce((a, b) => (scene.children.getIndex(b) < scene.children.getIndex(a) ? b : a));
    scene.children.moveBelow(h.image as Phaser.GameObjects.GameObject, lowest as Phaser.GameObjects.GameObject);
    holes.push(h);
  };
  later(scene, 0, hole);
  later(scene, 0.3, hole);
  later(scene, 0.9, hole);

  const watch = () => {
    for (const h of [...holes]) h.update(lv.boys);
  };
  scene.events.on('update', watch);
  scene.events.once('shutdown', () => {
    scene.events.off('update', watch);
    for (const h of holes) h.destroy();
  });
}

/**
 * Level64.unity: six keys turning up one at a time, and black holes opening at random that draw
 * the boy in. The door opens after the last key.
 */
export const blackHoles: LevelLayout = {
  rock: {
    seed: 64,
    stones: [
      [-5.35, 0.16, 0.08], [-5.15, 0.27, 0.14], [-3.77, 0.13, 0.05], [-1.64, 0.4, 0.18], [-1.38, 0.16, 0.08],
      [1.27, 0.4, 0.18], [2.83, 0.37, 0.18], [3.05, 0.11, 0.05], [4.56, 0.12, 0.05], [7.26, 0.2, 0.1],
    ],
    hollows: [[5.29, 0.56, 0.09]],
  },
  branches: [
    ['roots-4', { x: -7.11, y: 0.06, scale: 0.8, flip: true }],
    ['branch', { x: -3.55, y: 3.6, scale: 0.96, flip: true }],
    ['roots', { x: -0.32, y: 3.59 }],
    ['twig', { x: 2.25, y: 3.59, scale: 1.05 }],
    ['branch-small', { x: 5.51, y: 3.6, scale: 1.07, flip: true }],
    ['roots-2', { x: 6.79, y: -0.44, scale: 1.12 }],
    ['twig-5', { x: -6.56, y: 2.71, scale: 1.12, angle: 32 }],
    ['twig-7', { x: 6.54, y: 1.91, scale: 1.12, angle: -23 }],
    ['branch-low', { x: -6.56, y: 1.51, scale: 0.91, flip: true, angle: 32 }],
  ],
  woods: [...ROOM_DECOR, ...SOLID],
  door: DOOR,
  onStart: start,
  boy: BOY_START,
};
