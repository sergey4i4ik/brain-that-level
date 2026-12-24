import Phaser from 'phaser';

// Grey halo for the white on-screen buttons (the level controls and the magnet's controls): the
// same soft grey edge all round every icon, in place of Unity's uneven scaled-up grey copy.
export const HALO_CSS = '#77777e';
export const HALO_COLOR = 0x77777e;
// Soft grey edge around the icons, in game pixels.
const HALO = { blur: 9, spread: 3 };
const HALO_PAD = 24;

/**
 * Canvas texture holding only the grey halo of an icon w x h px, centred, whose outline `path`
 * traces around (0, 0). Drawn once per key with Canvas 2D (shadow blur, round joins).
 */
export function haloTexture(
  scene: Phaser.Scene,
  key: string,
  w: number,
  h: number,
  path: (ctx: CanvasRenderingContext2D) => void,
  color = HALO_CSS,
) {
  if (scene.textures.exists(key)) return key;
  const tw = Math.ceil(w) + HALO_PAD * 2;
  const th = Math.ceil(h) + HALO_PAD * 2;
  const tex = scene.textures.createCanvas(key, tw, th)!;
  const ctx = tex.getContext();
  ctx.lineJoin = 'round';
  ctx.fillStyle = ctx.strokeStyle = color;
  // Draw the shape far off the canvas and keep only its shadow, so nothing but the soft grey
  // edge lands here (the white icon is drawn on top separately).
  const off = 10000;
  ctx.shadowColor = color;
  ctx.shadowBlur = HALO.blur;
  ctx.shadowOffsetX = off;
  ctx.translate(tw / 2 - off, th / 2);
  path(ctx);
  ctx.lineWidth = HALO.spread * 2;
  for (let i = 0; i < 2; i++) {
    ctx.fill();
    ctx.stroke();
  }
  tex.refresh();
  return key;
}
