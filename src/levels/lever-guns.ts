import { BOY_START, DOOR, prefab, ROOM_DECOR } from './common';
import type { LevelApi, LevelLayout } from './layout';

// arrowGuns: gun1 and gun2 hang from the ceiling, gun3 and gun4 sit on the side walls.
const GUN = { g1: 0, g2: 1, g3: 2, g4: 3 };

/** Level47.ShootArrow: that gun fires, and once every lever is on, the door opens. */
const shoot = (gun: number) => (lv: LevelApi) => {
  lv.arrowGuns[gun].shoot();
  if (lv.switchers.every((s) => s.isOn)) lv.openDoor();
};

/**
 * Level47.unity: four levers, each firing an arrow gun that covers it or the way to it. Once all
 * four are on the door opens. Two spikes in the floor sink and rise.
 */
export const leverGuns: LevelLayout = {
  rock: {
    seed: 47,
    stones: [
      [-5.61, 0.13, 0.06], [-3.92, 0.19, 0.1], [-2.2, 0.19, 0.07], [1.11, 0.2, 0.09], [2.44, 0.19, 0.09],
      [3.68, 0.11, 0.05], [7.18, 0.14, 0.05],
    ],
    hollows: [[5.41, 0.49, 0.08]],
  },
  branches: [
    ['branch-2', { x: -6.76, y: 0.06, scale: 0.55, angle: 6 }],
    ['branch', { x: -3.55, y: 3.6, scale: 0.91, flip: true }],
    ['twig', { x: -0.54, y: 3.59, flip: true }],
    ['roots-3', { x: 2.25, y: 3.59, scale: 0.95, flip: true }],
    ['branch-small', { x: 5.51, y: 3.6, scale: 1.08, flip: true }],
    ['branch-low', { x: 6.79, y: -0.44, scale: 0.91, flip: true }],
    ['twig-1', { x: -6.56, y: 2.81, scale: 0.75, angle: 25 }],
    ['twig-6', { x: -6.56, y: 1.57, scale: 1.12, flip: true, angle: 26 }],
    ['vines-5', { x: 6.54, y: 1.67, scale: 1.12, flip: true, angle: -9 }],
  ],
  woods: [
    ...ROOM_DECOR,
    prefab('wood_21', -7.225, 0.12, { scale: [1.7656499, 1.5] }),
    prefab('wood_25', 6.89, -0.37),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_36', 0, -2.12),
    prefab('wood_42', 1.7271757, -0.5283636),
    prefab('wood_42', 1.48, 0.94),
    prefab('wood_42', -1.91, 1.02),
    prefab('wood_40', 3.771716, -0.2916273),
    prefab('wood_30', -1.96, -0.6956879),
    prefab('wood_40', -3.86, -0.05),
    prefab('wood_18', 0, 1.29, { scale: [1.8445499, 1.5] }),
    // Standing on end between the two upper levers.
    prefab('wood_21', -0.01, 2.716, { angle: 90 }),
  ],
  arrowGuns: [
    { x: -5.73, y: 3.41, vertical: true, autoStart: false, reload: 1.5 },
    { x: 5.61, y: 3.41, vertical: true, autoStart: false, reload: 1.5 },
    { x: -6.3559, y: 2.03, autoStart: false, start: 1.5, reload: 2 },
    { x: 6.295, y: 2.03, left: true, autoStart: false, start: 1, reload: 1.5 },
  ],
  spikes: [-3.31, 2.99].map((x) => ({ x, y: -2.11, angle: 90, scale: 0.8, hiding: {} })),
  switchers: [
    { x: 6.115, y: 0.28, mirror: true, action: shoot(GUN.g2) },
    { x: -0.43199998, y: 1.894, mirror: true, action: shoot(GUN.g3) },
    { x: -6.19, y: 0.78, action: shoot(GUN.g1) },
    { x: 0.38800004, y: 1.894, action: shoot(GUN.g4) },
  ],
  door: DOOR,
  boy: BOY_START,
};
