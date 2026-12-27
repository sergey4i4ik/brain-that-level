import { BOY_START, DOOR, prefab, ROOM_DECOR, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * New (not from Unity): the first level with bombs. Picked up, a bomb is lit. One is for the stones
 * the key is shut in, up on the plank; one for the bottom of the wall across the room. The button
 * behind it needs the key.
 */
export const bomb: LevelLayout = {
  controls: { special: true },
  tube: { x: -1.95, y: 3.05 },
  bombs: [{ x: -1.95, y: 3.05 }],
  cracked: [
    { x: 1.75, y: -1.565, w: 0.7, h: 1.8 },
    { x: -4.45, y: 0.8, w: 0.9, h: 0.9, hollow: true },
  ],
  extraFrame: [[1.75, 1.6, 0.7, 4.53]],
  keys: [{ x: -4.45, y: 0.8 }],
  spikes: [{ x: 4.75, y: -2.08, angle: 90, scale: 0.8 }],
  door: DOOR,
  buttons: [{ x: 3.35, y: 0, action: 'openDoor' }],
  boy: BOY_START,
  woods: [
    ...ROOM_DECOR.filter((_, i) => i !== 0 && i !== 3 && i !== 5 && i !== 1),
    ['wood_2', { x: -3.3, y: -2.27 }],
    ['wood_8', { x: 0.35, y: -2.32, scale: [1.3, 1.3] }],
    ...START_AND_EXIT,
    prefab('wood_27', -0.75, -1.16, { look: 'wood_30' }),
    prefab('wood_18', -3.7, 0.19),
  ],
  rock: {
    seed: 83,
    stones: [[-5.6, 0.26, 0.12], [-2.7, 0.16, 0.07], [0.95, 0.2, 0.09], [5.35, 0.24, 0.11], [7.2, 0.2, 0.09]],
    hollows: [[-0.6, 0.62, 0.1]],
  },
  branches: [
    ['branch-3', { x: -5.2, y: 3.6, scale: 0.9 }],
    ['twig', { x: 0.1, y: 3.6, scale: 0.8, flip: true }],
    ['vines', { x: 4.0, y: 3.59, scale: 0.9 }],
    ['twig-4', { x: -6.56, y: 2.3, scale: 1.05, flip: true, angle: 25 }],
    ['roots-6', { x: 6.54, y: 1.5, scale: 1.05, flip: true, angle: -25 }],
    ['vines-4', { x: -7.0, y: 0.05, scale: 0.67, flip: true }],
    ['branch-small', { x: 7.2, y: -0.42, scale: 0.8 }],
  ],
};
