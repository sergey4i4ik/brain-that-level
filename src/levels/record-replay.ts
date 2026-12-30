import { GAME_WIDTH } from '../config';
import { RecSign } from '../objects/RecSign';
import { UnseenWalk } from '../objects/UnseenWalk';
import { wx } from '../world';
import { BOY_START, prefab, ROOM_DECOR } from './common';
import type { LevelApi, LevelLayout } from './layout';

type Input = { t: number; move?: -1 | 0 | 1; jump?: true };

// Level71's state: what was recorded, and when (scene time, ms).
let inputs: Input[] = [];
let recordStart = -1;
let lastMove: -1 | 0 | 1 = 0;
let replaying = false;
/** He is heard doing what is being recorded. */
let unseen: UnseenWalk | undefined;
let sign: RecSign | undefined;
/** Past the way out (units). */
const OUT_X = 8.6;

/** Level71.Reset / Update: once he has walked in, the boy stands frozen while the controls are recorded, and is only heard. */
function start(lv: LevelApi) {
  inputs = [];
  recordStart = -1;
  lastMove = 0;
  replaying = false;
  unseen = undefined;
  sign = undefined;
  const { scene } = lv;
  const step = () => {
    const boy = lv.boy;
    if (!boy?.started || replaying) return;
    boy.held = true;
    unseen ??= new UnseenWalk(scene, boy, GAME_WIDTH / 2 + wx(OUT_X));
    unseen.update();
    sign?.update(scene.time.now - recordStart);
  };
  scene.events.on('update', step);
  scene.events.once('shutdown', () => scene.events.off('update', step));
}

/** Level71.CheckStartRecording: the first press after the freeze starts it; the special button turns red, and the picture becomes a camera's. */
function record(lv: LevelApi, input: Omit<Input, 't'>) {
  if (replaying || !lv.boy?.held) return;
  const now = lv.scene.time.now;
  if (recordStart < 0) {
    recordStart = now;
    lv.controls.setButtonColor('special', 0xff0000);
    sign = new RecSign(lv.scene);
  }
  inputs.push({ t: now - recordStart, ...input });
  if (input.jump) unseen?.jump();
  else unseen?.move(input.move ?? 0);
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
  unseen?.stop();
  sign?.destroy();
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
  rock: {
    seed: 71,
    stones: [
      [-4.48, 0.14, 0.07], [-2.83, 0.4, 0.16], [1.96, 0.29, 0.12], [3.91, 0.43, 0.18], [5.91, 0.28, 0.14],
      [6.12, 0.18, 0.09], [7.21, 0.11, 0.06],
    ],
    hollows: [[2.51, 0.46, 0.08]],
  },
  branches: [
    ['roots-3', { x: -6.92, y: 0.06, scale: 0.55 }],
    ['branch-low', { x: -3.55, y: 3.6, scale: 0.94, flip: true }],
    ['branch', { x: -0.32, y: 3.6, scale: 0.95 }],
    ['roots', { x: 2.25, y: 3.59, flip: true }],
    ['branch-small', { x: 5.51, y: 3.6, scale: 1.07, flip: true }],
    ['roots-2', { x: 6.79, y: -0.44, scale: 1.12, flip: true }],
    ['branch-5', { x: -6.56, y: 3.02, scale: 1.12, flip: true, angle: 7 }],
    ['twig-4', { x: -6.56, y: 1.51, scale: 1.12, flip: true, angle: 38 }],
    ['twig', { x: 6.54, y: 0.79, scale: 0.67, flip: true, angle: -28 }],
  ],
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
