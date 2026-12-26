import { BOY_START, DOOR, prefab, ROOM_DECOR, type Wood } from './common';
import type { LevelApi, LevelLayout } from './layout';

// The second room (MainZone (1)), 22 units to the right.
const R2 = 22;

/** Room decor (ROOM_DECOR, by index) with pieces moved or left out, shifted by dx. */
function decor(dx: number, moved: Record<number, Partial<Wood[1]> | null>): Wood[] {
  return ROOM_DECOR.flatMap(([name, p], i): Wood[] => {
    if (moved[i] === null) return [];
    const q = { ...p, ...moved[i] };
    return [[name, { ...q, x: q.x + dx }]];
  });
}

// toggleWoods: wood1-3 in the main room (hidden at the start), the planks under the springs in
// the second room. switchers: see the list below.
const WOOD1 = 0;
const WOOD2 = 1;
const WOOD3 = 2;
const JUMPER_WOOD1 = 3;
const JUMPER_WOOD2 = 4;
const SW_WOOD3 = 1;
const SW_FLOATING = 2;
const SW_WOOD1 = 4;
const SW_WOOD2 = 5;

/** Level40.HideAllRoom1Woods: the deck stopped and gone, the three planks gone, their levers off. */
function hideAll(lv: LevelApi) {
  lv.decks[0].hide();
  for (const s of [SW_WOOD1, SW_WOOD2, SW_WOOD3, SW_FLOATING]) lv.switchers[s].setState(false);
  for (const w of [WOOD1, WOOD2, WOOD3]) lv.toggles[w].set(false);
}

function showWood1(lv: LevelApi) {
  hideAll(lv);
  lv.switchers[SW_WOOD1].setState(true);
  lv.toggles[WOOD1].set(true);
}

/**
 * Level40.unity (MultiLevel): two rooms joined by a teleport, which only appears once the lever
 * on the right wall of the main room is pulled. The levers in the second room decide which
 * planks are up in the main room, on the way to the button on its high right shelf: one plank,
 * the second keeps the first, the third keeps the second, or the floating deck alone. Two more
 * levers drop the springs there off their planks. Shurikens fade away and come back; spikes
 * hang from the ceilings. Two boys, the special key switching between them.
 */
