import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { Body, staticRect } from '../physics';
import { wu, wx, wy } from '../world';
import { BOY_START, prefab, ROOM_DECOR } from './common';
import { later } from './keyCounter';
import type { LevelApi, LevelLayout } from './layout';

// Mines: invisible triggers (0.5 x 0.05) on the floor and under the ceiling.
const MINES: [number, number][] = [
  ...[-4.75, -2.76, -0.19, 2.08, 4.53].map((x): [number, number] => [x, -2.44]),
  ...[4.63, 2.32, -0.94, -3.2, -5.51, -7.23].map((x): [number, number] => [x, 3.48]),
];
const MINE = { w: 0.5, h: 0.05 };
// FloorDeck: a black block (0.5 x 2) hidden in the floor until it is needed.
const DECK = { x: 0, y: -3.47, w: 0.5, h: 2 };
const UP = 1.58;

/**
 * Level74.MoveFloorDeck: touching a mine, the boy is caught: the block jumps under him (over him
 * when he is upside down), he is frozen on it and it carries him 1.58 up (down) in 0.3 s. He
 * stays stuck there: if no spike has got him, the level starts over.
 */
function start(lv: LevelApi) {
  const { scene } = lv;
  const OX = GAME_WIDTH / 2;
  const OY = GAME_HEIGHT / 2;
  const image = scene.add.rectangle(OX + wx(DECK.x), OY + wy(DECK.y), wu(DECK.w), wu(DECK.h), 0x000000).setDepth(2).setVisible(false);
  const body = staticRect(scene, image.x, image.y, wu(DECK.w), wu(DECK.h));
  const mines = MINES.map(([x, y]) => new Phaser.Geom.Rectangle(OX + wx(x) - wu(MINE.w) / 2, OY + wy(y) - wu(MINE.h) / 2, wu(MINE.w), wu(MINE.h)));
  let caught = false;

  const watch = () => {
    const boy = lv.boy;
    if (!boy?.alive || lv.over) return;
    const y = -(boy.body.position.y - OY) / wu(1);
    if (y < -6 || y > 6) return lv.restart(); // off the screen, to be safe
    if (caught || !mines.some((m) => Phaser.Geom.Intersects.RectangleToRectangle(m, boy.rect))) return;
    caught = true;
    boy.held = true;
    const down = !boy.antigravity;
    const b = boy.body.bounds;
    const h = (b.max.y - b.min.y) / 2 + wu(DECK.h) / 2 + wu(0.015);
    const at = { x: boy.body.position.x, y: boy.body.position.y + (down ? h : -h) };
    Body.setPosition(body, at);
    image.setPosition(at.x, at.y).setVisible(true);
    later(scene, 0.8, () => lv.boy?.alive && !lv.over && lv.restart());
    let last = at.y;
    scene.tweens.add({
      targets: image,
      y: at.y + (down ? -wu(UP) : wu(UP)),
      duration: 300,
      ease: 'Linear',
      onUpdate: () => {
        Body.setPosition(body, { x: image.x, y: image.y });
        boy.carry(0, image.y - last);
        last = image.y;
      },
    });
  };
  scene.events.on('update', watch);
  scene.events.once('shutdown', () => scene.events.off('update', watch));
}

// Peaks: a long plank with a row of spikes up out of it and a row down (their x along it).
const ROW = [-2.513, -1.963, -1.413, -0.863, -0.313, 0.237, 0.787, 1.337, 1.887, 2.437];
const peaks = (gx: number, up: number[], down: number[]) => [
  ...up.map((x) => ({ x: gx + x, y: 0.47 + 0.516, angle: 90, scale: 0.8 })),
  ...down.map((x) => ({ x: gx + x, y: 0.47 - 0.504, angle: -90, scale: 0.8 })),
];

/**
 * Level74.unity (canToggleBoyGravity, jumpForce 4.8): mines hidden on the floor and under the ceiling. Two long planks across the middle bristle with spikes on both sides,
 * and two spikes on the right wall come and go. The way out is high on the left, above the start.
 */
export const mines: LevelLayout = {
  controls: { special: true },
  gravityToggle: true,
  boyTune: { jump: 4.8 },
  frame: {
    floor: [0.1231, -3.3403, 19.21259, 1.75393],
    rightOver: null,
    startWall: [-9.15, -2.0305, 0.79, 4.295803],
    ceil: [-0.6898, 3.86, 17.446064, 0.71],
    rightWall: [7.19, 0.7543, 1.58, 6.8500347],
    finishWall: [-9.1422, 2.1125, 0.8266282, 4.2579193],
    leftWall: [-7.7158, 0.7943, 2.5231678, 1.20922],
  },
  rock: {
    seed: 74,
    evenCeiling: true,
    stones: [[-3.7, 0.3, 0.14], [-0.95, 0.15, 0.07], [0.7, 0.36, 0.16], [0.94, 0.14, 0.06], [5.6, 0.2, 0.09]],
    hollows: [[3.05, 0.66, 0.11]],
  },
  branches: [
    ['branch', { x: -7.11, y: 3.6, flip: true }],
    ['branch-low', { x: -6.84, y: 0.06, scale: 0.7, flip: true }],
    ['roots', { x: -3.55, y: 3.59, flip: true }],
    ['twig', { x: -0.32, y: 3.59 }],
    ['branch-small', { x: 2.25, y: 3.6, scale: 0.96 }],
    ['vines', { x: 4.21, y: 3.59, scale: 1.06, flip: true }],
    ['branch-5', { x: 6.54, y: 0.38, scale: 0.87, angle: -11 }],
    ['twig-4', { x: 6.54, y: -1.66, angle: -37 }],
  ],
  woods: [
    ...ROOM_DECOR,
    [ROOM_DECOR[3][0], { ...ROOM_DECOR[3][1], x: -0.18 }], // wood_6 (1)
    prefab('wood_21', -7.6233, 0.12, { scale: [1.380717, 1.5] }),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_25', -7.975, 1.37, { flipX: true, flipY: true }),
    prefab('wood_21', -3.27 + 0.0966, 0.47, { scale: [2.8990636, 1.5] }),
    prefab('wood_21', 2.75 - 0.1452, 0.47, { scale: [2.9459212, 1.5] }),
  ],
  spikes: [
    ...peaks(-3.27, [...ROW, 2.975], [...ROW, 2.975]),
    ...peaks(2.75, ROW, ROW),
    { x: 6.014, y: 2.02, angle: 180, scale: 0.8, hiding: { sink: 'right' } },
    { x: 6.014, y: -0.74, angle: 180, scale: 0.8, hiding: { sink: 'right' } },
  ],
  onStart: start,
  boy: BOY_START,
};
