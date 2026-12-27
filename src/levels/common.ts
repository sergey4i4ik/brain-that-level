import type { WoodName, WoodPlacement } from '../objects/wood';

export type Wood = [WoodName, WoodPlacement];

/**
 * The grass of the room most levels share (Level*.unity > Sticks and Grass). Positions are world
 * (the Grass group sits at y 0.76). The branches on the ceiling and walls are LevelLayout.branches.
 */
export const ROOM_DECOR: Wood[] = [
  ['wood_1', { x: 4.25, y: -2.2 }],
  ['wood_2', { x: -2.45, y: -2.27 }],
  ['wood_3', { x: -4.75, y: -2.24 }],
  ['wood_6', { x: 4.7, y: -2.37, scale: [1.3, 1.3] }],
  ['wood_7', { x: -1.98, y: -2.36, scale: [1.3, 1.3] }],
  ['wood_8', { x: 1.67, y: -2.32, scale: [1.3, 1.3] }],
  ['wood_6', { x: 6.95, y: -2.32, scale: [2, 2] }],
];

/** Room decor with pieces changed by their index in ROOM_DECOR, and some left out. */
export function decorMoved(changes: Record<number, Partial<WoodPlacement>>, drop: number[] = []): Wood[] {
  return ROOM_DECOR.flatMap(([name, p], i): Wood[] => (drop.includes(i) ? [] : [[name, { ...p, ...changes[i] }]]));
}

/** Room decor with some pieces moved (pieces whose name appears only once in it). */
export function decorWith(changes: [WoodName, Partial<WoodPlacement>][]): Wood[] {
  return ROOM_DECOR.map(([name, p]) => {
    const c = changes.find(([n]) => n === name);
    return [name, c ? { ...p, ...c[1] } : p];
  });
}

/**
 * Solid wooden pieces (woods/*.prefab): their default scale and BoxCollider2D
 * [width, height, offsetX, offsetY] in the piece's own units.
 */
const PREFABS: Partial<Record<WoodName, { scale: [number, number]; body: [number, number, number, number]; circle?: number }>> = {
  wood_4: { scale: [1.5, 1.5], body: [2.0329, 0.1969, -0.0007, 0.0019] },
  wood_5: { scale: [1.5, 1.5], body: [2.07, 0.21, 0, 0] },
  wood_11: { scale: [1.5, 1.5], body: [2.0303, 0.1922, -0.0048, -0.0045] },
  wood_13: { scale: [1.26, 2.2], body: [1.678, 0.2046, -0.011, -0.0077] },
  wood_18: { scale: [1.5, 1.5], body: [1.6686, 0.191, -0.0037, -0.0024] },
  wood_19: { scale: [1.5, 1.5], body: [1.6419, 0.1926, -0.0039, 0.0271] },
  wood_21: { scale: [1.5, 1.5], body: [2.0533, 0.1867, -0.0083, 0.005] },
  wood_22: { scale: [1.53, 2.23], body: [1.6772, 0.203, -0.0164, -0.0135] },
  wood_25: { scale: [1.5, 1.5], body: [2.0402, 0.1948, 0.0099, 0.0028] },
  wood_27: { scale: [1.5, 1.5], body: [0.8113, 0.1969, -0.0056, 0.0009] },
  wood_30: { scale: [1.5, 1.5], body: [0.8193, 0.1937, -0.0014, 0.0042] },
  wood_32: { scale: [1.5, 1.5], body: [0.8189, 0.1877, 0.0044, 0.0078] },
  wood_36: { scale: [1.88, 1.88], body: [0.8241, 0.418, 0.001, -0.006] },
  wood_40: { scale: [1.5, 1.5], body: [0.408, 0.1969, 0.011, -0.0011] },
  wood_42: { scale: [1.5, 1.5], body: [0.3902, 0.2049, -0.001, -0.0021] },
  // A round block (CircleCollider2D radius 0.19); body is only its bounding box.
  wood_47: { scale: [1.7, 1.7], body: [0.38, 0.38, 0, 0], circle: 0.19 },
};

/**
 * A solid piece placed like the prefab instance in a scene: scale only when overridden; angle in
 * degrees, counter-clockwise like Unity; flipX
 * and flipY mirror the picture (SpriteRenderer.m_FlipX / m_FlipY), not the collider. look draws it
 * as another piece of the same size: cracked instead of plain, with nothing changed in play.
 */
export function prefab(
  name: WoodName,
  x: number,
  y: number,
  opts: { scale?: [number, number]; angle?: number; flipX?: boolean; flipY?: boolean; look?: WoodName } = {},
): Wood {
  const p = PREFABS[name];
  if (!p) throw new Error(`no prefab data for ${name}`);
  const scale = opts.scale ?? p.scale;
  const look = opts.look && lookOf(opts.look, x, y, scale, p.body);
  return [name, { x, y, scale, angle: opts.angle, flipX: opts.flipX, flipY: opts.flipY, body: p.body, circle: p.circle, look }];
}

/** Where and how big another piece is drawn to cover the box of this one (a level plank only: no angle). */
function lookOf(name: WoodName, x: number, y: number, [sx, sy]: [number, number], [w, h, ox, oy]: [number, number, number, number]) {
  const [lw, lh, lx, ly] = prefabData(name).body;
  const scale: [number, number] = [(w * sx) / lw, (h * sy) / lh];
  return { name, x: x + ox * sx - lx * scale[0], y: y + oy * sy - ly * scale[1], scale };
}

/** Prefab collider data, for pieces placed outside the woods list (the floating deck). */
export function prefabData(name: WoodName) {
  const p = PREFABS[name];
  if (!p) throw new Error(`no prefab data for ${name}`);
  return p;
}

/** Room decor (ROOM_DECOR, by index) with pieces moved or left out (null), shifted by dx. */
export function roomDecor(dx: number, moved: Record<number, Partial<Wood[1]> | null>): Wood[] {
  return ROOM_DECOR.flatMap(([name, p], i): Wood[] => {
    if (moved[i] === null) return [];
    const q = { ...p, ...moved[i] };
    return [[name, { ...q, x: q.x + dx }]];
  });
}

/** The platforms of the start and exit (Woods in most levels). */
export const START_AND_EXIT: Wood[] = [
  prefab('wood_13', -7.66, -1.87),
  prefab('wood_21', -7.5, 0.12),
  prefab('wood_22', -7.25, -2.28),
  prefab('wood_25', 6.89, -0.37),
];

/** Spikes side by side from x to x: standing on the floor, or hanging from the ceiling. */
export const spikesUp = (from: number, to: number, n: number, y = -2.08) =>
  Array.from({ length: n }, (_, i) => ({ x: n > 1 ? from + ((to - from) * i) / (n - 1) : from, y, angle: 90, scale: 0.8 }));
export const spikesDown = (from: number, to: number, n: number, y = 3.12) => spikesUp(from, to, n, y).map((s) => ({ ...s, angle: -90 }));

/** Grass and sticks by their index in ROOM_DECOR, each at its own x. */
export const grass = (...at: [number, number][]): Wood[] => at.map(([i, x]) => [ROOM_DECOR[i][0], { ...ROOM_DECOR[i][1], x }]);

/** Door.prefab where most levels have it. */
export const DOOR = { x: 6.133, y: -1.462 };
/** BoyStartPosition: behind the left black edge; he walks in 1 unit onto the upper step. */
export const BOY_START = { x: -8.28, y: -1.24 };
