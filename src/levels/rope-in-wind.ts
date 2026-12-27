import { BOY_START, DOOR, grass, prefab, spikesUp, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * New (not from Unity): a rope in the wind. It leans away from the fan, and the gap after it is too
 * wide for a common swing: with the wind behind him the boy flies much farther. The key hangs on the
 * other side, where he has to rock himself against the wind.
 */
export const ropeInWind: LevelLayout = {
  fans: [{ x: -6.2, y: 1.05, blows: 'right', mouth: 1.35, reach: 11 }],
  ropes: [{ x: -2.2, length: 3.7 }],
  spikes: spikesUp(-2.7, 4.1, 14),
  keys: [{ x: -4.3, y: 1.35 }],
  door: DOOR,
  buttons: [{ x: 5.15, y: 0, action: 'openDoor' }],
  boy: BOY_START,
  woods: [
    ...grass([2, -5.3], [4, -4.6], [6, 7]),
    ...START_AND_EXIT,
    prefab('wood_27', -3.7, -1.25, { look: 'wood_30' }),
  ],
  rock: {
    seed: 88,
    stones: [[-5.6, 0.2, 0.1], [-3.2, 0.16, 0.07], [7.2, 0.2, 0.09]],
    hollows: [[-4.05, 0.56, 0.09]],
  },
  branches: [
    ['twig-2', { x: -4.6, y: 3.6, scale: 0.9, flip: true }],
    ['vines', { x: 1.0, y: 3.59, scale: 0.9 }],
    ['branch-2', { x: 4.9, y: 3.6, scale: 0.8, flip: true }],
    ['twig-5', { x: -6.56, y: 2.7, scale: 1, angle: 20 }],
    ['branch-4', { x: 6.54, y: 1.5, scale: 0.9, flip: true, angle: -8 }],
    ['vines-1', { x: -7, y: 0.05, scale: 0.75 }],
    ['twig-7', { x: 7.4, y: -0.44, scale: 0.9 }],
  ],
};
