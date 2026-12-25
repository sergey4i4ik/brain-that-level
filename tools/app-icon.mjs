/*
 * Builds the app icon from the glowing brain (public/assets/objects/menu/brain.svg), with thicker
 * lines so that it reads at launcher size. Needs Chrome installed. Run: node tools/app-icon.mjs
 *   public/icon.svg                                    browser tab and web manifest
 *   android .../mipmap-<density>/ic_launcher_foreground.png   the brain with its glow
 *   android .../mipmap-<density>/ic_launcher_monochrome.png   white lines, for themed icons
 * The Android background is drawable/ic_launcher_background.xml.
 */
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';

const RES = 'android/app/src/main/res/';
/** Side of the 108 dp icon layers in px. */
const DENSITIES = { mdpi: 108, hdpi: 162, xhdpi: 216, xxhdpi: 324, xxxhdpi: 432 };

const brain = fs.readFileSync('public/assets/objects/menu/brain.svg', 'utf8');
const pathOf = (id) => brain.match(new RegExp(`<path id="${id}" d="([^"]+)"`))[1];
const lines = pathOf('lines');
const shape = pathOf('shape');

// The visible part of the icon is 512 x 512 here.
const PLACE = 'translate(256 258) scale(0.96) rotate(90) scale(0.64) translate(-282.5 -364)';
const LINE = 'fill="#fff" stroke="#fff" stroke-width="8" fill-rule="evenodd"';
const defs = `<defs>
    <filter id="glow" color-interpolation-filters="sRGB" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="53"/></filter>
    <radialGradient id="inside"><stop offset="0" stop-color="#6a6a6c"/><stop offset="1" stop-color="#3a3a3d"/></radialGradient>
    <radialGradient id="back" cx="0.5" cy="0.45" r="0.7"><stop offset="0" stop-color="#3a3a3d"/><stop offset="1" stop-color="#000"/></radialGradient>
  </defs>`;
const picture = `<g transform="${PLACE}">
    <path d="${shape}" fill="#fff" filter="url(#glow)" opacity="0.8"/>
    <path d="${shape}" fill="url(#inside)"/>
    <path d="${lines}" ${LINE}/>
  </g>`;

fs.writeFileSync(
  'public/icon.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <!-- The app icon. Made by tools/app-icon.mjs from the menu's brain.svg. -->
  ${defs}
  <rect width="512" height="512" rx="112" fill="url(#back)"/>
  ${picture}
</svg>
`,
);

// Android layers are 108 dp, of which the middle 72 dp are shown.
const layer = (inner, size) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-128 -128 768 768" width="${size}" height="${size}" style="display:block">${defs}${inner}</svg>`;
const LAYERS = {
  foreground: picture,
  monochrome: `<g transform="${PLACE}"><path d="${lines}" ${LINE}/></g>`,
};
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new' });
try {
  const page = await browser.newPage();
  for (const [density, size] of Object.entries(DENSITIES)) {
    await page.setViewport({ width: size, height: size });
    for (const [name, inner] of Object.entries(LAYERS)) {
      await page.setContent(`<body style="margin:0">${layer(inner, size)}</body>`);
      await page.screenshot({ path: `${RES}mipmap-${density}/ic_launcher_${name}.png`, omitBackground: true });
    }
  }
} finally {
  await browser.close();
}
console.log('icons written');
