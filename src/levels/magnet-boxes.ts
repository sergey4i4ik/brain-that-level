import { BOY_START, decorMoved, DOOR, prefab, ROOM_DECOR } from './common';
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
 * Level48.unity: three boxes on a shelf on the left and a magnet, slow on its long track, driven
 * from the joystick on the right. The lever brings out a plank with three buttons for 2 s; then
 * it goes and the boxes go back. The door opens with a box on each button at once.
 */
export const magnetBoxes: LevelLayout = {
  woods: [
    ...decorMoved({
      2: { x: -3.09, y: 2.96 }, // wood_16
      5: { x: -6.33 }, // wood_26
      6: { x: 6.58, y: 1.36 }, // wood_35
      7: { x: -7.05, y: 0.35, angle: 8.5 }, // wood_14
    }),
    // A second big wood_6 in the grass.
    ['wood_6', { ...ROOM_DECOR[14][1], x: 0.51 }],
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
  // Track: its Track parent scaled 3.5 (Line 3 x 3.5, groove 2.92 x 3.5); 14 s end to end. The panel
  // where the magnet level has it.
  magnet: { x: -0.91, y: 3.184, track: { w: 10.5, groove: 10.22 }, fullTime: 14, joystick: { x: 6.121, y: 0.128 }, panel: { x: -5.1, y: -0.55 } },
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
