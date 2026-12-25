import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { Body, staticRect } from '../physics';
import { wu, wx, wy } from '../world';
import { BOY_START, decorMoved, DOOR, prefab, ROOM_DECOR } from './common';
import type { LevelApi, LevelLayout } from './layout';

const OX = GAME_WIDTH / 2;
const OY = GAME_HEIGHT / 2;
// Ceil (1): a black block 17.46 x 6.23 with a row of spikes along its underside.
const CEIL = { x: -0.0534, y: 6.6181, w: 17.458475, h: 6.232437 };
// Level46.endObj: wood_13's position; the block comes down until its bottom gets there.
const END_Y = -1.87 + CEIL.h / 2;
// movingSpead: the DOMoveY duration (s), from wherever it is.
const DURATION = 15;
const BUMP = 0.2;
// The Peaks group (local -0.01, -0.56, scale 0.06 x 0.16 in the block) and its 23 PeakV.
const PEAKS_Y = CEIL.y - 0.56 * CEIL.h;
const PEAK_XS = Array.from({ length: 23 }, (_, i) => CEIL.x + (-0.01 + (-8.19 + i * 0.75) * 0.06) * CEIL.w);

let jumped: ((lv: LevelApi) => void) | undefined;

/** Level46: the block comes down; a jump from the ground pushes it 0.2 back up and holds it 1 s. */
function start(lv: LevelApi) {
  const { scene } = lv;
  const image = scene.add.rectangle(OX + wx(CEIL.x), OY + wy(CEIL.y), wu(CEIL.w), wu(CEIL.h), 0x000000).setDepth(1);
  const body = staticRect(scene, image.x, image.y, image.width, image.height);
  const state = { y: CEIL.y };
  let wait: Phaser.Time.TimerEvent | undefined;
  const place = () => {
    image.y = OY + wy(state.y);
    Body.setPosition(body, { x: image.x, y: image.y });
    const dy = wu(CEIL.y - state.y);
    for (const s of lv.spikes) s.setShift(0, dy);
  };
  const stop = () => {
    wait?.remove();
    scene.tweens.killTweensOf(state);
  };
  const move = () => {
    stop();
    scene.tweens.add({ targets: state, y: END_Y, duration: DURATION * 1000, ease: 'Linear', onUpdate: place });
  };
  move();
  jumped = () => {
    stop();
    state.y = Math.min(CEIL.y, state.y + BUMP);
    place();
    wait = scene.time.delayedCall(1000, move);
  };
}

/**
 * Level46.unity: a spiked ceiling sinks over 15 s towards the floor. Six keys, then the button;
 * every jump the boy makes from the ground pushes the ceiling 0.2 back up and stops it for 1 s.
 */
export const spikedCeiling: LevelLayout = {
  rock: {
    seed: 46,
    stones: [
      [-4.94, 0.2, 0.08], [-2.21, 0.11, 0.05], [-0.52, 0.35, 0.14], [-0.3, 0.12, 0.06], [1.35, 0.38, 0.17],
      [1.59, 0.12, 0.06], [2.77, 0.19, 0.08], [4.94, 0.38, 0.18], [5.18, 0.12, 0.06], [6.08, 0.41, 0.18],
      [6.33, 0.12, 0.06],
    ],
    hollows: [[-1.5, 0.73, 0.12], [3.65, 0.68, 0.1]],
  },
  branches: [
    ['branch-low', { x: -6.93, y: 0.06, scale: 0.66, flip: true }],
    ['branch-low', { x: -6.56, y: 1.82, scale: 0.92, flip: true, angle: 20 }],
    ['branch-low', { x: 6.54, y: 1.2, angle: -31 }],
  ],
  woods: [
    ...decorMoved({
      2: { x: -5.36 }, // wood_3
      6: { x: 6.4 }, // wood_6, the big one
    }),
    // A second wood_2 in the grass.
    ['wood_2', { ...ROOM_DECOR[1][1], x: 0.21 }],
    prefab('wood_21', -7.49, 0.12),
    prefab('wood_25', 7.22, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_19', -4.8684454, 0.9),
    prefab('wood_42', 2.81, -0.39),
    prefab('wood_40', 4.6085415, -1.219485),
    prefab('wood_32', -2.02, 0.13),
    prefab('wood_32', 4.68, 1.14),
    prefab('wood_27', 0.33, -0.81),
    prefab('wood_27', 1.37, 1.1),
  ],
  spikes: PEAK_XS.map((x) => ({ x, y: PEAKS_Y, angle: -90, scale: 0.82 })),
  keys: [
    { x: -5.39, y: 1.45 },
    { x: 1.06, y: 1.6 },
    { x: 4.66, y: 1.62 },
    { x: 6.63, y: -1.86 },
    { x: -1.86, y: -0.36 },
    { x: 6.14, y: 0.1 },
  ],
  buttons: [{ x: -3.89, y: -2.29 + 2.29, action: 'openDoor' }],
  door: { ...DOOR, x: 7.12, allButtons: true },
  onStart: start,
  onJump: (lv) => jumped?.(lv),
  boy: BOY_START,
};
