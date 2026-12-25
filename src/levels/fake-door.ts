import { BOY_START, decorMoved, DOOR, prefab } from './common';
import type { LevelLayout } from './layout';

/**
 * Level73.unity: four keys and a button that opens the door, but the door is a trick: past it a
 * column of spikes sticks out of the right edge, and that side is no way out (its FinishWall
 * untagged). The way out is back where he came in: the start wall is the finish (tagged
 * FinishLevel), reached by walking left into it.
 */
export const fakeDoor: LevelLayout = {
  frame: {
    // A little wider than the wall, so pressing against it counts.
    finishWall: [-9.1, 0.02, 0.89, 8.4],
  },
  woods: [
    ...decorMoved({ 7: { x: -6.96, y: 1.89, angle: 31.4 } }), // wood_14
    prefab('wood_21', -7.321, 0.12, { scale: [1.67295, 1.5] }),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_36', 0, -2.12),
    prefab('wood_40', -1.92, -0.69),
    prefab('wood_42', 1.42, -0.62),
    prefab('wood_5', 0.28979468, 1.5202882),
    prefab('wood_32', 3.5249038, 0.45828384),
    prefab('wood_30', -3.63, 0.44),
  ],
  spikes: [-2.203, -1.753, -1.312, -0.816, -0.375].map((y) => ({ x: 8.842, y, angle: 180, scale: 0.8 })),
  keys: [
    { x: 6.14, y: 0.06 },
    { x: 3.92, y: 2.33 },
    { x: -3.1, y: 2.37 },
    { x: -6.18, y: 0.56 },
  ],
  buttons: [{ x: 0.089, y: 1.851 + 2.29, action: 'openDoor' }],
  door: DOOR,
  boy: BOY_START,
};
