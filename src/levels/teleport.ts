import { BOY_START, decorWith, DOOR, prefab, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * Level18.unity: the button is on the high plank on the left, out of reach, but a teleport on
 * the tall block in the middle leads to its twin up there (and back). A plank rises and falls
 * on the right; spikes come and go along the floor.
 */
export const teleport: LevelLayout = {
  woods: [
    ...decorWith([['wood_35', { x: 6.57, y: 1.66 }]]),
    ...START_AND_EXIT,
    prefab('wood_4', -3.7772, 1.4635, { scale: [1.8828, 1.5] }),
    prefab('wood_22', 1.9, 1.15, { scale: [1.53, 2] }),
  ],
  spikes: [-3.79, -1.39, 0.54, 3.57].map((x) => ({ x, y: -2.08, angle: 90, scale: 0.8, hiding: {} })),
  floating: [{ x: 4.57, y: 0.75, from: 1.5, to: -1.18, duration: 3, vertical: true }],
  teleports: [
    { x: 1.8, y: 1.767, target: 1 },
    { x: -2.82, y: 2.049, baseY: -0.395, target: 0 },
  ],
  door: DOOR,
  // Button.prefab with Top / Bottom moved to its root: 2.29 higher in prefab terms.
  buttons: [{ x: -4.75, y: 1.77 + 2.29, action: 'openDoor' }],
  boy: BOY_START,
};
