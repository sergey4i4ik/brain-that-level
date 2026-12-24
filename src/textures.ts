import Phaser from 'phaser';

/**
 * Textures drawn in code instead of PNGs (the canvas equivalent of CSS gradients).
 * Drawn at 2x so they stay sharp when scaled up.
 */
export function createUiTextures(scene: Phaser.Scene) {
  createLine(scene);
}

// Replacement for line.png (652x7 slice): a thin white bar that tapers to points
// at both ends, with a soft glow around the middle.
export const LINE_W = 652;
export const LINE_H = 7;

function createLine(scene: Phaser.Scene) {
  const k = 2;
  const w = LINE_W * k;
  const h = LINE_H * k;
  const tex = scene.textures.createCanvas('ui-line', w, h);
  if (!tex) return;
  const ctx = tex.getContext();
  const mid = h / 2;

  // Glow: wider, faint, fading out towards the ends.
  const glow = ctx.createLinearGradient(0, 0, w, 0);
  glow.addColorStop(0, 'rgba(255,255,255,0)');
  glow.addColorStop(0.2, 'rgba(255,255,255,0.35)');
  glow.addColorStop(0.8, 'rgba(255,255,255,0.35)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.ellipse(w / 2, mid, w * 0.42, mid, 0, 0, Math.PI * 2);
  ctx.fill();

  // Core: tapered bar, full white, slightly transparent at the very tips.
  const core = ctx.createLinearGradient(0, 0, w, 0);
  core.addColorStop(0, 'rgba(255,255,255,0.2)');
  core.addColorStop(0.06, '#fff');
  core.addColorStop(0.94, '#fff');
  core.addColorStop(1, 'rgba(255,255,255,0.2)');
  ctx.fillStyle = core;
  const half = 2.5 * k; // core thickness ~5px at the centre
  ctx.beginPath();
  ctx.moveTo(0, mid);
  ctx.quadraticCurveTo(w * 0.25, mid - half, w / 2, mid - half);
  ctx.quadraticCurveTo(w * 0.75, mid - half, w, mid);
  ctx.quadraticCurveTo(w * 0.75, mid + half, w / 2, mid + half);
  ctx.quadraticCurveTo(w * 0.25, mid + half, 0, mid);
  ctx.fill();

  tex.refresh();
}