export const twoRoomsLevers: LevelLayout = {
  controls: { special: true },
  frame: { ceil: [0.02, 4.0788, 16.02, 1.1539108] },
  rooms: [
    {
      x: R2,
      frame: {
        ceil: [0.02, 4.1195, 16.02, 1.2354293],
        rightWall: [8.0442, 0.6582, 3.3012252, 7.042185],
        leftWall: [-7.9446, 0.8437, 2.9807122, 6.754834],
      },
    },
  ],
  rock: {
    seed: 40,
    stones: [
      [-5.14, 0.28, 0.13], [0.35, 0.17, 0.08], [1.41, 0.13, 0.06], [4.86, 0.13, 0.06], [6.65, 0.36, 0.15],
      [6.87, 0.1, 0.05], [16.19, 0.41, 0.18], [17.85, 0.3, 0.12], [19.85, 0.13, 0.05], [21.26, 0.19, 0.09],
      [23.31, 0.17, 0.06], [24.59, 0.13, 0.05], [25.74, 0.17, 0.07], [27.25, 0.38, 0.15], [27.5, 0.15, 0.08],
    ],
    hollows: [[1.87, 0.59, 0.1], [20.36, 0.68, 0.11], [25.17, 0.69, 0.11]],
  },
  branches: [
    ['branch-2', { x: -5.91, y: 3.6, angle: 4 }],
    ['vines-4', { x: -3.55, y: 3.58, scale: 0.94 }],
    ['roots-2', { x: -0.32, y: 3.58, scale: 1.05 }],
    ['twig-2', { x: 1.43, y: 3.6, scale: 1.09, angle: -5 }],
    ['branch-3', { x: 5.51, y: 3.6, scale: 1.08, flip: true, angle: 0 }],
    ['roots-4', { x: 18.81, y: 3.58, flip: true }],
    ['twig-5', { x: 23.58, y: 3.6, flip: true, angle: -2 }],
    ['vines-1', { x: 27.11, y: 3.58, scale: 1.04, flip: true }],
    ['twig-4', { x: -6.77, y: 0.06, scale: 0.76, flip: true, angle: -1 }],
    ['twig-7', { x: 6.79, y: -0.44, scale: 1.09, flip: true, angle: -2 }],
    ['vines-5', { x: -6.56, y: 2.1, scale: 0.92, angle: 7 }],
    ['roots-6', { x: 6.54, y: 1.37, scale: 0.84, flip: true, angle: -24 }],
    ['twig-6', { x: 15.44, y: 3.12, flip: true, angle: 14 }],
    ['branch-4', { x: 15.44, y: -1.18, scale: 1.03, angle: 6 }],
    ['branch-1', { x: 28.53, y: -1.01, flip: true, angle: -4 }],
  ],
  woods: [
    ...decor(0, { 5: { x: 1.03 } }),
    ...decor(R2, {
      1: { x: -3.14 },
      2: { x: -5.28 },
      4: { x: -2.67 },
      6: { x: -1.03 },
    }),
    // Main room.
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_5', 4.48, 1.83),
    // Second room: a plank under the ceiling on a post, shelves.
    prefab('wood_18', R2 + 0.09692192, 1.8886253),
    prefab('wood_21', R2 + 0.09000015, 3.51, { angle: 90 }),
    prefab('wood_30', R2 - 5.72, 1.6650287),
    prefab('wood_32', R2 + 5.6140003, 1.8596178),
    prefab('wood_18', R2 - 5.8899994, -0.37),
    prefab('wood_18', R2 + 5.8999996, -0.32),
  ],
  toggleWoods: [
    { wood: prefab('wood_40', 0.55, -0.66), hidden: true },
    { wood: prefab('wood_42', -1.46, 0.13), hidden: true },
    { wood: prefab('wood_32', -3.91, 0.48554903), hidden: true },
    { wood: prefab('wood_40', R2 - 1.6800003, 0.53) },
    { wood: prefab('wood_42', R2 + 2.2057495, 0.5481044) },
  ],
  floating: [{ x: -4.78, y: 1.1846645, from: -4.98, to: 2.05, duration: 6, autoStart: false, hidden: true }],
  jumpers: [
    { x: R2 - 1.7, y: 0.98 },
    { x: R2 + 2.24, y: 1 },
  ],
  switchers: [
    // 0: main room, right wall: the teleport appears.
    { x: 6.12, y: 0.27, mirror: true, action: (lv) => lv.teleports[0].setActive(true) },
    // 1: Level40.ShowWood3: the third plank, keeping the second if it was up.
    {
      x: R2 - 6.177,
      y: 2.3,
      action: (lv) => {
        const second = lv.toggles[WOOD2].visible;
        hideAll(lv);
        if (second) {
          lv.switchers[SW_WOOD2].setState(true);
          lv.toggles[WOOD2].set(true);
        }
        lv.switchers[SW_WOOD3].setState(true);
        lv.toggles[WOOD3].set(true);
      },
    },
    // 2: Level40.ShowFloating: the deck alone, gliding.
    {
      x: R2 + 0.489,
      y: 2.55,
      action: (lv) => {
        hideAll(lv);
        lv.switchers[SW_FLOATING].setState(true);
        lv.decks[0].start();
      },
    },
    // 3: the left spring's plank goes.
    { x: R2 - 6.177, y: 0.215, action: (lv) => lv.toggles[JUMPER_WOOD1].set(false) },
    // 4: Level40.ShowWood1.
    { x: R2 + 6.12, y: 2.468, mirror: true, action: showWood1 },
    // 5: Level40.ShowWood2: the second plank, keeping the first if it was up.
    {
      x: R2 - 0.32,
      y: 2.55,
      mirror: true,
      action: (lv) => {
        if (lv.toggles[WOOD1].visible) showWood1(lv);
        else hideAll(lv);
        lv.switchers[SW_WOOD2].setState(true);
        lv.toggles[WOOD2].set(true);
      },
    },
    // 6: the right spring's plank goes.
    { x: R2 + 6.12, y: 0.29000002, mirror: true, action: (lv) => lv.toggles[JUMPER_WOOD2].set(false) },
  ],
  teleports: [
    { x: -3.583, y: -2.021, target: 1, hidden: true },
    { x: R2 + 0.27, y: -2.017, target: 0 },
  ],
  shurikens: [
    { x: -0.77, y: -1.5894729, hiding: {} },
    { x: 3.13, y: -1.5894729, hiding: { start: 4 } },
  ],
  // PeakVHidding with rotate: hanging from the ceiling, going up. The one by the button in the main
  // room (x 3.44) is left out: too hard (the owner's choice).
  spikes: [R2 - 4.14, R2 - 2.16, R2 + 2.23, R2 + 4.21].map((x) => ({ x, y: 3.13, angle: -90, scale: 0.8, hiding: { sink: 'up' as const } })),
  door: DOOR,
  // Button.prefab with Top / Bottom moved to its root: 2.29 higher in prefab terms.
  buttons: [{ x: 4.41, y: 2.14 + 2.29, action: 'openDoor' }],
  boy: BOY_START,
  // multiBoys Switching: a second boy on the left shelf; the special key hands over the controls.
  switchBoys: [{ x: -6.23, y: 0.5 }],
};
