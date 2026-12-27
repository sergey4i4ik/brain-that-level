import { BOY_START, DOOR, prefab, ROOM_DECOR, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * New (not from Unity): the first level with fans. The one in the floor carries the boy up to the
 * plank with the button, if he steers out of it before the spikes over it. The one by the door
 * blows harder than he can walk: the box, pushed ahead of him, keeps the wind off, and at the end
 * jams the blades and is the step over the fan.
 */
export const wind: LevelLayout = {
  fans: [
    { x: -3.95, y: -2.465, blows: 'up', mouth: 0.95, reach: 4.6 },
    { x: 4.3, y: -1.7, blows: 'left', mouth: 1.42, reach: 4.7 },
  ],
  crates: [{ x: -1.7, y: -2.05 }],
  spikes: [-4.25, -3.65].map((x) => ({ x, y: 3.12, angle: -90, scale: 0.8 })),
  door: DOOR,
  buttons: [{ x: -1.5, y: 1.1 + 2.6, action: 'openDoor' }],
  boy: BOY_START,
  woods: [
    ...ROOM_DECOR.filter((_, i) => i === 5 || i === 6),
    ['wood_3', { x: -5.25, y: -2.24 }],
    ['wood_2', { x: 2.7, y: -2.27 }],
    ['wood_7', { x: -2.75, y: -2.36, scale: [1.3, 1.3] }],
    ...START_AND_EXIT,
    prefab('wood_18', -1.7, 1.1, { look: 'wood_13' }),
  ],
  rock: {
    seed: 82,
    stones: [[-5.65, 0.2, 0.1], [-0.4, 0.16, 0.07], [3.4, 0.18, 0.08], [5.3, 0.24, 0.11], [7.2, 0.2, 0.09]],
    hollows: [[0.7, 0.62, 0.1]],
  },
  branches: [
    ['twig', { x: -5.8, y: 3.6, scale: 0.85 }],
    ['vines-2', { x: 0.9, y: 3.58, scale: 1.0 }],
    ['branch', { x: 3.4, y: 3.58, scale: 0.95 }],
    ['roots-1', { x: 5.7, y: 3.58, scale: 0.9, flip: true }],
    ['twig-6', { x: -6.56, y: 1.6, scale: 1.05, flip: true, angle: 20 }],
    ['vines-5', { x: 6.54, y: 1.6, scale: 1.1, flip: true, angle: -10 }],
    ['roots-2', { x: -7.02, y: 0.03, scale: 1.1 }],
    ['branch-low', { x: 7.4, y: -0.42 }],
  ],
};
