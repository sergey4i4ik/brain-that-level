import { BOY_START, DOOR, prefab, ROOM_DECOR } from './common';
import type { LevelApi, LevelLayout } from './layout';

// Indices into the lists below (Level21's deck1..deck4, switcher, switcherTop, button, key).
const DECK = { d1: 0, d2: 1, d3: 2, d4: 3 };
const TOP_SWITCHER = 0;
const FLOOR_SWITCHER = 1;

let buttonShown = true;

/** Level21.SetButtonKeyVisibility: the key lies where the button is, one or the other. */
function showButtonOrKey(lv: LevelApi) {
  lv.buttons[0].setActive(buttonShown);
  lv.keys[0].setShown(!buttonShown);
}

/** Level21.Swtich4OnOff: the top lever's plank goes or stops; the floor lever is there while it stands. */
function toggleTopPlank(lv: LevelApi) {
  lv.decks[DECK.d4].toggle();
  lv.switchers[FLOOR_SWITCHER].setActive(!lv.decks[DECK.d4].started);
}

/**
 * Level21.unity: four planks wait up under the ceiling until their lever starts them gliding up
 * and down. The top lever (on at the start, so its plank already moves) stops and starts its
 * plank; while that plank stands still, a lever shows on the left of the middle block, which
 * swaps the button for the key it needs.
 */
export const leverPlanks: LevelLayout = {
  rock: {
    seed: 21,
    stones: [
      [-4.57, 0.12, 0.06], [-2.15, 0.17, 0.07], [2.81, 0.17, 0.08], [4.96, 0.27, 0.11], [5.15, 0.13, 0.06],
      [7.2, 0.19, 0.08],
    ],
    hollows: [[-4.05, 0.46, 0.08]],
  },
  branches: [
    ['twig', { x: -7.03, y: 0.06, scale: 0.95 }],
    ['vines-3', { x: -3.24, y: 3.6, scale: 0.55 }],
    ['branch', { x: 0.09, y: 3.6, scale: 0.95 }],
    ['branch-low', { x: 0.95, y: 3.6, flip: true }],
    ['branch-small', { x: 5.92, y: 3.6, flip: true }],
    ['vines-1', { x: 6.79, y: -0.44, scale: 0.8, flip: true }],
    ['branch-3', { x: -6.56, y: 2.71, scale: 0.63, angle: 29 }],
    ['twig-1', { x: 6.54, y: 1.66, scale: 0.84, flip: true, angle: -23 }],
  ],
  woods: [
    ...ROOM_DECOR,
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_21', -7.1995, 0.12, { scale: [1.7902501, 1.5] }),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_36', 0, -1.905, { scale: [1.88, 2.8804502] }),
    prefab('wood_4', 0.1476717, 1.73),
    prefab('wood_18', 0.526, 3.14, { angle: 90 }),
  ],
  // FloatingStartPosition / FloatingEndPosition shared by all four, 3 s each way.
  floating: [4.53, -4.3, 2.58, -2.31].map((x) => ({ x, y: 3, from: 1.75, to: -1.36, duration: 3, vertical: true, autoStart: false })),
  switchers: [
    {
      x: 0.93,
      y: 2.361,
      twoSides: true,
      action: toggleTopPlank,
    },
    {
      x: -1.032,
      y: -1.949,
      mirror: true,
      twoSides: true,
      hidden: true,
      action: (lv) => {
        buttonShown = !buttonShown;
        showButtonOrKey(lv);
      },
    },
    { x: 1.0241501, y: -1.949, action: (lv) => lv.decks[DECK.d1].start() },
    { x: 6.118, y: 0.276, mirror: true, action: (lv) => lv.decks[DECK.d2].start() },
    { x: -6.19, y: 0.78, action: (lv) => lv.decks[DECK.d3].start() },
  ],
  keys: [{ x: -0.39, y: 2.3 }],
  spikes: [
    { x: -3.31, y: -2.09, angle: 90, scale: 0.8 },
    { x: 3.55, y: -2.09, angle: 90, scale: 0.8 },
    { x: 0, y: -0.9344959, angle: 90, scale: 0.8, hiding: {} },
  ],
  door: DOOR,
  // Button.prefab with Top / Bottom moved to its root: 2.29 higher in prefab terms.
  buttons: [{ x: -0.39, y: 2.05 + 2.29, action: 'openDoor' }],
  boy: BOY_START,
  // Level21.Reset: button shown, key hidden; the top lever switched on (without the
  // click the original makes here: the owner's choice).
  onStart: (lv) => {
    buttonShown = true;
    showButtonOrKey(lv);
    lv.switchers[TOP_SWITCHER].setState(true);
    toggleTopPlank(lv);
  },
};
