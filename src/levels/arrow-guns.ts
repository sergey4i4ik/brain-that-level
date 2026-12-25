import { BOY_START, decorMoved, DOOR, prefab, ROOM_DECOR } from './common';
import type { LevelLayout } from './layout';

/**
 * Level39.unity: four arrow guns, one on the left wall shooting right and three under the
 * ceiling shooting down. The way across is a chain of blocks that appear for a while and fade
 * (Hidding): three come back by themselves on a loop; landing on one makes the next appear.
 * Two keys, then the button on the middle shelf; a shuriken spins low on the left.
 */
export const arrowGuns: LevelLayout = {
  frame: { ceil: [0.02, 4.075, 16.02, 1.1463772] },
  rock: {
    seed: 39,
    stones: [
      [-5.27, 0.11, 0.05], [-0.97, 0.18, 0.09], [0.42, 0.36, 0.18], [0.65, 0.14, 0.07], [4.31, 0.16, 0.08],
      [4.51, 0.29, 0.13], [5.62, 0.12, 0.06], [6.64, 0.11, 0.05],
    ],
    hollows: [[-1.55, 0.61, 0.12], [2.87, 0.6, 0.1]],
  },
  branches: [
    ['vines', { x: -5.5, y: 3.58, flip: true }],
    ['branch-small', { x: -3.55, y: 3.6, scale: 0.96, flip: true }],
    ['roots', { x: -0.84, y: 3.58, flip: true }],
    ['twig', { x: 2.25, y: 3.58, scale: 0.93, flip: true }],
    ['branch-low', { x: 4.69, y: 3.6, scale: 0.9 }],
    ['branch-low', { x: 6.79, y: -0.44, scale: 1.04, flip: true }],
    ['branch-small', { x: 6.54, y: 2.29, scale: 0.97, flip: true, angle: -50 }],
  ],
  woods: [
    ...decorMoved({
      6: { x: -0.27 }, // wood_6, the big one
    }),
    // One more wood_7 in the grass, like ROOM_DECOR's.
    ['wood_7', { ...ROOM_DECOR[4][1], x: 6.84 }],
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_19', -2.35, 1.4),
    prefab('wood_42', 6.251268, 1.17),
  ],
  // Hidding blocks; next: the index landing on it starts.
  hiddingWoods: [
    { wood: prefab('wood_42', -4.33, -1.27), auto: true, start: 1 },
    { wood: prefab('wood_40', 0.16, -1.16), auto: true, start: 3, next: 2 },
    { wood: prefab('wood_42', 2.25, -0.48), next: 3 },
    { wood: prefab('wood_40', 4.58, -0.85) },
    { wood: prefab('wood_40', 4.71, 1.79), auto: true, start: 5, next: 5 },
    { wood: prefab('wood_42', 3.6, -0.13), next: 6 },
    { wood: prefab('wood_40', 2.39, 1.13), next: 7 },
    { wood: prefab('wood_42', 0.69, 0.97) },
  ],
  arrowGuns: [
    { x: -6.3559, y: 1.04, start: 1.5, reload: 2 },
    { x: -4.83, y: 3.409, vertical: true, reload: 1.5 },
    { x: 0.04, y: 3.405, vertical: true, start: 2.5, reload: 1.5 },
    { x: 3.97, y: 3.405, vertical: true, start: 3, reload: 2 },
  ],
  shurikens: [{ x: -3.13, y: -1.68 }],
  keys: [
    { x: 5.82, y: 0.14535859 },
    { x: 5.25, y: 3.21 },
  ],
  door: DOOR,
  // Button.prefab with Top / Bottom moved to its root: 2.29 higher in prefab terms.
  buttons: [{ x: -2.402978, y: 1.7548984 + 2.29, action: 'openDoor' }],
  boy: BOY_START,
};
