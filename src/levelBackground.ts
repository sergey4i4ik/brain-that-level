import Phaser from 'phaser';

/**
 * The grey level background, generated in code (replaced the original 1.4 MB bg.png).
 * Measured from the original: a flat cool grey that darkens towards the bottom, a soft dark
 * patch along the left edge, and 1px monochrome grain that gets weaker where it is darker.
 */
export const LEVEL_BG_W = 1800;
export const LEVEL_BG_H = 1060;

// Brightness (green channel) down the image, sampled on the right half of the original bg.png.
const ROWS: [number, number][] = [
  [0, 181.4], [450, 181.4], [470, 180.4], [510, 178.4], [570, 176.9], [610, 174.9], [670, 170.3],
  [710, 166.2], [770, 158.9], [810, 153.1], [870, 144.4], [910, 138.7], [970, 130.7], [1010, 125.9],
  [1050, 121.7], [1060, 121.4],
];
// Red and blue relative to green: the grey is slightly blue.
const R_OFFSET = 1;
const B_OFFSET = 5;

// Left darkening: an elliptical patch centred just off the left edge (fitted, rms 1.4 / 255).
const PATCH = { x: -139.5, y: 616.4, rx: 781.25, ry: 1616.4, strength: 0.343, power: 1.905 };

// Grain: standard deviation grows with brightness, ~6 at 181 and ~2 at 122. Boosted 1.2x:
// the original grain is slightly clumpy, so it survives downscaling better than pure 1px noise.
const GRAIN = 0.068 * 1.2;
const GRAIN_FROM = 91;

export function createLevelBackground(scene: Phaser.Scene, key: string) {
  if (scene.textures.exists(key)) return;
  const w = LEVEL_BG_W;
  const h = LEVEL_BG_H;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return;
  const ctx = tex.getContext();
  const img = ctx.createImageData(w, h);
  const px = img.data;

  const rows = new Float32Array(h);
  for (let y = 0, k = 0; y < h; y++) {
    while (k < ROWS.length - 2 && y > ROWS[k + 1][0]) k++;
    const [y0, v0] = ROWS[k];
    const [y1, v1] = ROWS[k + 1];
    rows[y] = v0 + ((v1 - v0) * Math.min(1, (y - y0) / (y1 - y0)));
  }

  // Unit-deviation Gaussian samples, picked by a fast PRNG: ~2M Math.random calls are slow on phones.
  const gauss = new Float32Array(4096);
  for (let i = 0; i < gauss.length; i++) {
    gauss[i] = Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  }
  let seed = (Math.random() * 0xffffffff) | 1;

  for (let y = 0; y < h; y++) {
    const dy = (y - PATCH.y) / PATCH.ry;
    const dy2 = dy * dy;
    for (let x = 0; x < w; x++) {
      const dx = (x - PATCH.x) / PATCH.rx;
      const r2 = dx * dx + dy2;
      const shade = r2 < 1 ? 1 - PATCH.strength * (1 - Math.sqrt(r2)) ** PATCH.power : 1;
      const v = rows[y] * shade;
      seed ^= seed << 13;
      seed ^= seed >>> 17;
      seed ^= seed << 5;
      const g = v + gauss[seed & 4095] * Math.max(0, GRAIN * (v - GRAIN_FROM));
      const i = (y * w + x) * 4;
      px[i] = g + R_OFFSET * shade;
      px[i + 1] = g;
      px[i + 2] = g + B_OFFSET * shade;
      px[i + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  tex.refresh();
}
