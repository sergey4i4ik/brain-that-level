import { playSound } from '../audio';
import { BOY_START, prefab, ROOM_DECOR, type Wood } from './common';
import type { LevelApi, LevelLayout } from './layout';

// Bouncing.prefab: wood_47 at 1.8, bounciness 0.8, mass 0.367; here linear damping 0.25.
const ball = (x: number, y: number) => ({ x, y, ball: { scale: 1.8, mass: 0.36745328, bounce: 0.8, damping: 0.25 } });

/** Level68.ToggleFreezeGravity: the balls stop dead where they are, or move again. */
function toggleFreeze(lv: LevelApi) {
  for (const c of lv.crates) c.setFrozen(!c.body.isStatic);
}

const MOVED: Record<number, Partial<Wood[1]>> = {
  3: { x: 5.2 }, // wood_43
  6: { x: 6.53, y: 0.14 }, // wood_35
  7: { x: -6.53, y: 2.29 }, // wood_14
  8: { x: 3.82 }, // wood_1
  11: { x: 4.27 }, // wood_6
  14: { x: 5.68 }, // wood_6, the big one
};

/**
 * Level68.unity: four bouncing balls. The special key turns their gravity over (they fall up, or
 * down again); the lever by the start freezes them in the air, or lets them go. Frozen, they are
 * steps up to the way out, high on the right, past a spike that sinks and rises. No door.
 */
export const fourBalls: LevelLayout = {
  controls: { special: true },
  frame: {
    ceil: [0.3439, 4.2306, 16.667337, 1.4574555],
    rightWall: [7.5817, -0.903, 2.3761976, 4.5],
  },
  woods: [
    ...ROOM_DECOR.map(([n, p], i): Wood => [n, { ...p, ...MOVED[i] }]),
    prefab('wood_21', -7.256, 0.12, { scale: [1.7357736, 1.5] }),
    prefab('wood_25', 7.108, 1.36, { flipY: true }),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_42', -4.88, -1.05),
  ],
  crates: [ball(-5.16, 2.95), ball(-2.82, 1.6), ball(4.85, 2.92), ball(4.58, 0.87)],
  spikes: [{ x: 6.7, y: 1.89, angle: 90, scale: 0.8, hiding: {} }],
  switchers: [{ x: -6.179, y: 0.734, twoSides: true, action: toggleFreeze }],
  special: (lv) => {
    playSound('special');
    for (const c of lv.crates) c.flipGravity();
  },
  boy: BOY_START,
};
