import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { addWood } from '../objects/wood';
import { Body, contactsOf, type MBody, staticRect } from '../physics';
import { wu, wx, wy } from '../world';
import { BOY_START, prefab, prefabData, ROOM_DECOR, type Wood } from './common';
import type { LevelApi, LevelLayout } from './layout';

type Plank = [x: number, y: number, trap: boolean];

/** A row of wood_40 planks a unit apart: [index, dy] where it is raised or lowered, and the traps. */
function row(px: number, py: number, from: number, to: number, dys: Record<number, number>, traps: number[]): Plank[] {
  const out: Plank[] = [];
  for (let i = from; i <= to; i++) out.push([px - 5.2 + i, py + (dys[i] ?? 0), traps.includes(i)]);
  return out;
}

// Line, Line (1) and Line (2): the planks with a TriggerItem (lv:OnWood) fall when the boy touches them.
const LINES: Plank[][] = [
  row(0, -0.7, 0, 25, { 25: 0.77 }, [2, 4, 6, 9, 12, 14, 16, 19, 21, 24]),
  row(-0.2, 2.6, 1, 25, { 1: 0.56, 25: -0.7 }, [3, 5, 7, 10, 13, 15, 17, 20, 23]),
  row(0.73, 6.51, 0, 24, { 0: -1.3, 23: 0.5, 24: 1.15 }, [2, 4, 6, 8, 11, 13, 16, 18, 21, 23]),
];
// Their colliders are a little thinner than the prefab's (m_Size.y 0.188, m_Offset.y -0.0056).
const BODY_H = 0.1880046;
const BODY_OY = -0.005569406;
// The laser along the floor: a falling plank reaching it is gone.
const LASER_Y = -2.3;

/**
 * Level72: one line of planks at a time (Line, then Line (1) after the lever on the right, then
 * Line (2) after the lever on the left). A trap plank the boy touches drops (gravityScale 1.75,
 * not turning), into the laser along the floor, where it vanishes.
 */
function start(lv: LevelApi) {
  const { scene } = lv;
  const OX = GAME_WIDTH / 2;
  const OY = GAME_HEIGHT / 2;
  const [w, , bx] = prefabData('wood_40').body;
  const [sx, sy] = prefabData('wood_40').scale;
  type Piece = { image: Phaser.GameObjects.Image; body: MBody; trap: boolean; falling: boolean; gone: boolean; dy: number; inWorld: boolean };
  const lines: Piece[][] = LINES.map((planks) =>
    planks.map(([x, y, trap]) => {
      const [name, p] = prefab('wood_40', x, y);
      const image = addWood(scene, OX, OY, name, p);
      const body = staticRect(scene, image.x + wx(bx * sx), image.y + wy(BODY_OY * sy), wu(w * sx), wu(BODY_H * sy));
      return { image, body, trap, falling: false, gone: false, dy: body.position.y - image.y, inWorld: true };
    }),
  );
  // In the world or out of it (adding a body twice would leave a copy behind on removal).
  const place = (p: Piece, on: boolean) => {
    p.image.setVisible(on);
    if (on === p.inWorld) return;
    p.inWorld = on;
    if (on) scene.matter.world.add(p.body);
    else scene.matter.world.remove(p.body);
  };
  const show = (line: number) => lines.forEach((pieces, i) => pieces.forEach((p) => place(p, i === line && !p.gone)));
  show(0);
  current = show;

  const watch = () => {
    const boy = lv.boy;
    const contacts = boy?.alive ? contactsOf(scene, boy.body) : [];
    const touching = new Set(contacts.map((c) => c.other));
    // Planks right under his feet.
    const under = new Set(contacts.filter((c) => c.ny > 0.5).map((c) => c.other));
    for (const pieces of lines)
      for (const p of pieces) {
        if (p.gone) continue;
        if (p.trap && !p.falling && touching.has(p.body)) {
          p.falling = true;
          // Stepped on, it takes him down: a quick jump used to save him (the owner's choice).
          if (boy && under.has(p.body) && !boy.draggedBy) boy.doomed = true;
          Body.setStatic(p.body, false);
          Body.setMass(p.body, 1);
          Body.setInertia(p.body, Infinity);
          p.body.gravityScale = { x: 1, y: 1.75 };
        }
        if (!p.falling) continue;
        p.image.setPosition(p.body.position.x - wx(bx * sx), p.body.position.y - p.dy);
        if (p.body.bounds.max.y >= OY + wy(LASER_Y)) {
          p.gone = true;
          place(p, false);
        }
      }
  };
  scene.events.on('update', watch);
  scene.events.once('shutdown', () => scene.events.off('update', watch));
}

// The line switch of the running level (Level72.FirstLineChange / SecondLineChange).
let current: (line: number) => void = () => {};

