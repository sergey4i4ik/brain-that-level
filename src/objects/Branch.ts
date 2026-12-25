import type Phaser from 'phaser';
import { wx, wy } from '../world';

/**
 * Branches, roots and vines growing out of the ceiling and walls (decoration only). Sizes are the
 * SVGs' own, in screen px; the root is the point they grow from. The first six
 * are for the one-screen levels, all of them for the big ones. tools/branches/ holds the small ones
 * left over: move one to public/assets/objects/branches/ and add it here to use it.
 */
const BRANCHES = {
  twig: { w: 175, h: 142, rootX: 8, rootY: 7 },
  roots: { w: 155, h: 198, rootX: 97, rootY: 4 },
  'branch-small': { w: 100, h: 105, rootX: 7, rootY: 6 },
  branch: { w: 207, h: 144, rootX: 198, rootY: 40 },
  'branch-low': { w: 113, h: 88, rootX: 107, rootY: 22 },
  vines: { w: 262, h: 235, rootX: 161, rootY: 2 },
  // For the big levels
  'branch-1': { w: 234, h: 139, rootX: 7, rootY: 27 },
  'branch-2': { w: 149, h: 235, rootX: 12, rootY: 8 },
  'branch-3': { w: 206, h: 182, rootX: 9, rootY: 10 },
  'branch-4': { w: 161, h: 93, rootX: 4, rootY: 38 },
  'branch-5': { w: 129, h: 119, rootX: 125, rootY: 30 },
  'roots-1': { w: 137, h: 133, rootX: 75, rootY: 4 },
  'roots-2': { w: 74, h: 96, rootX: 43, rootY: 4 },
  'roots-3': { w: 130, h: 191, rootX: 74, rootY: 5 },
  'roots-4': { w: 123, h: 140, rootX: 74, rootY: 4 },
  'roots-6': { w: 69, h: 116, rootX: 4, rootY: 6 },
  'twig-1': { w: 159, h: 116, rootX: 5, rootY: 8 },
  'twig-2': { w: 126, h: 169, rootX: 9, rootY: 5 },
  'twig-3': { w: 75, h: 77, rootX: 6, rootY: 5 },
  'twig-4': { w: 116, h: 104, rootX: 109, rootY: 5 },
  'twig-5': { w: 93, h: 90, rootX: 4, rootY: 7 },
  'twig-6': { w: 97, h: 57, rootX: 93, rootY: 7 },
  'twig-7': { w: 104, h: 70, rootX: 98, rootY: 5 },
  'vines-1': { w: 123, h: 152, rootX: 57, rootY: 2 },
  'vines-2': { w: 91, h: 130, rootX: 43, rootY: 2 },
  'vines-3': { w: 109, h: 187, rootX: 58, rootY: 2 },
  'vines-4': { w: 143, h: 178, rootX: 75, rootY: 2 },
  'vines-5': { w: 76, h: 106, rootX: 3, rootY: 5 },
  'vines-9': { w: 93, h: 123, rootX: 55, rootY: 2 },
} as const;

export type BranchName = keyof typeof BRANCHES;

export interface BranchPlacement {
  /** Where it grows from, world units: a little inside the wall or ceiling. */
  x: number;
  y: number;
  scale?: number;
  /** Mirrored left to right. */
  flip?: boolean;
  /** Turned by this many degrees, counter-clockwise. */
  angle?: number;
}

const key = (name: BranchName) => `branch-${name}`;

export function preloadBranches(load: Phaser.Loader.LoaderPlugin) {
  for (const name of Object.keys(BRANCHES) as BranchName[]) load.svg(key(name), `assets/objects/branches/${name}.svg`, { scale: 2 });
}

/** Adds a branch; (ox, oy) is the screen position of the world origin. */
export function addBranch(scene: Phaser.Scene, ox: number, oy: number, name: BranchName, p: BranchPlacement) {
  const { w, h, rootX, rootY } = BRANCHES[name];
  const s = p.scale ?? 1;
  return scene.add
    .image(ox + wx(p.x), oy + wy(p.y), key(name))
    .setOrigin(p.flip ? 1 - rootX / w : rootX / w, rootY / h)
    .setDisplaySize(w * s, h * s)
    .setFlipX(!!p.flip)
    .setAngle(-(p.angle ?? 0));
}
