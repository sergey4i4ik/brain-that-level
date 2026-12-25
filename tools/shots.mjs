// Screenshots of levels from the running dev server (physics outlines on), for checking a port.
// Usage: node tools/shots.mjs <outDir> 42 [magnet ...]   -> <outDir>/lv42.png ... (numbers or names)
// Needs the dev server on :5173 and Chrome installed.
import puppeteer from 'puppeteer-core';
const [out, ...levels] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new' });
const p = await b.newPage();
p.on('pageerror', (e) => console.log('ERR', e.message));
p.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text()));
await p.setViewport({ width: 1000, height: 462, deviceScaleFactor: 1.5 });
for (const n of levels) {
  await p.goto(`http://localhost:5173/?level=${n}&physics=1`);
  await new Promise((r) => setTimeout(r, 2200));
  await p.screenshot({ path: `${out}/lv${n}.png` });
}
await b.close();
