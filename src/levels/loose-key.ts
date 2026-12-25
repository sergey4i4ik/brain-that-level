import { BOY_START, DOOR, prefab, ROOM_DECOR } from './common';
import type { LevelLayout } from './layout';

/**
 * Level37.unity: the key lies high on a sloping plank on the left; it is a loose, solid thing
 * here (a Key with a dynamic Rigidbody2D, canPickUp, but no special key in the level), so it
 * cannot be collected, only knocked down and pushed to the door, which it opens at a touch.
 * The lever on the right wall slides the shelf under the slope away by its own width
 * (Level37.MoveDeck: 0.5 s). Two spikes sink into the floor and shoot back up.
 */
export const looseKey: LevelLayout = {
  rock: {
    seed: 37,
    stones: [
      [-5.34, 0.38, 0.16], [-5.08, 0.18, 0.09], [-2.67, 0.18, 0.07], [1.96, 0.2, 0.08], [3.79, 0.28, 0.11],
      [4.9, 0.18, 0.08], [7.25, 0.18, 0.09],
    ],
    hollows: [[5.41, 0.67, 0.11]],
  },
  branches: [
    ['twig', { x: -7.08, y: 0.06, scale: 0.63 }],
    ['vines-3', { x: -3.55, y: 3.6, scale: 0.61, flip: true }],
    ['roots', { x: -0.32, y: 3.59, flip: true }],
    ['branch-small', { x: 2.25, y: 3.6, flip: true }],
    ['vines', { x: 5.1, y: 3.59, scale: 1.04, flip: true }],
    ['roots-4', { x: 6.79, y: -0.44, scale: 0.7 }],
    ['twig-3', { x: -6.56, y: 3.12, scale: 0.77, angle: 41 }],
    ['branch-low', { x: 6.54, y: 1.13, scale: 0.93, angle: -19 }],
  ],
  woods: [
    ...ROOM_DECOR,
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_36', 0, -2.12),
    // Rotation z -0.1917 (quaternion): 22.1° clockwise.
    prefab('wood_21', -4.46, 1.83, { scale: [1.9011, 1.5], angle: -22.1 }),
    prefab('wood_40', 3.61, -0.05),
    prefab('wood_42', 1.71, -0.66),
    prefab('wood_32', 0.5, 0.89),
  ],
  // The deck: wood_18, moved right by its collider's width (1.6686 x 1.5).
  slidingWoods: [{ wood: prefab('wood_18', -4.46, 0.1520999), dx: 1.6686 * 1.5, duration: 0.5 }],
  switchers: [{ x: 6.121, y: 0.236, mirror: true, action: (lv) => lv.slides[0]() }],
  spikes: [
    { x: 3.1001625, y: -2.1090248, angle: 90, scale: 0.8, hiding: {} },
    { x: -3.52, y: -2.11, angle: 90, scale: 0.8, hiding: {} },
  ],
  // Key at localScale 1.3, turned 46.9° clockwise.
  looseKeys: [{ x: -5.54, y: 2.69, angle: -46.9, scale: 1.3 }],
  door: DOOR,
  boy: BOY_START,
};
