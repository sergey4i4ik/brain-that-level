import Phaser from 'phaser';
import { BOY_START, decorMoved, prefab } from './common';
import type { LevelApi, LevelLayout } from './layout';

/**
 * Level49.SpecialKey: in the air with a key that touches the other boy, the key goes into his
 * hands; otherwise the usual pick up / put down.
 */
function special(lv: LevelApi) {
  const [boy, clone] = lv.boys;
  const key = lv.carryKeys.find((k) => k.holder === boy);
  if (!key || boy.isGrounded) return lv.pickPut();
  if (clone.alive && Phaser.Geom.Rectangle.Overlaps(key.image.getBounds(), clone.rect)) key.handTo(clone);
}

/**
 * Level49.unity (multiBoys Async, canPickKey): a second boy walks upside down along the ceiling,
 * always the other way. The door is up on the right, out of the first boy's reach: he picks up a
 * key (only one of the four is right), jumps and hands it over to the other, who brings it to the
 * door. Spikes rise and sink in the floor and in the ceiling.
 */
export const ceilingBoy: LevelLayout = {
  controls: { special: true },
  rock: {
    seed: 49,
    evenCeiling: true,
    stones: [
      [-4.3, 0.11, 0.06], [-2.24, 0.13, 0.06], [1.29, 0.12, 0.05], [2.62, 0.17, 0.07], [4.09, 0.11, 0.05],
    ],
    hollows: [[-5.36, 0.56, 0.1], [-1.47, 0.56, 0.11]],
  },
  branches: [
    ['branch-small', { x: -6.98, y: 0.06, scale: 0.61 }],
    ['branch-low', { x: -3.55, y: 3.6, scale: 1.05 }],
    ['branch', { x: -0.73, y: 3.6, scale: 1.08 }],
    ['roots', { x: 2.25, y: 3.58, scale: 0.95 }],
    ['branch-small', { x: 5.2, y: 3.6, scale: 0.93, flip: true }],
    ['branch-low', { x: -6.56, y: 2.71, scale: 1.07, flip: true, angle: 20 }],
    ['branch-low', { x: -6.56, y: 1.47, scale: 0.95, flip: true, angle: 21 }],
    ['twig', { x: 6.53, y: -1.16, scale: 0.49, flip: true, angle: -28 }],
  ],
  woods: [
    ...decorMoved({
      0: { x: 3.82 }, // wood_1
      3: { x: 4.27 }, // wood_6
      6: { x: 5.68 }, // wood_6, the big one
    }),
    prefab('wood_21', -7.2941, 0.12, { scale: [1.6989, 1.5] }),
    prefab('wood_25', 7.16, 1.36, { flipY: true }),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_36', 0, -2.12),
    prefab('wood_30', -2.05, -0.51),
    prefab('wood_40', -3.8369815, 0.25416926),
    prefab('wood_32', 2.27, -0.46),
    prefab('wood_27', 5.360037, -0.59232247),
  ],
  // The right wall moved down, leaving the way out above it, by the door.
  frame: {
    ceil: [0.3439, 4.2306, 16.667337, 1.4574555],
    rightWall: [7.5817, -0.903, 2.3761976, 4.5],
  },
  spikes: [
    ...[-3.44, 3.17].map((x) => ({ x, y: -2.09, angle: 90, scale: 0.8, hiding: {} })),
    ...[-4.72, 4.21, 0.2].map((x) => ({ x, y: 3.12, angle: -90, scale: 0.8, hiding: { sink: 'up' as const } })),
  ],
  carryKeys: [
    { x: 2.03, y: -2.09 },
    { x: 6.17, y: -2.05 },
    { x: 5.78, y: -0.06, correct: true },
    { x: -6.23, y: 0.65 },
  ],
  door: { x: 6.25, y: 2.531 },
  special,
  boy: BOY_START,
  moreBoys: [{ x: 3.11, y: 2.97, antigravity: true }],
  mirrorBoys: true,
};
