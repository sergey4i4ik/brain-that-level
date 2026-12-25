import { BOY_START, decorWith, DOOR, prefab, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * Level20.unity: the room is dark; the boy carries a light. Six keys to find around the room
 * before the button on the high right plank opens the door. A plank glides left and right.
 */
export const darkRoom: LevelLayout = {
  dark: true,
  woods: [
    ...decorWith([['wood_35', { x: 6.57, y: 1.66 }]]),
    ...START_AND_EXIT,
    prefab('wood_36', 0, -2.12),
    prefab('wood_40', 1.6312171, -0.84281904),
    prefab('wood_32', 0.01, 1.54),
    prefab('wood_19', 5.5615187, 2.0488966),
    prefab('wood_42', 3.4165998, 1.2535286),
    prefab('wood_30', -3.5443456, 1.3233111),
    prefab('wood_18', -6.388425, 1.98),
  ],
  // FloatingStartPosition / FloatingEndPosition, 7 s each way.
  floating: [{ x: -4.4, y: -0.03, from: -4.98, to: 4.1, duration: 7 }],
  spikes: [
    { x: -3.52, y: -2.11, angle: 90, scale: 0.8, hiding: {} },
    { x: 2.98, y: -2.11, angle: 90, scale: 0.8, hiding: {} },
  ],
  keys: [
    { x: -6.190001, y: 0.5461499 },
    { x: 6.05, y: 0.15 },
    { x: -5.8592944, y: 3.241411 },
    { x: 0.19, y: 3.15 },
    { x: 5.71, y: -2.12 },
    { x: -4.85, y: -0.96 },
  ],
  door: DOOR,
  // Button.prefab with Top / Bottom moved to its root: 2.29 higher in prefab terms.
  buttons: [{ x: 5.57, y: 2.41 + 2.29, action: 'openDoor' }],
  boy: BOY_START,
};
