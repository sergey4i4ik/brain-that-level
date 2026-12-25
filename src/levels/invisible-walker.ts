import { BOY_START, DOOR, prefab, ROOM_DECOR } from './common';
import type { LevelLayout } from './layout';

let lastMove: number | undefined;

/**
 * Level60.unity: the boy fades out while he walks (0.4 s) and back in when he stops (1.2 s), so he
 * cannot be seen moving among the shurikens that come and go. Four keys, then the button.
 */
export const invisibleWalker: LevelLayout = {
  rock: {
    seed: 60,
    stones: [
      [-5.26, 0.32, 0.14], [-5.05, 0.12, 0.06], [-2.84, 0.31, 0.14], [1.15, 0.27, 0.14], [1.36, 0.19, 0.09],
      [3.75, 0.12, 0.06], [7.22, 0.14, 0.06],
    ],
    hollows: [[-1.26, 0.46, 0.08]],
  },
  branches: [
    ['twig-6', { x: -7.08, y: 0.06, scale: 1.12, flip: true, angle: -13 }],
    ['roots', { x: -3.96, y: 3.58 }],
    ['twig', { x: 0.5, y: 3.58, scale: 1.06 }],
    ['roots-2', { x: 2.25, y: 3.6, scale: 0.94 }],
    ['branch-small', { x: 5.51, y: 3.6, flip: true }],
    ['branch-low', { x: 6.79, y: -0.44, scale: 1.05, flip: true }],
    ['branch-1', { x: -6.56, y: 2.71, scale: 0.59, angle: 15 }],
    ['vines-5', { x: -6.56, y: 1.81, scale: 1.03, angle: 14 }],
    ['twig-3', { x: 6.54, y: 1.55, scale: 1.12, flip: true, angle: -37 }],
  ],
  woods: [
    ...ROOM_DECOR,
    prefab('wood_21', -7.3592, 0.12, { scale: [1.63605, 1.5] }),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_36', 0, -2.12),
    prefab('wood_40', -1.61, -0.69),
    prefab('wood_40', 3.61, -0.3),
    prefab('wood_40', -2.63, 1.65),
    prefab('wood_42', 1.7436851, -0.7537015),
    prefab('wood_42', -3.78, -0.39),
    prefab('wood_42', -0.81, 0.82),
    prefab('wood_19', 1.75, 1.79),
  ],
  frame: { ceil: [0.02, 4.1261, 16.02, 1.2485776] },
  spikes: [
    { x: 3.16, y: 3.13, angle: -90, scale: 0.8, hiding: { sink: 'up' } },
    { x: -3.5, y: -2.11, angle: 90, scale: 0.8, hiding: {} },
    { x: 3.08, y: -2.11, angle: 90, scale: 0.8, hiding: {} },
  ],
  shurikens: [
    { x: -0.032278635, y: -0.861992, hiding: { start: 1 } },
    { x: -4.75, y: 0.37, hiding: { start: 3 } },
    { x: 4.7, y: 0.65, hiding: { start: 2 } },
    { x: -1.63, y: 2.65, hiding: { start: 4 } },
  ],
  keys: [
    { x: -6.1615195, y: 0.6324166 },
    { x: 5.56, y: -2.07 },
    { x: -2.91, y: 3.12 },
    { x: 6.1, y: 0.11 },
  ],
  // Button.prefab with Top / Bottom moved to its root: 2.29 higher in prefab terms.
  buttons: [{ x: 1.9243664, y: 2.1436787 + 2.29, action: 'openDoor' }],
  door: DOOR,
  onStart: () => (lastMove = undefined),
  // Level60.SetBoyMove: walking, he fades away; standing, he comes back.
  onMove: (lv, dir) => {
    if (dir === lastMove || !lv.boy) return;
    lastMove = dir;
    const sprite = lv.boy.sprite;
    lv.scene.tweens.killTweensOf(sprite);
    lv.scene.tweens.add({ targets: sprite, alpha: dir ? 0 : 1, duration: dir ? 400 : 1200, ease: 'Linear' });
  },
  boy: BOY_START,
};
