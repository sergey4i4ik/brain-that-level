/*
 * Builds the pictures for the game's pages (itch.io and other sites) into promo/: the social media
 * image, the wide cover, the logo and the favicon (the app icon). The scene is promo/lamp-scene.png, the lamp of the menu
 * without its boards; with --scene it is taken anew from the running dev server (:5173).
 * Another size for another site: add a line to PICTURES. Needs Chrome installed.
 * Run: node promo/pictures.mjs [--scene]
 */
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';

const OUT = 'promo/';
const SCENE = `${OUT}lamp-scene.png`;
/** The scene's picture, the lamp's axis in it, and how far the light goes to each side. */
const VIEW = { w: 2254, h: 1080, axis: 1692, half: 560 };

const uri = (file, mime) => `data:${mime};base64,${fs.readFileSync(file).toString('base64')}`;

/** The lamp as high as the picture, its axis at x. */
function lamp(x, h) {
  const k = h / VIEW.h;
  return `<div style="position:absolute;left:${x - VIEW.half * k}px;top:0;width:${2 * VIEW.half * k}px;height:${h}px;
    background:url(${uri(SCENE, 'image/png')}) ${-(VIEW.axis - VIEW.half) * k}px 0/${VIEW.w * k}px ${h}px no-repeat"></div>`;
}

const title = (x, y, size) =>
  `<div style="position:absolute;left:${x}px;top:${y}px;font-size:${size}px;line-height:1.08;letter-spacing:.03em">Brain<br>That<br>Level</div>`;

/** Black around the letters, so that they read on white as well. */
const logo = () =>
  `<svg width="1600" height="300" style="display:block"><text x="800" y="202" text-anchor="middle" font-size="168" letter-spacing="5"
    fill="#fff" stroke="#000" stroke-width="22" stroke-linejoin="round" paint-order="stroke">Brain That Level</text></svg>`;

const PICTURES = [
  { name: 'social', w: 1200, h: 630, html: () => lamp(860, 630) + title(80, 135, 112) },
  // No title: itch.io lays the logo or the title over it.
  { name: 'wide-cover', w: 2100, h: 900, html: () => lamp(1450, 900) },
  { name: 'logo', w: 1600, h: 300, html: logo, clear: true },
];

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  args: ['--mute-audio'],
});
try {
  if (process.argv.includes('--scene')) {
    const page = await browser.newPage();
    await page.setViewport({ width: VIEW.w, height: VIEW.h });
    await page.goto('http://localhost:5173/');
    await page.waitForFunction(() => window.__game?.scene.isActive('Menu'), { timeout: 60000 });
    await new Promise((r) => setTimeout(r, 4000));
    await page.evaluate(() => {
      const menu = window.__game.scene.getScene('Menu');
      const x = menu.lamp.x;
      // The boards on the left and the help icon in the corner.
      for (const o of menu.children.list) if (o.x < x - 520 || (o.y < 330 && o.x > x + 300)) o.setVisible(false);
      // The boy stands still, looks straight ahead and does not blink while the picture is taken.
      const { boy } = menu.lamp;
      boy.actTime = -60;
      boy.nextBlink = boy.time + 60;
    });
    await new Promise((r) => setTimeout(r, 300));
    await page.screenshot({ path: SCENE });
    await page.close();
  }
  const font = uri('public/assets/fonts/RubikDistressed.ttf', 'font/ttf');
  for (const { name, w, h, html, clear } of PICTURES) {
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: h });
    await page.setContent(`<style>@font-face{font-family:Title;src:url(${font})}
      body{margin:0;overflow:hidden;font-family:Title;font-style:italic;color:#fff;background:${clear ? 'transparent' : '#000'}}</style>${html()}`);
    await page.evaluate(() => document.fonts.load('italic 40px Title'));
    await page.screenshot({ path: `${OUT}${name}-${w}x${h}.png`, omitBackground: !!clear });
    await page.close();
  }
} finally {
  await browser.close();
}
fs.copyFileSync('public/icons/icon-512.png', `${OUT}favicon-512.png`);
console.log('promo pictures written');
