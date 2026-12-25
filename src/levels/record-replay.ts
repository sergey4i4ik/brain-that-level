import { BOY_START, prefab, ROOM_DECOR } from './common';
import type { LevelApi, LevelLayout } from './layout';

type Input = { t: number; move?: -1 | 0 | 1; jump?: true };

// Level71's state: what was recorded, and when (scene time, ms).
let inputs: Input[] = [];
let recordStart = -1;
let lastMove: -1 | 0 | 1 = 0;
let replaying = false;

/** Level71.Reset / Update: once he has walked in, the boy stands frozen while the controls are recorded. */
function start(lv: LevelApi) {
  inputs = [];
  recordStart = -1;
  lastMove = 0;
  replaying = false;
  const { scene } = lv;
  const freeze = () => {
    const boy = lv.boy;
    if (!boy?.started) return;
    boy.held = true;
    scene.events.off('update', freeze);
  };
  scene.events.on('update', freeze);
  scene.events.once('shutdown', () => scene.events.off('update', freeze));
}

/** Level71.CheckStartRecording: the first press after the freeze starts it; the special button turns red. */
function record(lv: LevelApi, input: Omit<Input, 't'>) {
  if (replaying || !lv.boy?.held) return;
  const now = lv.scene.time.now;
  if (recordStart < 0) {
    recordStart = now;
    lv.controls.setButtonColor('special', 0xff0000);
  }
  inputs.push({ t: now - recordStart, ...input });
}

/**
 * Level71.SpecialKey / ReplayInputs: the controls go away and the boy does it all again, as
 * timed; when the recording runs out (as long as it lasted) the level starts over.
 */
function replay(lv: LevelApi) {
  if (replaying || inputs.length === 0) return;
  const boy = lv.boy;
  if (!boy) return;
  replaying = true;
  const { scene } = lv;
  const length = scene.time.now - recordStart;
  lv.controls.setAllVisible(false);
  boy.setMove(0);
  boy.held = false;
  for (const input of inputs) {
    scene.time.delayedCall(input.t, () => {
      if (input.jump) boy.jump();
      else boy.setMove(input.move ?? 0);
    });
  }
  scene.time.delayedCall(Math.max(length, inputs[inputs.length - 1].t), () => {
    boy.setMove(0);
    if (!lv.over) lv.restart();
  });
}

/**
 * Level71.unity: the boy will not move while you play; what you press is recorded, and the
 * special key plays it back with him, blind. Spikes in the floor on both sides; no door.
 */
export const recordReplay: LevelLayout = {
  controls: { special: true },
  woods: [
    ...ROOM_DECOR,
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_36', 0, -2.12),
  ],
  spikes: [-3.4037075, 3.27].map((x) => ({ x, y: -2.08, angle: 90, scale: 0.8 })),
  onStart: start,
  onMove: (lv, dir) => {
    const move = Math.sign(dir) as -1 | 0 | 1;
    if (replaying || !lv.boy?.held || move === lastMove) return;
    lastMove = move;
    record(lv, { move });
  },
  onJump: (lv) => record(lv, { jump: true }),
  special: replay,
  boy: BOY_START,
};
