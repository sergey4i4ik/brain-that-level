import { playSound } from '../audio';
import { BOY_START, decorMoved, DOOR, prefab } from './common';
import type { LevelLayout } from './layout';

// crates[0]: the bouncing ball (Bouncing: wood_47 at 1.8, bounciness 0.8, mass 0.367).
const BALL = 0;

/**
 * Level61.unity: a bouncing ball hangs still under the ceiling; the special key lets it fall
 * (from the start again each time). Triangles bounce it up: two on the floor the boy can push
 * along their red lines, and one in the middle driven from the joystick on the start shelf (left,
 * right; the middle button turns it). The ball has to land on the button on the exit's shelf.
 */
export const bouncingBall: LevelLayout = {
  controls: { special: true },
  woods: [
    ...decorMoved({ 7: { x: -6.85, y: 2.08, angle: 12.3 } }), // wood_14
    prefab('wood_40', 4.83, 0.59, { angle: 90 }),
    prefab('wood_21', -7.1981, 0.12, { scale: [1.7915363, 1.5] }),
    prefab('wood_25', 6.641, -0.37, { scale: [1.7416456, 1.5] }),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_42', -4.61, -0.54),
  ],
  tube: { x: -6.86, y: 0.04 },
  crates: [{ x: -2.93, y: 3.06, ball: { scale: 1.8, mass: 0.36745328, bounce: 0.8, damping: 0 } }],
  bouncing: { crate: BALL, force: 3 },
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
