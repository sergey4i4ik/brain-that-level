import { BOY_START, DOOR, prefab, ROOM_DECOR, START_AND_EXIT } from './common';
import type { LevelLayout } from './layout';

/**
 * Level31.unity: a laser sweeps the floor from the start step. A ball lies on the floor: jump
 * onto it and walk it along to the right, balancing on top. A lever by the ceiling on the left
 * switches the laser off; the button on the middle plank opens the door, past a spike sliding
 * in and out of the right wall plank.
 */
export const rollingBall: LevelLayout = {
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
