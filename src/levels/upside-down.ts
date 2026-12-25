import { BOY_START, DOOR, prefab, ROOM_DECOR } from './common';
import type { LevelLayout } from './layout';

/**
 * Level38.unity: the camera is turned upside down (Level38.Prepare), so the whole level is seen
 * that way. A shuriken rides back and forth low across the room, another vanishes and comes
 * back; a plank in the middle is not there until the lever on the left wall shows it
 * (Level38.OnSwitcher). Two keys, then the button on the right shelf.
 */
export const upsideDown: LevelLayout = {
  upsideDown: true,
  rock: {
    seed: 38,
    stones: [
      [-5.46, 0.41, 0.18], [-5.18, 0.16, 0.08], [-4.26, 0.16, 0.08], [-2.71, 0.12, 0.06], [1.74, 0.18, 0.09],
      [2, 0.38, 0.17], [6.49, 0.19, 0.09], [6.72, 0.31, 0.15],
    ],
    hollows: [[-1.49, 0.67, 0.11], [5.19, 0.56, 0.11]],
  },
  branches: [
    ['branch-small', { x: -5.91, y: 3.6 }],
    ['branch-small', { x: -3.55, y: 3.6, scale: 0.95 }],
    ['roots', { x: -0.32, y: 3.59, scale: 0.96 }],
    ['twig', { x: 2.25, y: 3.59, flip: true }],
    ['branch-low', { x: 5.51, y: 3.6, scale: 1.06 }],
    ['branch-low', { x: 6.79, y: -0.44, flip: true }],
    ['branch-small', { x: -6.56, y: 1.82, angle: 45 }],
    ['branch-low', { x: 6.54, y: 1.88, scale: 1.08, angle: -26 }],
  ],
  woods: [
    ...ROOM_DECOR,
    prefab('wood_21', -7.2455, 0.12, { scale: [1.7458501, 1.5] }),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_36', 0, -2.12),
    prefab('wood_42', -1.51, -0.3476217),
    prefab('wood_40', -3.48, 0.5),
    prefab('wood_40', 6.38, 0.97),
    prefab('wood_5', 3.3976707, 1.88, { flipX: true }),
    prefab('wood_30', -4.506051, 1.6315575),
  ],
  hiddenWoods: [{ group: 1, wood: prefab('wood_32', 0.4626161, 0.7228371) }],
  switchers: [{ x: -6.178, y: 0.736, action: 'showItems1' }],
  shurikens: [
    { x: -2.2, y: 1.43, hiding: {} },
    // LanceMover: from 3.97 between -5.34 and 4.73, 4 s a run; a small one turning once a second.
    { x: 3.97, y: -1.13, scale: 0.4, turn: 1, move: { from: -5.34, to: 4.73, duration: 4 } },
  ],
  spikes: [
    { x: -3.52, y: -2.11, angle: 90, scale: 0.8, hiding: {} },
    { x: 3.1001625, y: -2.1090248, angle: 90, scale: 0.8, hiding: {} },
  ],
  keys: [
    { x: 6.1, y: 0.14 },
    { x: -4.69, y: 3.13 },
  ],
  door: DOOR,
  // Button.prefab with Top / Bottom moved to its root: 2.29 higher in prefab terms.
  buttons: [{ x: 3.7, y: 2.21 + 2.29, action: 'openDoor' }],
  boy: BOY_START,
};
