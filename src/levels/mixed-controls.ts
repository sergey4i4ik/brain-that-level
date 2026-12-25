import { BOY_START, DOOR, prefab, ROOM_DECOR, type Wood } from './common';
import type { LevelApi, LevelLayout } from './layout';

const MOVED: Record<number, Partial<Wood[1]>> = {
  0: { x: 2.02, y: 3.5 }, // wood_15
  5: { x: -6.46, y: 3.47 }, // wood_26
  7: { x: -6.71, y: 1.54, angle: 8.37 }, // wood_14
  9: { x: -2.01 }, // wood_2
  12: { x: -1.54 }, // wood_7
};

// Group: planks hidden until the lever by the door is pulled (Level75.ShowWoods).
const HIDDEN: Wood[] = [
  prefab('wood_42', -0.9, 0.77),
  prefab('wood_42', -4.79, 0.714),
  prefab('wood_42', 2.61, 0.78),
  prefab('wood_42', 6.34, 1.12),
  prefab('wood_40', 4.43, 1.44),
  prefab('wood_40', 0.86, 1.68),
  prefab('wood_40', -2.98, 1.57),
  prefab('wood_32', -6.136, 1.8),
];

/** Level75.ShowWoods: the hidden planks appear, and with them the second lever, up on the left. */
function showWoods(lv: LevelApi) {
  for (const t of lv.toggles) t.set(true);
  lv.switchers[1].setActive(true);
}

/**
 * Level75.unity: the controls are mixed up (the left arrow walks right, the right arrow jumps,
 * the jump button walks left). Arrows rain from five guns in the ceiling. The lever by the door
 * brings out a line of planks up to a second lever, high on the left, that opens the door; one
 * plank on the way grows spikes.
 */
export const mixedControls: LevelLayout = {
  swapControls: true,
  woods: [
    ...ROOM_DECOR.flatMap(([n, p], i): Wood[] => (i === 6 ? [] : [[n, { ...p, ...MOVED[i] }]])),
    prefab('wood_21', -7.5, 0.12),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_42', -4.12, -1.08),
    prefab('wood_42', 5.4, -1.05),
    prefab('wood_42', 2.02, -1.24),
    prefab('wood_40', -1.86, -0.50094366),
  ],
  toggleWoods: HIDDEN.map((wood) => ({ wood, hidden: true })),
  picksWoods: [{ x: 3.85, y: -0.48, wood: 'wood_40' }],
  spikes: [-2.94, 2.94].map((x) => ({ x, y: -2.08, angle: 90, scale: 0.8 })),
  shurikens: [{ x: -0.62, y: -1.5 }],
  arrowGuns: [
    { x: -4.94, y: 3.41, vertical: true, reload: 2.5 },
    { x: -2.02, y: 3.41, vertical: true, start: 4, reload: 2.5 },
    { x: 0.69, y: 3.41, vertical: true, start: 5, reload: 2.5 },
    { x: 4.87, y: 3.41, vertical: true, start: 0.9, reload: 2.5 },
    { x: 2.5, y: 3.41, vertical: true, start: 7, reload: 2.5 },
  ],
  switchers: [
    { x: 6.115, y: 0.257, mirror: true, action: showWoods },
    { x: -6.185, y: 2.41, hidden: true, action: 'openDoor' },
  ],
  door: DOOR,
  boy: BOY_START,
};
