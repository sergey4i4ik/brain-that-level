import { BOY_START, DOOR, decorMoved, prefab, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * New (not from Unity): the first level with a seesaw. The button lies on a high shelf over a bed of
 * spikes. Walked up alone, the board tips under the boy as he passes the middle, and from its low
 * end the shelf is out of reach. The box, pushed off its plank onto the left end, holds the right
 * one up, and from there he can jump.
 */
export const seesaw: LevelLayout = {
  seesaws: [{ x: -0.95, down: 'left' }],
  crates: [{ x: -3.95, y: -0.2 }],
  spikes: Array.from({ length: 6 }, (_, i) => ({ x: 1.95 + i * 0.5, y: -2.08, angle: 90, scale: 0.8 })),
  door: DOOR,
  buttons: [{ x: 3.3, y: 0.2 + 0.157 + 2.468, action: 'openDoor' }],
  boy: BOY_START,
  woods: [
    ...decorMoved({ 2: { x: -5.1 }, 0: { x: 5.2 } }, [1, 3, 4, 5]),
    ...START_AND_EXIT,
    prefab('wood_18', -4.1, -0.743, { scale: [1, 1.5] }),
    prefab('wood_5', 3.3, 0.2),
  ],
  rock: {
    seed: 80,
    stones: [[-5.6, 0.26, 0.12], [1.55, 0.14, 0.06], [5.6, 0.24, 0.11], [7.2, 0.2, 0.09]],
    hollows: [[-4.25, 0.56, 0.09]],
  },
  branches: [
    ['branch-3', { x: -5.7, y: 3.6, scale: 0.95 }],
    ['vines-2', { x: -1.9, y: 3.58, scale: 1.05 }],
    ['twig-7', { x: 1.3, y: 3.6, scale: 1.05 }],
    ['roots-1', { x: 4.9, y: 3.58, scale: 1.0, flip: true }],
    ['twig-6', { x: -6.56, y: 1.7, scale: 1.05, flip: true, angle: 20 }],
    ['vines-5', { x: 6.54, y: 1.9, scale: 1.05, flip: true, angle: -10 }],
    ['roots-2', { x: -7.0, y: 0.03, scale: 1.05 }],
    ['branch-low', { x: 7.4, y: -0.42 }],
  ],
};
