import type { LevelLayout } from './layout';
import { firstButton } from './first-button';

/** Level2.unity: the same room as first-button, with two spikes (PeakV) sticking up from the floor. */
export const twoSpikes: LevelLayout = {
  ...firstButton,
  spikes: [
    { x: -3.404, y: -2.08, angle: 90, scale: 0.8 },
    { x: 3.01, y: -2.08, angle: 90, scale: 0.8 },
  ],
};
