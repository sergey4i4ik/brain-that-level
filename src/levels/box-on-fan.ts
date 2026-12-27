import { BOY_START, DOOR, grass, prefab, spikesDown } from './common';
import type { LevelLayout } from './layout';

/**
 * New (not from Unity): fans again. The column on the left takes the boy up to the lever on one
 * side and to the box on the other. The wide fan before the door would throw him onto the spikes
 * over it: the box, pushed down and onto the middle of its grate, shuts it;
 * only just on it, the fan still blows beside the box.
 */
export const boxOnFan: LevelLayout = {
  fans: [
    { x: -3.9, y: -2.465, blows: 'up', mouth: 0.95, reach: 4.6 },
    { x: 3.3, y: -2.465, blows: 'up', mouth: 1.5, reach: 3 },
  ],
  extraFrame: [[3.3, 2.325, 2.1, 2.45]],
  spikes: [...spikesDown(-4.2, -3.6, 2), ...spikesDown(2.48, 4.12, 4, 0.715)],
  crates: [{ x: -0.9, y: 1.66 }],
  switchers: [{ x: -6.19, y: 0.8, action: 'openDoor' }],
  door: DOOR,
  boy: BOY_START,
  woods: [
    ...grass([2, -5.4], [4, -2.6], [1, -0.6], [5, 1.4], [3, 5], [6, 7]),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_21', -7.15, 0.12, { scale: [1.79, 1.5] }),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_11', -1.0, 1.1, { look: 'wood_5' }),
  ],
  rock: {
    seed: 84,
    stones: [[-5.7, 0.2, 0.1], [-1.5, 0.22, 0.1], [1.9, 0.16, 0.07], [5.4, 0.24, 0.11], [7.2, 0.2, 0.09]],
    hollows: [[0.4, 0.62, 0.1]],
  },
  branches: [
    ['twig', { x: -5.9, y: 3.6, scale: 0.8 }],
    ['vines', { x: -0.8, y: 3.59, scale: 0.9 }],
    ['branch-small', { x: 5.2, y: 3.6, scale: 0.9 }],
    ['branch-5', { x: 6.54, y: 1.9, scale: 0.95 }],
    ['vines-5', { x: 6.54, y: 0.75, scale: 0.95, flip: true, angle: -10 }],
    ['roots-2', { x: -7.02, y: 0.03, scale: 1.1 }],
    ['twig-7', { x: 7.4, y: -0.44, scale: 0.9 }],
  ],
};
