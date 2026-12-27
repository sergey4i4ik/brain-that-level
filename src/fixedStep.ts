import Phaser from 'phaser';

// A level runs in steps of exactly 1/60 s, everything in it: physics, timers, tweens, animations
// and update(). Whatever the screen's rate, the same presses at the same steps give the same run
// (replay.ts depends on it).

export const STEP_MS = 1000 / 60;
/** After a hitch the level slows down rather than catch up more than this at once. */
const MAX_STEPS = 5;
/** A step is made this early (share of a step), so that small jitter does not skip or double one. */
const EARLY = 0.65;
/** The level's clock starts here: things that compare with "0 = never" must not meet it. */
const CLOCK_START = 1_000_000;

interface Steppable {
  step(time: number, delta: number): void;
}

/** Call from init(): `before` runs before every step of the level. */
export function runInFixedSteps(scene: Phaser.Scene, before: () => void) {
  const { sys } = scene;
  const step = (Phaser.Scenes.Systems.prototype as unknown as Steppable).step;
  let now = CLOCK_START;
  let left = 0;
  const running = () => sys.settings.status === Phaser.Scenes.RUNNING;

  (sys as unknown as Steppable).step = (_time, delta) => {
    // Still loading: only the loader needs it.
    if (!running()) return step.call(sys, now, delta);
    left += Math.min(delta, MAX_STEPS * STEP_MS);
    while (left >= STEP_MS * (1 - EARLY) && running()) {
      left -= STEP_MS;
      now += STEP_MS;
      before();
      step.call(sys, now, STEP_MS);
    }
  };
  scene.time.now = now;
  // Tweens go by the wall clock otherwise.
  (scene.tweens as unknown as { getDelta: () => number }).getDelta = () => STEP_MS;

  // Phaser's own runner may put a physics step off when the phone is slow.
  const { world } = scene.matter;
  world.autoUpdate = false;
  const physics = () => {
    if (running()) world.step(STEP_MS);
  };
  scene.events.on('update', physics);
  scene.events.once('shutdown', () => scene.events.off('update', physics));
}
