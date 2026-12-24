import Phaser from 'phaser';
import { wu } from '../world';

// Level20: the room is dark (Global Light 2D at intensity 0.001) but for a point light carried
// by the boy (Light 2D, outer radius 1.8, inner 0, falloff intensity 0.5, parented to him).
// Drawn as darkness over the level with a soft hole in it: the light falls off from full at
// his centre to nothing at the radius.

const RADIUS = 1.8;
const TEX = 'flashlight';
const TEX_SIZE = 512;
/** Far enough to cover any screen around the hole. */
const FAR = 20000;
/** Over the level and whatever appears in it later (the soul when he dies). */
const DEPTH = 5;

function lightTexture(scene: Phaser.Scene) {
  if (scene.textures.exists(TEX)) return;
  const canvas = scene.textures.createCanvas(TEX, TEX_SIZE, TEX_SIZE)!;
  const ctx = canvas.context;
  const r = TEX_SIZE / 2;
  const g = ctx.createRadialGradient(r, r, 0, r, r, r);
  // Darkness = 1 - light; the light falls off a little faster near the edge.
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    g.addColorStop(t, `rgba(0,0,0,${Math.pow(t, 1.3).toFixed(3)})`);
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);
  canvas.refresh();
}

export class Flashlight {
  private hole: Phaser.GameObjects.Image;
  private sides: Phaser.GameObjects.Rectangle[];
  private r: number;

  constructor(scene: Phaser.Scene) {
    lightTexture(scene);
    this.r = wu(RADIUS);
    this.hole = scene.add.image(0, 0, TEX).setDisplaySize(this.r * 2, this.r * 2).setDepth(DEPTH);
    // Above, below, left and right of the hole.
    this.sides = [0, 1, 2, 3].map(() => scene.add.rectangle(0, 0, 1, 1, 0x000000).setOrigin(0, 0).setDepth(DEPTH));
  }

  /** Every frame: centred on him. */
  follow(x: number, y: number) {
    const r = this.r;
    this.hole.setPosition(x, y);
    const [top, bottom, left, right] = this.sides;
    top.setPosition(-FAR, -FAR).setSize(FAR * 2, FAR + y - r);
    bottom.setPosition(-FAR, y + r).setSize(FAR * 2, FAR);
    left.setPosition(-FAR, y - r).setSize(FAR + x - r, r * 2);
    right.setPosition(x + r, y - r).setSize(FAR, r * 2);
  }
}
