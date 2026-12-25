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
    const touching = boy?.alive ? new Set(contactsOf(scene, boy.body).map((c) => c.other)) : new Set();
    for (const pieces of lines)
      for (const p of pieces) {
        if (p.gone) continue;
        if (p.trap && !p.falling && touching.has(p.body)) {
          p.falling = true;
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

// Decor: Room pieces moved about this big room, and a mirrored copy (Sticks (1): scale x -1 at 14.67).
const at = (i: number, x: number, y: number, more: Partial<Wood[1]> = {}): Wood => [ROOM_DECOR[i][0], { ...ROOM_DECOR[i][1], x, y, ...more }];
const mirrored = (i: number, x: number, y: number, angle = ROOM_DECOR[i][1].angle ?? 0): Wood => {
  const p = ROOM_DECOR[i][1];
  return [ROOM_DECOR[i][0], { ...p, x: 14.67 - x, y, angle: -angle, flipX: !p.flipX }];
};
const DECOR: Wood[] = [
  at(7, -6.41, 2.01), // wood_14
  at(0, 17.25, 10.6), // wood_15
  at(1, 21.24, 3.7, { angle: -0.34 }), // wood_15 (1)
  at(2, 11.45, 10.24), // wood_16
  at(2, -6.29, 6.12, { angle: -121.4 }), // wood_16 (1)
  at(3, 20.51, 10.66), // wood_43
  at(4, 14.68, 10.88), // wood_26
  at(4, 21.12, -0.04, { angle: 102.2 }), // wood_26 (1)
  at(5, 7.88, 10.42), // wood_26 at 1.33
  at(6, 21.29, 6.95), // wood_35
  ...ROOM_DECOR.slice(8), // Grass, where it always is
  at(8, 17.81, -2.2), // wood_1 (1)
  at(9, 12.04, -2.27), // wood_2 (1)
  at(10, 8.81, -2.24), // wood_3 (1)
  at(11, 18.26, -2.37), // wood_6 (1)
  at(12, 0.17, -2.36), // wood_7 (2)
  at(12, 12.51, -2.36), // wood_7 (1)
  at(13, 15.23, -2.32), // wood_8 (1)
  at(14, 20.51, -2.32), // wood_6 (2)
  mirrored(0, 9.33, 10.86, -33.2),
  mirrored(2, 12.46, 10.88),
  mirrored(3, 20.51, 10.66),
  mirrored(4, 14.68, 10.88),
  mirrored(5, 17.18, 10.42),
  mirrored(5, 21.53, 8.01),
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
