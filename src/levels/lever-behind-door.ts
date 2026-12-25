import { BOY_START, decorWith, prefab, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

// Two decoration pieces sit elsewhere in this room.
const decor = decorWith([
  ['wood_14', { x: -6.72, y: 1.29, angle: 18.2 }],
  ['wood_8', { x: 2.68 }],
]);

/**
 * Level9.unity: the exit is open, but four hiding spikes guard the floor before it. The lever
 * that puts them down for good is up in a pocket on the left, behind a door; the door opens from
 * the button on the high plank, which needs all four keys (one lies among the hiding spikes).
 */
export const leverBehindDoor: LevelLayout = {
  woods: [
    ...decor,
    ...START_AND_EXIT,
    prefab('wood_36', 0, -2.12),
    prefab('wood_25', -5.72, 1.39, { flipX: true, flipY: true }),
    prefab('wood_30', 1.95, -0.62),
    prefab('wood_32', 3.86, 0.66),
    prefab('wood_22', 0.73, 1.655),
    prefab('wood_27', -2.29, 0.68),
  ],
  spikes: [
    { x: -3.57, y: -2.08, angle: 90, scale: 0.8 },
    ...[7.35, 6.6, 5.85, 5.1].map((x) => ({ x, y: -2.09, angle: 90, scale: 0.8, hiding: {} })),
  ],
  keys: [
    { x: 5.52, y: -1.85 },
    { x: 5.914, y: 0.078 },
    { x: -4.41, y: 1.894 },
    { x: -4.14, y: 0.32 },
  ],
  switchers: [{ x: -6.18, y: 2.1, action: 'hidePeaks' }],
  door: { x: -4.894, y: 2.528 },
  buttons: [{ x: 0.71, y: 4.32, action: 'openDoor' }],
  boy: BOY_START,
};
