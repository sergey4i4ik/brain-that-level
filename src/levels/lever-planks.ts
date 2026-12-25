import { BOY_START, decorWith, DOOR, prefab } from './common';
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

/**
 * Level21.unity: four planks wait up under the ceiling until their lever starts them gliding up
 * and down. The top lever (on at the start, so its plank already moves) stops and starts its
 * plank; while that plank stands still, a lever shows on the left of the middle block, which
 * swaps the button for the key it needs.
 */
export const leverPlanks: LevelLayout = {
  woods: [
    ...decorWith([
      ['wood_35', { x: 6.57, y: 1.66 }],
      ['wood_14', { x: -7.03, y: 0.6 }],
    ]),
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
      action: (lv) => {
        lv.decks[DECK.d4].toggle();
        lv.switchers[FLOOR_SWITCHER].setActive(!lv.decks[DECK.d4].started);
      },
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
  // Level21.Reset: button shown, key hidden; the top lever switched on.
  onStart: (lv) => {
    buttonShown = true;
    showButtonOrKey(lv);
    lv.switchers[TOP_SWITCHER].switch(true);
  },
};
