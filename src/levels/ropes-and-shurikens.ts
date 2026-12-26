import { GAME_HEIGHT } from '../config';
import { wy } from '../world';
import { BOY_START, DOOR, grass, spikesUp, START_AND_EXIT } from './common';
import type { LevelApi, LevelLayout } from './layout';

/** The big shurikens go up and down between these heights, s per run; a new one waits a moment at the top. */
const RUN = { low: 1, high: 2.9, s: 1 };
const WAIT_S = 1.2;
/** One not on guard goes up out of the way this fast (units/s). */
const UP_SPEED = 5;

/**
 * Each shuriken guards the gap after its own rope, while he hangs on that rope and flies off it. Once
 * he is on the next one it goes up and stays there: his swing back must not run into it again.
 */
function guard(lv: LevelApi) {
  const y = lv.shurikens.map(() => RUN.high);
  let on = -1;
  let t = 0;
  const update = (_: number, delta: number) => {
    const dt = Math.min(delta, 50) / 1000;
    const rope = lv.ropes.findIndex((r) => r.rider);
    if (rope >= 0 && rope !== on) {
      on = rope;
      t = -WAIT_S;
    }
    t += dt;
    lv.shurikens.forEach((s, i) => {
      const k = (Math.max(0, t) / RUN.s) % 2;
      if (i === on) y[i] = RUN.high + (RUN.low - RUN.high) * (k < 1 ? k : 2 - k);
      else y[i] = Math.min(RUN.high, y[i] + UP_SPEED * dt);
      s.image.y = GAME_HEIGHT / 2 + wy(y[i]);
    });
  };
  lv.scene.events.on('update', update);
  lv.scene.events.once('shutdown', () => lv.scene.events.off('update', update));
}

/**
 * New (not from Unity): three ropes over a floor of spikes, with a big shuriken between each two. It
 * comes down across the way he flies: he has to let go so as to pass under it while it is going up.
 */
export const ropesAndShurikens: LevelLayout = {
  ropes: [
    { x: -3.75, length: 4.3, slide: true },
    { x: -0.1, length: 4.3, slide: true },
    { x: 3.4, length: 4.3, slide: true },
  ],
  spikes: spikesUp(-4.5, 4.4, 18),
  shurikens: [
    { x: -1.9, y: RUN.high, scale: 0.5 },
    { x: 1.65, y: RUN.high, scale: 0.5 },
  ],
  onStart: guard,
  door: DOOR,
  buttons: [{ x: 5.25, y: 0, action: 'openDoor' }],
  boy: BOY_START,
  woods: [...grass([2, -5.5], [6, 7]), ...START_AND_EXIT],
  rock: {
    seed: 95,
    stones: [[-5.75, 0.2, 0.1], [7.2, 0.2, 0.09]],
    hollows: [[-5.1, 0.5, 0.09]],
  },
  branches: [
    ['branch-3', { x: -5.8, y: 3.6, scale: 0.8 }],
    ['roots-2', { x: -2.5, y: 3.59, scale: 1.05 }],
    ['vines-2', { x: 0.8, y: 3.59, scale: 1 }],
    ['twig', { x: 5.8, y: 3.6, scale: 0.85, flip: true }],
    ['roots-6', { x: -6.56, y: 1.5, scale: 1, angle: 30 }],
    ['vines-5', { x: 6.54, y: 1.4, scale: 1.05, flip: true, angle: -10 }],
    ['vines-4', { x: -7, y: 0.05, scale: 0.67, flip: true }],
    ['branch-low', { x: 7.4, y: -0.42 }],
  ],
};