// Decor: Room pieces moved about this big room.
const at = (i: number, x: number, y: number, more: Partial<Wood[1]> = {}): Wood => [ROOM_DECOR[i][0], { ...ROOM_DECOR[i][1], x, y, ...more }];
const DECOR: Wood[] = [
  ...ROOM_DECOR, // Grass, where it always is
  at(0, 17.81, -2.2), // wood_1 (1)
  at(1, 12.04, -2.27), // wood_2 (1)
  at(2, 8.81, -2.24), // wood_3 (1)
  at(3, 18.26, -2.37), // wood_6 (1)
  at(4, 0.17, -2.36), // wood_7 (2)
  at(4, 12.51, -2.36), // wood_7 (1)
  at(5, 15.23, -2.32), // wood_8 (1)
  at(6, 20.51, -2.32), // wood_6 (2)
];

/**
 * Level72.unity (MovingLevel, both ways): a big room, two screens wide and two high, a laser
 * along its whole floor. A line of planks across it, some of which drop when touched; the lever
 * at the far right swaps it for a line higher up, the lever back on the left for the top line,
 * which leads to the way out, high on the right.
 */
export const fallingPlanks: LevelLayout = {
  scroll: { maxX: 15, maxY: 7.3, bg: { x: 7.75, y: 3.73, scaleX: 1.72, scaleY: 1.4 } },
  frame: {
    startWall: [-9.15, 3.8224, 0.79, 16.001698],
    floor: [7.7152, -3.34, 34.396294, 1.75],
    leftWall: [-7.6307, 5.5406, 2.3528118, 10.702107],
    ceil: [6.8099, 11.16, 32.44699, 0.71],
    rightWall: [22.19, 2.9349, 1.58, 11.168618],
    rightOver: [23.4, 4.3353, 1.57, 14.192415],
    finishWall: [24.16, 4.2462, 1.11, 14.547681],
  },
  rock: {
    seed: 72,
    stones: [
      [-5.48, 0.17, 0.08], [-4.04, 0.18, 0.08], [-2.23, 0.13, 0.06], [-0.16, 0.19, 0.08], [1.45, 0.26, 0.08],
      [1.62, 0.1, 0.05], [2.69, 0.29, 0.08], [2.9, 0.15, 0.07], [4.5, 0.19, 0.08], [5.81, 0.41, 0.08],
      [7.15, 0.11, 0.05], [10.05, 0.3, 0.08], [10.26, 0.14, 0.07], [11.84, 0.17, 0.07], [13.33, 0.19, 0.08],
      [15.59, 0.27, 0.08], [16.89, 0.15, 0.06], [19.1, 0.28, 0.08], [19.31, 0.18, 0.08], [21.23, 0.19, 0.08],
    ],
    hollows: [[-3.23, 0.69, 0.12], [0.64, 0.58, 0.11], [5.11, 0.71, 0.1], [9.31, 0.67, 0.11]],
  },
  branches: [
    ['roots-4', { x: -5.84, y: 10.89, scale: 1.05, flip: true }],
    ['twig', { x: -2.51, y: 10.9, scale: 1.21 }],
    ['vines', { x: 0.4, y: 10.89, scale: 1.14 }],
    ['branch', { x: 2.21, y: 10.9, scale: 1.04, flip: true }],
    ['twig-2', { x: 5.34, y: 10.9, scale: 1.21, angle: -1 }],
    ['branch-2', { x: 7.88, y: 10.9, scale: 1.26, flip: true, angle: 0 }],
    ['vines-1', { x: 11.45, y: 10.89, scale: 1.12 }],
    ['roots-2', { x: 14.68, y: 10.89, scale: 1.17 }],
    ['branch-1', { x: 17.25, y: 10.9, scale: 1.17, angle: -32 }],
    ['vines-9', { x: 20.51, y: 10.89, scale: 1.19, flip: true }],
    ['twig-7', { x: -7.09, y: 0.06, scale: 0.67, flip: true, angle: -2 }],
    ['vines-5', { x: -6.56, y: 8.01, scale: 1.04, angle: 13 }],
    ['twig-3', { x: -6.56, y: 6.12, angle: 34 }],
    ['branch-3', { x: -6.56, y: 2.01, scale: 0.81, angle: 23 }],
    ['branch-4', { x: 21.54, y: 6.95, scale: 0.96, flip: true, angle: -9 }],
    ['branch-5', { x: 21.54, y: 3.7, angle: -7 }],
    ['roots-6', { x: 21.54, y: -0.04, scale: 0.88, flip: true, angle: -28 }],
  ],
  woods: [
    ...DECOR,
    prefab('wood_21', -7.6841, 0.12, { scale: [1.3219305, 1.5] }),
    prefab('wood_13', -7.66, -1.87),
    prefab('wood_22', -7.25, -2.28),
    prefab('wood_25', 22.29, 8.57, { flipY: true }),
    prefab('wood_32', 21.2019, 0.9, { scale: [1.97505, 1.5] }),
    prefab('wood_32', -6.15, 3.8899996, { scale: [1.97505, 1.5] }),
  ],
  lasers: [{ x: -5.95, y: -2.3, angle: -90, width: 185 }],
  switchers: [
    { x: 21.12, y: 1.5220001, mirror: true, action: () => current(1) },
    { x: -6.177, y: 4.5119996, action: () => current(2) },
  ],
  onStart: start,
  boy: BOY_START,
};
