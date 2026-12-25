import { ROOM_DECOR, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';
import { firstButton } from './first-button';

/** Level2.unity: the same room as first-button, with two spikes (PeakV) sticking up from the floor. */
export const twoSpikes: LevelLayout = {
  ...firstButton,
  rock: {
    seed: 2,
    stones: [
      [-4.48, 0.43, 0.18], [-2.83, 0.13, 0.07], [1.05, 0.35, 0.16], [1.3, 0.19, 0.09], [2.25, 0.17, 0.07],
      [4.5, 0.26, 0.11], [4.68, 0.12, 0.06], [7.19, 0.2, 0.08],
    ],
    hollows: [[5.4, 0.58, 0.1]],
  },
  branches: [
    ['twig', { x: -3.55, y: 3.59, scale: 0.94, flip: true }],
    ['roots', { x: -0.32, y: 3.59, flip: true }],
    ['twig-5', { x: 2.25, y: 3.6, angle: 3 }],
    ['vines', { x: 5.51, y: 3.59 }],
    ['branch-small', { x: 6.79, y: -0.44 }],
    ['vines-5', { x: -6.56, y: 3.02, scale: 1.12, angle: 7 }],
    ['branch-5', { x: -6.56, y: 1.51, scale: 1.05, flip: true, angle: 7 }],
    ['branch-low', { x: 6.54, y: 0.79, scale: 0.91, angle: -19 }],
  ],
  woods: [...ROOM_DECOR, ...START_AND_EXIT],
  spikes: [
    { x: -3.404, y: -2.08, angle: 90, scale: 0.8 },
    { x: 3.01, y: -2.08, angle: 90, scale: 0.8 },
  ],
};
