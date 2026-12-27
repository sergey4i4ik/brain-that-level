/*
 * Builds the app icon, white lines on plain black, from the menu's brain
 * (public/assets/objects/menu/brain.svg) without its glow. The lines are a little thicker, so
 * that it reads at launcher size. Needs Chrome installed. Run: node tools/app-icon.mjs
 *   public/icon.svg                                    browser tab and web manifest
 *   public/icons/*.png                                 the installed web app (PWA) and iOS
 *   android .../mipmap-<density>/ic_launcher_foreground.png   the brain; themed icons use it too
 * The Android background is black (mipmap-anydpi-v26/ic_launcher.xml).
 */
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';

const RES = 'android/app/src/main/res/';
/** Side of the 108 dp icon layers in px. */
const DENSITIES = { mdpi: 108, hdpi: 162, xhdpi: 216, xxhdpi: 324, xxxhdpi: 432 };

const brain = fs.readFileSync('public/assets/objects/menu/brain.svg', 'utf8');
const pathOf = (id) => brain.match(new RegExp(`<path id="${id}" d="([^"]+)"`))[1];
const lines = pathOf('lines');

// The visible part of the icon is 512 x 512 here; the brain is 400 wide, 56 from each side.
const PLACE = 'translate(256 256) scale(0.85) rotate(90) scale(0.64) translate(-282.5 -364)';
const picture = `<path transform="${PLACE}" d="${lines}" fill="#fff" stroke="#fff" stroke-width="6" fill-rule="evenodd"/>`;

fs.writeFileSync(
  'public/icon.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <!-- The app icon. Made by tools/app-icon.mjs from the menu's brain.svg. -->
  <rect width="512" height="512" rx="112"/>
  ${picture}
</svg>
`,
);

// Android layers are 108 dp, of which the middle 72 dp are shown.
const layer = (size) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-128 -128 768 768" width="${size}" height="${size}" style="display:block">${picture}</svg>`;
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new' });
try {
  const page = await browser.newPage();
  // Web app. The system cuts the maskable one to its own shape: black to the edges, and the brain
  // inside the middle circle of 80 %. iOS rounds the corners by itself and wants no transparency.
  const web = (size, { round = 0, scale = 1 } = {}) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${size}" height="${size}" style="display:block">
      <rect width="512" height="512" rx="${round}"/><g transform="translate(256 256) scale(${scale}) translate(-256 -256)">${picture}</g></svg>`;
  const WEB = [
    ['icon-192', 192, { round: 112 }],
    ['icon-512', 512, { round: 112 }],
    ['icon-maskable-192', 192, { scale: 0.88 }],
    ['icon-maskable-512', 512, { scale: 0.88 }],
    ['apple-touch-icon', 180],
  ];
  fs.mkdirSync('public/icons', { recursive: true });
  for (const [name, size, look] of WEB) {
    await page.setViewport({ width: size, height: size });
    await page.setContent(`<body style="margin:0">${web(size, look)}</body>`);
    await page.screenshot({ path: `public/icons/${name}.png`, omitBackground: true });
  }
  for (const [density, size] of Object.entries(DENSITIES)) {
    await page.setViewport({ width: size, height: size });
    await page.setContent(`<body style="margin:0">${layer(size)}</body>`);
    await page.screenshot({ path: `${RES}mipmap-${density}/ic_launcher_foreground.png`, omitBackground: true });
  }
} finally {
  await browser.close();
}
console.log('icons written');
