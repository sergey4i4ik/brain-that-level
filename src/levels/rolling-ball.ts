import { BOY_START, DOOR, prefab, ROOM_DECOR, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * Level31.unity: a laser sweeps the floor from the start step. A ball lies on the floor: jump
 * onto it and walk it along to the right, balancing on top. A lever by the ceiling on the left
 * switches the laser off; the button on the middle plank opens the door, past a spike sliding
 * in and out of the right wall plank.
 */
export const rollingBall: LevelLayout = {
  rock: {
    seed: 31,
    stones: [
      [-5.28, 0.38, 0.08], [-5.02, 0.18, 0.08], [-3.73, 0.26, 0.08], [-3.53, 0.17, 0.08], [-1.59, 0.26, 0.08],
      [-1.42, 0.1, 0.05], [0.33, 0.19, 0.08], [2.16, 0.18, 0.08], [4.57, 0.14, 0.07], [7.24, 0.2, 0.08],
    ],
    hollows: [[-0.23, 0.71, 0.09]],
  },
  branches: [
    ['branch-low', { x: -3.55, y: 3.6 }],
    ['branch', { x: -0.32, y: 3.6, scale: 0.9 }],
    ['roots', { x: 2.25, y: 3.59, scale: 1.07 }],
    ['twig-2', { x: 5.51, y: 3.6, scale: 0.57, flip: true, angle: 1 }],
    ['branch-small', { x: 6.79, y: -0.44, scale: 0.96 }],
    ['twig-1', { x: -6.56, y: 3.02, scale: 0.83, angle: 30 }],
    ['branch-4', { x: -6.56, y: 0.69, scale: 0.55, angle: 5 }],
    ['vines-5', { x: 6.54, y: 1.61, scale: 1.12, flip: true, angle: -6 }],
  ],
  woods: [
    ...ROOM_DECOR,
    ['wood_2', { x: 0.4, y: -3.03 }],
    ...START_AND_EXIT,
    prefab('wood_5', 0.69, 1.32),
    prefab('wood_40', 3.879, 0.626),
    prefab('wood_32', -2.828, 0.55),
    prefab('wood_18', -6.345, 1.198),
  ],
  // The round block rolls (dynamic, like the box).
  crates: [{ x: -4.9, y: -0.99, ball: { scale: 2 } }],
  // PeakHidding with rotate: turned to point left, slides right into the plank and back.
  spikes: [{ x: 6.014, y: 0.35, angle: 180, scale: 0.8, hiding: { sink: 'right' } }],
  lasers: [{ x: -5.95, y: -2.331, angle: -90, width: 100 }],
  switchers: [{ x: -6.181, y: 1.81, action: 'disableLasers' }],
  door: DOOR,
  // Button.prefab with Top / Bottom moved to its root: 2.29 higher in prefab terms.
  buttons: [{ x: 0.491, y: 1.648 + 2.29, action: 'openDoor' }],
  boy: BOY_START,
};
