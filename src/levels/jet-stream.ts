import { BOY_START, DOOR, grass, prefab, spikesDown, spikesUp, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * New (not from Unity): a spring and wind. The fan blows high over the spikes: only the throw of the
 * spring gets the boy up into its stream, which carries him to the plank. From there a jump takes him
 * back into it, past the shuriken.
 */
export const jetStream: LevelLayout = {
  fans: [{ x: -6.2, y: 1.35, blows: 'right', mouth: 1.5, reach: 11.5 }],
  jumpers: [{ x: -3.9, y: -2.15, force: 7.8 }],
  shurikens: [{ x: 3.7, y: 2.2, move: { from: 2.2, to: -0.8, duration: 2.6, vertical: true } }],
  spikes: [...spikesUp(-2.9, 4.1, 14), ...spikesDown(-1.6, 0.4, 5)],
  door: DOOR,
  buttons: [{ x: 5.2, y: 0, action: 'openDoor' }],
  boy: BOY_START,
  woods: [...grass([2, -5.4], [4, -4.7], [6, 7]), ...START_AND_EXIT, prefab('wood_18', 1.5, -1.0, { look: 'wood_19', flipX: true })],
  rock: {
    seed: 96,
    stones: [[-5.7, 0.2, 0.1], [7.2, 0.2, 0.09]],
    hollows: [[-5.0, 0.56, 0.09]],
  },
  branches: [
    ['twig-1', { x: -5.2, y: 3.6, scale: 0.85 }],
    ['branch-2', { x: 2.2, y: 3.6, scale: 0.8 }],
    ['vines-3', { x: 5.2, y: 3.59, scale: 0.9 }],
    ['branch-4', { x: 6.54, y: 1.2, scale: 0.9, flip: true, angle: -8 }],
    ['twig-4', { x: -6.56, y: 2.7, scale: 0.85, flip: true, angle: 20 }],
    ['roots-2', { x: -7.02, y: 0.03, scale: 1.1 }],
    ['twig-7', { x: 7.4, y: -0.44, scale: 0.9 }],
  ],
};
