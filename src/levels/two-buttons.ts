import { BOY_START, decorWith, DOOR, prefab, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * Level8.unity: the door opens only while both buttons are down at once (checkAllButtonsPressed),
 * so the box, up on the left plank, has to be brought down onto one of them while the boy stands
 * on the other. A plank rides up and down in the middle.
 */
export const twoButtons: LevelLayout = {
  woods: [
    ...decorWith([['wood_8', { x: 2.68 }]]),
    ...START_AND_EXIT,
    prefab('wood_36', 0, -2.12),
    prefab('wood_5', 3.85, 1.15, { flipX: true }),
    prefab('wood_4', -4.32, -0.619, { scale: [1, 1.5] }),
    prefab('wood_18', -2.21, 1.71, { scale: [1.2, 1.5] }),
  ],
  // FloatingStartPosition / FloatingEndPosition, 3 s each way; it first heads down.
  floating: [{ x: 0.83, y: 1.01, from: 1.6, to: -0.89, duration: 3, vertical: true }],
  crates: [{ x: -2.44, y: 2.8 }],
  spikes: [
    { x: 1.91, y: -2.08, angle: 90, scale: 0.8 },
    { x: -3.87, y: -2.11, angle: 90, scale: 0.8, hiding: {} },
  ],
  door: { ...DOOR, allButtons: true },
  buttons: [
    { x: -4.33, y: 1.98, action: 'openDoor' },
    { x: 3.969, y: 3.771, action: 'openDoor' },
  ],
  boy: BOY_START,
};
