import { playSound } from '../audio';
import { BOY_START, prefab, ROOM_DECOR, type Wood } from './common';
import type { LevelApi, LevelLayout } from './layout';

// Bouncing.prefab in Unity: four alike that bounced (0.8) and rolled about at a touch, too hard to
// set and catch (the owner's choice to change it). Here they are stones: no bounce, they stay where
// they are pushed and fly straight up and down. The bigger, the faster they fall (Unity: all
// alike): only so do they come down one after another, as steps.
const stone = (x: number, y: number, scale: number, gravity: number) => ({
  x,
  y,
  ball: { scale, gravity, mass: 0.36745328, bounce: 0, damping: 0, drag: 8 },
});

/** Level68.ToggleFreezeGravity: the balls stop dead where they are, or move again. */
function toggleFreeze(lv: LevelApi) {
  for (const c of lv.crates) c.setFrozen(!c.body.isStatic);
}

const MOVED: Record<number, Partial<Wood[1]>> = {
  0: { x: 3.82 }, // wood_1
  3: { x: 4.27 }, // wood_6
  6: { x: 5.68 }, // wood_6, the big one
};

/**
 * Level68.unity: four balls, heavy stones. The special key turns their gravity over (they fall up, or
 * down again); the lever by the start freezes them in the air, or lets them go. Frozen, they are
 * steps up to the way out, high on the right, past a spike that sinks and rises. No door.
 */
export const fourBalls: LevelLayout = {
  controls: { special: true },
  frame: {
    ceil: [0.3439, 4.2306, 16.667337, 1.4574555],
    rightWall: [7.5817, -0.903, 2.3761976, 4.5],
  },
  rock: {
    seed: 68,
    stones: [
      [-5.4, 0.12, 0.05], [-3.28, 0.17, 0.08], [-1.37, 0.38, 0.18], [-1.12, 0.15, 0.08], [0.3, 0.12, 0.06],
      [2.34, 0.18, 0.08], [4.59, 0.3, 0.15],
    ],
    hollows: [[-0.44, 0.7, 0.09]],
  },
  branches: [
    ['roots-3', { x: -7.09, y: 0.06, scale: 0.64 }],
    ['branch', { x: -3.55, y: 3.6, scale: 1.03, flip: true }],
    ['roots', { x: -0.32, y: 3.58, scale: 0.95 }],
    ['twig', { x: 2.25, y: 3.58, flip: true }],
    ['branch-small', { x: 5.61, y: 3.6, scale: 0.92 }],
    ['vines-5', { x: -6.56, y: 3.02, scale: 1.12, angle: 9 }],
    ['twig-3', { x: -6.56, y: 1.78, scale: 0.88, angle: 38 }],
    ['branch-low', { x: 6.53, y: 0.14, angle: -32 }],
  ],
  woods: [
    ...ROOM_DECOR.map(([n, p], i): Wood => [n, { ...p, ...MOVED[i] }]),
    prefab('wood_21', -7.256, 0.12, { scale: [1.7357736, 1.5] }),
    prefab('wood_25', 7.108, 1.36, { flipY: true }),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_42', -4.88, -1.05),
  ],
  // The biggest on the left: caught by the lever on their way down, they go up to the right.
  crates: [stone(-3.7, 2.95, 2.1, 0.35), stone(-1.8, 1.6, 1.85, 0.28), stone(0.5, 2.92, 1.6, 0.21), stone(2.6, 0.87, 1.4, 0.14)],
  spikes: [{ x: 6.7, y: 1.89, angle: 90, scale: 0.8, hiding: {} }],
  switchers: [{ x: -6.179, y: 0.734, twoSides: true, action: toggleFreeze }],
  special: (lv) => {
    playSound('special');
    for (const c of lv.crates) c.flipGravity();
  },
  boy: BOY_START,
};
