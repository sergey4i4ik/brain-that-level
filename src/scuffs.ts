import Phaser from 'phaser';

/*
 * Scratches on the letters Rubik Distressed does not have (they come from smooth fonts, see
 * fonts.ts), so that every language looks worn like the main font.
 */

/** Dense characters: weaker scratches, or they are hard to read. */
const DENSE = /[\u3000-\u30ff\u3400-\u9fff\uac00-\ud7af\uff00-\uffef]/;
/** Arabic, Hindi, Thai and the Vietnamese letters with two marks. */
const OPEN = /[\u0600-\u06ff\u0900-\u097f\u0e00-\u0e7f\u01a0\u01a1\u01af\u01b0\u1ea0-\u1ef9]/;

const TILE = 512;
/** Letter size the scratches are drawn for; they grow with the letters. */
const BASE_SIZE = 56;
/** area: px² per scratch; length and width: the largest, in px. */
const LOOKS = {
  open: { area: 95, length: 15, width: 2 },
  dense: { area: 135, length: 11, width: 1.6 },
};
const tiles = new Map<keyof typeof LOOKS, HTMLCanvasElement>();

/** A seamless square of random splinters. */
function tile(look: keyof typeof LOOKS): HTMLCanvasElement {
  let canvas = tiles.get(look);
  if (canvas) return canvas;
  canvas = document.createElement('canvas');
  canvas.width = canvas.height = TILE;
  const c = canvas.getContext('2d')!;
  const { area, length, width } = LOOKS[look];
  const rnd = new Phaser.Math.RandomDataGenerator(['scuffs']);
  for (let i = 0; i < (TILE * TILE) / area; i++) {
    const [x, y, angle] = [rnd.frac() * TILE, rnd.frac() * TILE, rnd.frac() * Math.PI];
    const l = 2 + rnd.frac() * rnd.frac() * (length - 2);
    const w = 0.5 + rnd.frac() * (width - 0.5);
    const [up, down, end] = [w * rnd.realInRange(0.5, 1.5), w * rnd.realInRange(0.5, 1.5), rnd.realInRange(-1.5, 1.5)];
    // Again on the other side where it crosses an edge.
    for (const dx of [-TILE, 0, TILE]) {
      for (const dy of [-TILE, 0, TILE]) {
        if (Math.abs(x + dx - TILE / 2) > TILE / 2 + length || Math.abs(y + dy - TILE / 2) > TILE / 2 + length) continue;
        c.setTransform(1, 0, 0, 1, x + dx, y + dy);
        c.rotate(angle);
        c.beginPath();
        c.moveTo(-l / 2, 0);
        c.lineTo(-l * 0.1, -up);
        c.lineTo(l / 2, end);
        c.lineTo(l * 0.1, down);
        c.fill();
      }
    }
  }
  tiles.set(look, canvas);
  return canvas;
}

/** Scratches the text's foreign letters, now and whenever it is drawn again. size: its font size. */
export function scuff(text: Phaser.GameObjects.Text, size: number) {
  const c = text.context;
  // Phaser draws spaced words letter by letter, joined scripts in one go: both come through here.
  c.fillText = (s: string, x: number, y: number) => {
    CanvasRenderingContext2D.prototype.fillText.call(c, s, x, y);
    const look = DENSE.test(s) ? 'dense' : OPEN.test(s) ? 'open' : null;
    if (!look) return;
    const pattern = c.createPattern(tile(look), 'repeat')!;
    // Another piece of the tile for every letter.
    const shift = s.charCodeAt(s.length >> 1) * 37;
    pattern.setTransform(new DOMMatrix().scale(size / BASE_SIZE).translate(shift % TILE, (shift * 3) % TILE));
    c.save();
    c.globalCompositeOperation = 'destination-out';
    c.fillStyle = pattern;
    // Slanted letters lean out of their width a little.
    c.fillRect(x - size * 0.1, y - size * 1.4, c.measureText(s).width + size * 0.2, size * 2);
    c.restore();
  };
  // Phaser reuses the canvas for other texts.
  text.once(Phaser.GameObjects.Events.DESTROY, () => Reflect.deleteProperty(c, 'fillText'));
  text.updateText();
}

/** Whether a text of this language can need scratches. */
export const needsScuffs = (lang: string) => ['ar', 'hi', 'vi', 'th', 'zh', 'zh-Hant', 'ja', 'ko'].includes(lang);
