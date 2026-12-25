import { playSound } from '../audio';
import { BOY_START, DOOR, prefab, ROOM_DECOR } from './common';
import type { LevelApi, LevelLayout } from './layout';

let small = false;

/** Level77.SetScale: half size jumping 3.5, or full size jumping 5.7. */
function setSmall(lv: LevelApi, on: boolean) {
  small = on;
  lv.boy?.setSize(on ? 0.5 : 1);
  lv.boy?.tune({ jump: on ? 3.5 : 5.7 });
}

// Upright pieces (rotated 90°): wood_21 and wood_40 posts.
const post = (name: 'wood_21' | 'wood_40', x: number, y: number, sx: number) => prefab(name, x, y, { scale: [sx, 1.5], angle: 90 });

/**
 * Level77.unity: a maze of narrow passages. The special key shrinks the boy to half his size (he
 * then jumps lower), and back. Three keys high up under spikes that come and go, and a button on
 * a ledge on the right that opens the door once they are taken.
 */
export const shrinkingBoy: LevelLayout = {
  controls: { special: true },
  frame: { ceil: [0.02, 4.1298, 16.02, 1.2558978] },
  rock: {
    seed: 77,
    stones: [
      [-5.1, 0.18, 0.09], [-3.95, 0.19, 0.09], [-2.15, 0.12, 0.04], [0.25, 0.11, 0.05], [2.37, 0.3, 0.15],
      [2.6, 0.19, 0.09], [4.52, 0.41, 0.18], [4.77, 0.12, 0.06], [6.78, 0.14, 0.06],
    ],
    hollows: [[-3.29, 0.63, 0.11], [-0.84, 0.57, 0.12]],
  },
  branches: [
    ['branch-low', { x: -7.09, y: 0.06, scale: 0.69, flip: true }],
    ['branch-low', { x: -3.55, y: 3.6, scale: 0.95 }],
    ['twig', { x: 2.25, y: 3.58, scale: 1.06 }],
    ['branch-small', { x: 5.51, y: 3.6, scale: 1.04, flip: true }],
    ['branch-low', { x: 6.79, y: -0.44, flip: true }],
    ['branch-low', { x: -6.56, y: 2.71, scale: 1.08, flip: true, angle: 27 }],
    ['branch-small', { x: -6.56, y: 1.51, scale: 1.04, angle: 47 }],
    ['twig', { x: 6.54, y: 0.79, scale: 0.69, flip: true, angle: -28 }],
  ],
  woods: [
    ...ROOM_DECOR,
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_25', 6.89, -0.37),
    post('wood_21', -5.43, -0.78, 1.1617501),
    post('wood_21', 3.7, 0.3721, 1.5113969),
    prefab('wood_21', -3.8866, -1.82, { scale: [1.6191311, 1.5] }),
    prefab('wood_21', 0.9725, 0.39, { scale: [2.0176983, 1.5] }),
    prefab('wood_21', 2.211, -1.82, { scale: [3.2529962, 1.5] }),
    post('wood_21', -1.61, -1.0757, 1.2818749),
    post('wood_21', -1, -0.4599, 1.5136302),
    post('wood_21', -1.58, 2.17, 1.2818749),
    prefab('wood_4', -4.49, 0.55, { scale: [1.0725825, 1.5] }),
    post('wood_40', -2.69, -0.47, 1.5),
    post('wood_40', -0.181, 3.2095, 1.7347502),
    post('wood_40', -0.181, 1.7298, 2.4756002),
    post('wood_40', 2.35, 1.584, 1.7512501),
    prefab('wood_40', 2.55, 1.896, { scale: [1.7512501, 1.5] }),
    prefab('wood_11', -3.64, -1.01, { scale: [1.0944, 1.3515] }),
    prefab('wood_11', 1.7891, -1.05, { scale: [2.0123827, 1.3515] }),
    prefab('wood_11', 1.1047, 1.17, { scale: [1.393059, 1.3515] }),
    prefab('wood_11', -3, 1.8, { scale: [0.55628353, 1.3515] }),
    prefab('wood_11', -1.231, 1.012, { scale: [0.35835788, 1.3515] }),
    prefab('wood_19', 4.22, 2.1),
  ],
  spikes: [
    { x: -2.135, y: 0.02, angle: 180, scale: 0.8 },
    ...[-4.999, -3.12, -1].map((x) => ({ x, y: 3.14, angle: -90, scale: 0.8, hiding: { sink: 'up' as const } })),
    { x: 4.659, y: -1.298, angle: 90, scale: 0.8 },
    { x: 0.869, y: -0.039, angle: -90, scale: 0.8 },
    { x: 2.422, y: -0.039, angle: -90, scale: 0.8 },
    { x: 6.06, y: 1.76, angle: 180, scale: 0.8, hiding: { sink: 'right' } },
  ],
  shurikens: [{ x: 1.05, y: 2.57 }],
  keys: [
    { x: -4.95, y: 3.06 },
    { x: -0.97, y: 3.06 },
    { x: -3.09, y: 3.15 },
  ],
  buttons: [{ x: 4.2041445, y: 2.447 + 2.29, action: 'openDoor' }],
  door: DOOR,
  onStart: (lv) => setSmall(lv, false),
  special: (lv) => {
    playSound('special');
    setSmall(lv, !small);
  },
  boy: BOY_START,
};
