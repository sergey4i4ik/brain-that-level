import { playSound } from '../audio';
import { BOY_START, DOOR, prefab, ROOM_DECOR } from './common';
import type { LevelLayout } from './layout';

// crates[0]: the bouncing ball (Bouncing: wood_47 at 1.8, bounciness 0.8, mass 0.367).
const BALL = 0;

/**
 * Level61.unity: a bouncing ball hangs still in the tube under the ceiling; the special key lets it fall
 * (from the start again each time). Triangles bounce it up: two on the floor the boy can push
 * along their red lines, and one in the middle driven from the joystick on the start shelf (left,
 * right; the middle button turns it). The ball has to land on the button on the exit's shelf.
 */
export const bouncingBall: LevelLayout = {
  controls: { special: true },
  rock: {
    seed: 61,
    stones: [
      [-3.9, 0.16, 0.08], [-3.71, 0.27, 0.14], [-0.74, 0.11, 0.06], [0.87, 0.31, 0.12], [1.07, 0.11, 0.05],
      [2.85, 0.17, 0.08], [5.02, 0.17, 0.08], [7.13, 0.12, 0.04],
    ],
    hollows: [[0.27, 0.69, 0.09]],
  },
  branches: [
    ['vines-2', { x: -6.91, y: 0.06, scale: 0.61, flip: true }],
    ['branch-small', { x: -2.2, y: 3.6 }],
    ['roots', { x: -0.32, y: 3.59, scale: 1.05, flip: true }],
    ['twig', { x: 2.25, y: 3.59 }],
    ['vines-4', { x: 5.51, y: 3.6, scale: 0.57 }],
    ['branch-low', { x: 6.79, y: -0.44, scale: 0.92, flip: true }],
    ['branch-4', { x: -6.56, y: 2.71, scale: 0.88, angle: 10 }],
    ['twig-6', { x: -6.56, y: 1.67, scale: 1.12, flip: true, angle: 15 }],
    ['twig-1', { x: 6.54, y: 0.79, scale: 0.83, flip: true, angle: -22 }],
  ],
  woods: [
    ...ROOM_DECOR,
    prefab('wood_40', 4.83, 0.59, { angle: 90 }),
    prefab('wood_21', -7.1981, 0.12, { scale: [1.7915363, 1.5] }),
    prefab('wood_25', 6.641, -0.37, { scale: [1.7416456, 1.5] }),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_42', -4.61, -0.54),
  ],
  // The prefab's parts are at (3.94, 3.05) from its root, which is at (-6.86, 0.04): the ball hangs in it.
  tube: { x: -2.92, y: 3.09 },
  crates: [{ x: -2.93, y: 3.06, ball: { scale: 1.8, mass: 0.36745328, bounce: 0.8, damping: 0.1 } }],
  // 3 in Unity: a touch less here, so that the last jump clears the ceiling on its way to the button.
  bouncing: { crate: BALL, force: 2.9 },
  boosters: [
    { x: -5, y: -1.79, angle: 21, line: [-4.18, -1.79, 2.54], moveable: true },
    { x: -1.52, y: -1.79, angle: 72, line: [1.73, -1.79, 6.96], moveable: true },
    { x: 0, y: 0, angle: -40, line: [1.67, 0, 4.7], joystick: { x: -6.14, y: 0.62, panel: { x: -5.1, y: -0.55 } } },
  ],
  onStart: (lv) => lv.crates[BALL].setFrozen(true),
  // Level61.SpecialKey: the ball back where it hung, and let go.
  special: (lv) => {
    playSound('special');
    const ball = lv.crates[BALL];
    ball.setFrozen(true);
    ball.reset();
    ball.setFrozen(false);
  },
  // Button.prefab with Top / Bottom moved to its root: 2.29 higher in prefab terms. Not for the boy.
  buttons: [{ x: 5.702, y: -0.061 + 2.29, action: 'openDoor', noBoy: true }],
  door: DOOR,
  boy: BOY_START,
};
