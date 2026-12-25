import { BOY_START, DOOR, decorMoved, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/** Spikes side by side on the floor from x to x. */
const bed = (from: number, to: number, n: number) =>
  Array.from({ length: n }, (_, i) => ({ x: from + ((to - from) * i) / (n - 1), y: -2.08, angle: 90, scale: 0.8 }));

/**
 * New (not from Unity): the first level with ropes. The floor is spikes but for an island with the
 * button in the middle: over to it on one rope and on to the door on the other. The key hangs
 * where only the first rope, rocked well back, will take him; the button waits for it.
 */
export const rope: LevelLayout = {
  ropes: [
    { x: -2.8, length: 4.6 },
    { x: 2.45, length: 4.6 },
  ],
  spikes: [...bed(-3.85, -1.3, 6), ...bed(1.65, 4.1, 6)],
  keys: [{ x: -5.75, y: 0.95 }],
  door: DOOR,
  buttons: [{ x: 0, y: 0, action: 'openDoor' }],
  boy: BOY_START,
  woods: [...decorMoved({ 2: { x: -5.1 }, 3: { x: 5.05 } }, [0, 1, 4, 5]), ...START_AND_EXIT],
  rock: {
    seed: 79,
    stones: [[-5.55, 0.28, 0.13], [-0.72, 0.16, 0.07], [0.78, 0.2, 0.09], [5.45, 0.3, 0.13], [7.1, 0.2, 0.09]],
    hollows: [[-4.52, 0.52, 0.09]],
  },
  branches: [
    ['branch', { x: -6.3, y: 3.58, scale: 0.9, flip: true }],
    ['roots', { x: -0.1, y: 3.59, scale: 0.9 }],
    ['twig', { x: 5.9, y: 3.6, scale: 0.95, flip: true }],
    ['branch-small', { x: -6.56, y: 1.3, angle: 46 }],
    ['vines-5', { x: 6.54, y: 1.2, scale: 1.12, flip: true, angle: -8 }],
    ['vines-4', { x: -7, y: 0.05, scale: 0.67, flip: true }],
    ['branch-low', { x: 7.4, y: -0.42 }],
  ],
};
