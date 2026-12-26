import { BOY_START, DOOR, prefab, ROOM_DECOR } from './common';
import type { LevelApi, LevelLayout } from './layout';

// ButtonsGroup (0, 0.27): a long plank with three buttons only boxes can press, there only
// for 2 s after the lever is pulled.
const GY = 0.27;
let timer: Phaser.Time.TimerEvent | undefined;

/** Level48.SetButtonsState. */
function setButtons(lv: LevelApi, on: boolean) {
  timer?.remove();
  lv.toggles[0].set(on);
  for (const b of lv.buttons) b.setActive(on);
  if (!on) {
    // Everything back: the magnet lets go, the boxes return to where they started.
    lv.magnet?.letGo();
    for (const c of lv.crates) c.reset();
  } else {
    timer = lv.scene.time.delayedCall(2000, () => lv.switchers[0].switch(false));
  }
}

/**
 * Level48.unity: three boxes on a shelf on the left and a magnet on a long track, driven
 * from the joystick on the right. The lever brings out a plank with three buttons for 2 s; then
 * it goes and the boxes go back. The door opens with a box on each button at once.
 */
export const magnetBoxes: LevelLayout = {
  rock: {
    seed: 48,
    stones: [
      [-5.37, 0.12, 0.06], [-5.13, 0.39, 0.18], [-3.17, 0.37, 0.18], [-1.49, 0.42, 0.17], [-1.21, 0.17, 0.09],
      [0.76, 0.34, 0.14], [2.68, 0.37, 0.15], [2.91, 0.12, 0.06], [4.85, 0.18, 0.07], [7.22, 0.17, 0.09],
    ],
    hollows: [[-0.33, 0.67, 0.11]],
  },
  branches: [
    ['branch-low', { x: -7.05, y: 0.06, scale: 1.07, flip: true }],
    ['twig', { x: -3.09, y: 3.59, scale: 1.06 }],
    ['vines', { x: -0.32, y: 3.59, flip: true }],
    ['twig-2', { x: 2.25, y: 3.6, scale: 0.61, flip: true, angle: 5 }],
    ['branch', { x: 5.51, y: 3.6, scale: 1.08 }],
    ['branch-small', { x: 6.79, y: -0.44, scale: 1.06 }],
    ['branch-5', { x: -6.56, y: 3.12, scale: 0.56, flip: true, angle: 17 }],
    ['twig-3', { x: 6.54, y: 1.36, scale: 1.12, flip: true, angle: -31 }],
  ],
  woods: [
    ...ROOM_DECOR,
    // A second big wood_6 in the grass.
    ['wood_6', { ...ROOM_DECOR[6][1], x: 0.51 }],
    prefab('wood_21', -7.1075, 0.12, { scale: [1.8792, 1.5] }),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_4', -5.0355, 1.77, { scale: [1.3305, 1.5] }),
    prefab('wood_40', -4.24, -1.1872861),
  ],
  toggleWoods: [{ wood: prefab('wood_21', 0.62, -0.42 + GY, { scale: [3.4325504, 1.5] }), hidden: true }],
  crates: [
    { x: -4.03, y: 2.48 },
    { x: -4.98, y: 2.5 },
    { x: -5.87, y: 2.37 },
  ].map((c) => ({ ...c, scale: 0.8, noRotate: true })),
  jumpers: [-4.01, 3.29, 5.29].map((x) => ({ x, y: -2.16, wide: { foot: 0.8, cap: 0.6 }, force: 8.5 })),
  // Track: its Track parent scaled 3.5 (Line 3 x 3.5, groove 2.92 x 3.5); 10.8 s end to end (Unity: 14,
  // too slow for so long a track: the owner's choice). The panel
  // where the magnet level has it.
  magnet: { x: -0.91, y: 3.184, track: { w: 10.5, groove: 10.22 }, fullTime: 10.8, joystick: { x: 6.121, y: 0.128 }, panel: { x: -5.1, y: -0.55 } },
  switchers: [{ x: -6.19, y: 0.78, twoSides: true, action: (lv) => setButtons(lv, !lv.toggles[0].visible) }],
  // Button.prefab with Top / Bottom moved to its root: 2.29 higher in prefab terms.
  buttons: [-2.06, 0.7, 3.23].map((x) => ({ x, y: -0.1 + GY + 2.29, action: 'openDoor' as const, noBoy: true })),
  door: { ...DOOR, allButtons: true },
  onStart: (lv) => {
    timer = undefined;
    for (const b of lv.buttons) b.setActive(false);
  },
  boy: BOY_START,
};
