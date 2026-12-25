import { label } from '../ui';
import { BOY_START, decorMoved, DOOR, prefab } from './common';
import type { LevelApi, LevelLayout } from './layout';

const COUNT = 10;
const TICK = 0.7;

/**
 * Level55: a countdown from 10, one a 0.7 s; at 0 the level starts over. Every key picked up
 * starts it again from 10; the button (once all keys are in) stops it and opens the door.
 */
function start(lv: LevelApi) {
  const { scene } = lv;
  const cam = scene.cameras.main;
  // Text (TMP) 189 above the middle of an 800 x 600 canvas.
  const text = label(scene, cam.width / 2, cam.height / 2 - (189 / 600) * cam.height, '', 120, { originX: 0.5 })
    .setOrigin(0.5)
    .setScrollFactor(0)
    .setDepth(10);
  let timer: Phaser.Time.TimerEvent | undefined;
  let stopped = false;
  const count = (n: number) => {
    timer?.remove();
    if (stopped || lv.over) return;
    if (n < 0) return lv.restart();
    text.setText(String(n));
    timer = scene.time.delayedCall(TICK * 1000, () => count(n - 1));
  };
  count(COUNT);
  // Level55.OnKeyPicked: from 10 again.
  let picked = 0;
  const watch = () => {
    const now = lv.keys.filter((k) => k.picked).length;
    if (now > picked) count(COUNT);
    picked = now;
  };
  scene.events.on('update', watch);
  scene.events.once('shutdown', () => scene.events.off('update', watch));
  stop = () => {
    stopped = true;
    timer?.remove();
  };
}

let stop: () => void = () => undefined;

/**
 * Level55.unity: five keys against the clock: 10 counts of 0.7 s, started again by every key.
 * The button on the exit's shelf, once all keys are in, stops the clock and opens the door.
 */
export const countdown: LevelLayout = {
  woods: [
    ...decorMoved({
      4: { x: -0.04, y: 3.58 }, // wood_26
      7: { x: -6.59, y: 2.05 }, // wood_14
    }),
    prefab('wood_21', -7.2748, 0.12, { scale: [1.7175, 1.5] }),
    prefab('wood_25', 6.24, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_36', 0, -2.12),
    prefab('wood_40', 1.93, -0.64),
    prefab('wood_42', 3.41, 0.4),
    prefab('wood_42', -3.95, 0.53),
    prefab('wood_32', -0.14101326, 0.3),
    prefab('wood_40', -2.41, 1.5),
  ],
  frame: { rightWall: [7.19, 1.8929, 1.58, 4.573104] },
  keys: [
    { x: -4.31, y: -0.55 },
    { x: -6.17, y: 0.6 },
    { x: -1.14, y: 3.22 },
    { x: 3.92, y: 2.88 },
    { x: 5.52, y: -2.1 },
  ],
  spikes: [-3.44, 3.17].map((x) => ({ x, y: -2.09, angle: 90, scale: 0.8, hiding: {} })),
  // Button.prefab with Top / Bottom moved to its root: 2.29 higher in prefab terms.
  buttons: [
    {
      x: 5.66,
      y: -0.05 + 2.29,
      action: (lv) => {
        stop();
        lv.openDoor();
      },
    },
  ],
  door: DOOR,
  onStart: start,
  boy: BOY_START,
};
