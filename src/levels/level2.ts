import type { LevelLayout } from './layout';
import { level1 } from './level1';

/** Level2.unity: the same room as level 1, with two spikes (PeakV) sticking up from the floor. */
export const level2: LevelLayout = {
  ...level1,
  spikes: [
    { x: -3.404, y: -2.08, angle: 90, scale: 0.8 },
    { x: 3.01, y: -2.08, angle: 90, scale: 0.8 },
  ],
};
