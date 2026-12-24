import { BOY_START, decorWith, DOOR, prefab } from './common';
import type { LevelLayout } from './layout';

/**
 * Level33.unity: a magnet on a track under the ceiling (left), driven from the joystick on the
 * middle ledge: standing at the joystick brings up its arrows and drop button. The ball on the
 * right has to be brought under the magnet, picked up and dropped onto the button on the left
 * ledge. Spikes sink into the floor and shoot back up.
 */
export const level33: LevelLayout = {
  woods: [
    ...decorWith([
      ['wood_16', { x: -2.86, y: 3.63 }],
      ['wood_3', { x: -4.95 }],
      ['wood_8', { x: 1.05 }],
    ]),
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_19', 3.61, 0.76),
    prefab('wood_18', -4.6, 1.546),
    prefab('wood_4', 0.36, 1.66, { scale: [0.91, 1.5] }),
    prefab('wood_18', -0.18, 3.024, { angle: 90 }),
    prefab('wood_40', 4.7613316, -1.3875673),
  ],
  // wood_47 with linear damping 0.9.
  crates: [{ x: 3.47, y: 1.58, ball: { damping: 0.9 } }],
  // panel: moved from Unity's (0.49, 1.02) under the joystick to above the left arrows, under the
  // free left thumb; kept above the arrows' touch zones (they reach y -0.9).
  magnet: { x: -3.73, y: 3.184, joystick: { x: 0.263, y: 2.144 }, panel: { x: -5.1, y: -0.55 } },
  spikes: [-3.72, -0.63, 2.17].map((x) => ({ x, y: -2.11, angle: 90, scale: 0.8, hiding: {} })),
  door: DOOR,
  // Button.prefab with Top / Bottom moved to its root: 2.29 higher in prefab terms.
  buttons: [{ x: -4.6, y: 1.85 + 2.29, action: 'openDoor' }],
  boy: BOY_START,
};
