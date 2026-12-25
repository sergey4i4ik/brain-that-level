import { BOY_START, decorMoved, DOOR, prefab } from './common';
import type { LevelLayout } from './layout';

/**
 * Level38.unity: the camera is turned upside down (Level38.Prepare), so the whole level is seen
 * that way. A shuriken rides back and forth low across the room, another vanishes and comes
 * back; a plank in the middle is not there until the lever on the left wall shows it
 * (Level38.OnSwitcher). Two keys, then the button on the right shelf.
 */
export const upsideDown: LevelLayout = {
  upsideDown: true,
  woods: [
    ...decorMoved({
      6: { x: 6.64, y: 1.88 }, // wood_35
      7: { x: -7.13, y: 2.02, angle: 26.7 }, // wood_14
    }),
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
