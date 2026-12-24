import Phaser from 'phaser';
import { wu, wx, wy } from '../world';

/**
 * Level decoration and building pieces, redrawn as SVG from Unity's wood.png atlas.
 * Keyed by the Unity sprite name (wood_N) as it appears in the scenes and woods/*.prefab, so
 * levels can be ported by name. Size is the original slice in pixels (100 px = 1 world unit),
 * which is also each SVG's viewBox. Only the 31 slices the levels use were redrawn.
 */
export const WOOD = {
  // Grass tufts and sprouts (on the floor)
  wood_1: { file: 'grass-1', w: 49, h: 55 },
  wood_2: { file: 'grass-2', w: 57, h: 47 },
  wood_3: { file: 'grass-3', w: 52, h: 56 },
  wood_6: { file: 'sprout-1', w: 16, h: 19 },
  wood_7: { file: 'sprout-2', w: 24, h: 21 },
  wood_8: { file: 'sprout-3', w: 25, h: 30 },
  // Planks: long (~2.07 u), medium (~1.7 u), short (~0.85 u)
  wood_4: { file: 'plank-long-a', w: 207, h: 22 },
  wood_5: { file: 'plank-long-b', w: 207, h: 21 },
  wood_11: { file: 'plank-long-c', w: 205, h: 21 },
  wood_21: { file: 'plank-long-d', w: 207, h: 23 },
  wood_25: { file: 'plank-long-e', w: 206, h: 24 },
  wood_13: { file: 'plank-medium-a', w: 170, h: 22 },
  wood_18: { file: 'plank-medium-b', w: 171, h: 23 },
  wood_19: { file: 'plank-medium-c', w: 170, h: 27 },
  wood_22: { file: 'plank-medium-d', w: 171, h: 23 },
  wood_27: { file: 'plank-short-a', w: 86, h: 24 },
  wood_30: { file: 'plank-short-b', w: 85, h: 23 },
  wood_32: { file: 'plank-short-c', w: 85, h: 23 },
  // Blocks and shapes
  wood_40: { file: 'block-small-a', w: 43, h: 23 },
  wood_42: { file: 'block-small-b', w: 43, h: 23 },
  wood_36: { file: 'block', w: 85, h: 43 },
  wood_17: { file: 'frame', w: 87, h: 86 },
  wood_38: { file: 'triangle', w: 82, h: 84 },
  wood_47: { file: 'circle', w: 42, h: 44 },
  wood_33: { file: 'pole', w: 41, h: 237 },
  // Cracks / branches (background decoration on the ceiling and walls)
  wood_14: { file: 'crack-1', w: 148, h: 204 },
  wood_15: { file: 'crack-2', w: 81, h: 105 },
  wood_16: { file: 'crack-3', w: 86, h: 112 },
  wood_26: { file: 'crack-4', w: 80, h: 135 },
  wood_35: { file: 'crack-5', w: 131, h: 125 },
  wood_43: { file: 'crack-6', w: 82, h: 153 },
} as const;

export type WoodName = keyof typeof WOOD;

const key = (name: WoodName) => `wood-${WOOD[name].file}`;

/** Loads the given pieces (all by default), rasterised at 3x so they stay sharp when scaled. */
export function preloadWood(load: Phaser.Loader.LoaderPlugin, names = Object.keys(WOOD) as WoodName[]) {
  for (const n of names) load.svg(key(n), `assets/objects/wood/${WOOD[n].file}.svg`, { scale: 3 });
}

export interface WoodPlacement {
  x: number;
  y: number;
  /** Unity localScale (x, y). Negative values flip. */
  scale?: [number, number];
  /** Rotation in degrees, counter-clockwise like Unity. */
  angle?: number;
  flipX?: boolean;
  flipY?: boolean;
  /**
   * Solid box (BoxCollider2D of the woods/*.prefab): [width, height, offsetX, offsetY] in the
   * piece's own units, before scale. Pieces without one are decoration only.
   */
  body?: [number, number, number?, number?];
  /** Solid circle instead (CircleCollider2D): radius in the piece's own units, before scale. */
  circle?: number;
}

/** Adds a piece at a Unity world position; (ox, oy) is the screen position of the world origin. */
export function addWood(scene: Phaser.Scene, ox: number, oy: number, name: WoodName, p: WoodPlacement) {
  const { w, h } = WOOD[name];
  const [sx, sy] = p.scale ?? [1, 1];
  return scene.add
    .image(ox + wx(p.x), oy + wy(p.y), key(name))
    .setDisplaySize(wu((w / 100) * Math.abs(sx)), wu((h / 100) * Math.abs(sy)))
    .setFlip(!!p.flipX !== sx < 0, !!p.flipY !== sy < 0)
    .setAngle(-(p.angle ?? 0));
}
