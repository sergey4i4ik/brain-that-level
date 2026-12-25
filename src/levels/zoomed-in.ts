import { BOY_START, decorWith, DOOR, prefab } from './common';
import type { LevelLayout } from './layout';

/**
 * Level27.unity: the camera is zoomed in four times and follows the boy, so he sees only a
 * little around him. Two planks are not there until a lever on the wall starts them (Level27:
 * SetActive(false), ToggleFirstDeck / ToggleSecondDeck); the levers stop and start them again.
 * Five keys open the button under the ceiling on the right.
 */
export const zoomedIn: LevelLayout = {
  zoom: 4,
  woods: [
    ...decorWith([
      ['wood_35', { x: 6.51, y: 1.2 }],
      ['wood_14', { x: -6.6, y: 2.4 }],
    ]),
    prefab('wood_42', 1.88, -0.51),
    prefab('wood_40', 4.08, -0.82101375),
    prefab('wood_40', -3.06, 0.65),
    prefab('wood_19', 5.09, 2.0139997),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_21', -7.2828, 0.12, { scale: [1.70985, 1.5] }),
    prefab('wood_36', 0, -2.12),
  ],
  floating: [
    // Runs 0.2 further right than in Unity (to -1.99 there), to make the jump onto it from the
    // middle block a little easier; slower in step, so it keeps Unity's speed.
    { x: -3.21, y: -0.77, from: -4.11, to: -1.79, duration: 2.19, autoStart: false, hidden: true },
    { x: 1.34, y: 1.22, from: -1.63, to: 2.68, duration: 4, autoStart: false, hidden: true },
  ],
  switchers: [
    { x: 6.159398, y: 0.267, mirror: true, twoSides: true, action: (lv) => lv.decks[0].toggle() },
    { x: -6.18, y: 0.78, twoSides: true, action: (lv) => lv.decks[1].toggle() },
  ],
  spikes: [
    { x: -3.5, y: -2.1, angle: 90, scale: 0.8, hiding: {} },
    { x: 2.88, y: -2.08, angle: 90, scale: 0.8 },
    // Not in the Unity scene we have, but in the released game (the user's video): sinking into
    // the floor and shooting back up between the floor spike and the key.
    { x: 5.0, y: -2.1, angle: 90, scale: 0.8, hiding: {} },
  ],
  keys: [
    { x: 5.7139993, y: -2.1151898 },
    { x: -5.38, y: 2.14 },
    { x: 1.11, y: 2.93 },
    { x: -1.66, y: 3.03 },
    { x: 4.24, y: 1.48 },
  ],
  door: DOOR,
  // Button.prefab with Top / Bottom moved to its root: 2.29 higher in prefab terms.
  buttons: [{ x: 5.08, y: 2.37 + 2.29, action: 'openDoor' }],
  boy: BOY_START,
};
