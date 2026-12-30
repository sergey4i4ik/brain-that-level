/*
 * Takes the screenshots for the game's pages (promo/screenshots/) anew, after a change in how things
 * look: plays each level's recording (src/replays) step by step, without waiting, and takes the
 * picture at the step given in SHOTS. The same recording gives the same moment every time.
 * Needs the dev server on :5173 and Chrome installed.
 *   node promo/screenshots.mjs [<name>...]                     all of them, or some (1-rope ...)
 *   node promo/screenshots.mjs look <level> <out.jpg> [from] [to]   24 moments of a recording on one
 *       sheet with their steps printed (left to right, row by row): to choose a step for SHOTS
 * After a level has been changed or recorded again, its step has to be chosen again.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import ffmpeg from 'ffmpeg-static';
import puppeteer from 'puppeteer-core';

const OUT = 'promo/screenshots/';
const SIZE = [1920, 920];
const SHOTS = {
  '1-rope': ['rope', 969],
  // The lit bomb carried to the cracked block.
  '2-bomb': ['bomb', 409],
  // The box pushed against the wind.
  '3-wind': ['wind', 719],
  // Falling upwards.
  '4-gravity': ['gravity-flip', 497],
  // The light has just reached the eye; it goes out half a second later.
  '5-mirrors': ['mirrors', 1240],
  // Off the third triangle, on its way to the button.
  '6-ball': ['bouncing-ball', 2129],
  // Thrown up by the spring, beside the teleport.
  '7-teleport': ['teleport-rooms', 3236],
};

const recording = (level) => JSON.parse(fs.readFileSync(`src/replays/${level}.json`, 'utf8'));

/** The pictures of a level's recording at these steps (in order), as image data of this type. */
async function capture(browser, level, steps, type) {
  // A context of its own: pages of one window stop each other.
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  await page.setViewport({ width: SIZE[0], height: SIZE[1] });
  await page.goto(`http://localhost:5173/?level=${level}`);
  await page.waitForFunction(() => window.__game?.scene.getScene('Level')?.boy && window.__game.scene.isActive('Controls'), { timeout: 20000 });
  const pictures = await page.evaluate(
    (replay, steps, type) => {
      const game = window.__game;
      const FRAME = 1000 / 60;
      game.loop.stop();
      let time = Math.max(performance.now(), game.loop.time) + 1e6;
      const level = () => game.scene.getScene('Level');
      const frame = (draw) => {
        // Tweens go by the same clock (as in tools/play/play.mjs).
        const { tweens } = level();
        if (tweens) tweens.getDelta = () => FRAME * (tweens.timeScale ?? 1);
        time += FRAME;
        Object.assign(game.loop, { time, now: time, delta: FRAME });
        if (draw) game.step(time, FRAME);
        else game.headlessStep(time, FRAME);
      };
      level().scene.start('Level', { level: level().level, replay });
      for (let i = 0; i < 600 && !(level().run.demo && level().boys.length); i++) frame();
      const { run } = level();
      return steps.map((step) => {
        for (let i = 0; i < 9000 && run.recording.steps < step - 1 && level().run === run && !level().finished; i++) frame();
        // As on a computer: no buttons on the screen.
        for (const b of ['left', 'right', 'jump', 'special']) game.scene.getScene('Controls').setButtonVisible(b, false);
        frame(true);
        if (run.recording.steps !== step) throw new Error(`stopped at step ${run.recording.steps} instead of ${step}`);
        return game.canvas.toDataURL(type, 0.8).split(',')[1];
      });
    },
    recording(level),
    steps,
    type,
  );
  await context.close();
  return pictures.map((p) => Buffer.from(p, 'base64'));
}

const convert = (input, ...args) => execFileSync(ffmpeg, ['-y', '-loglevel', 'error', ...args], { input });

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  args: ['--mute-audio'],
});
try {
  const [mode, ...rest] = process.argv.slice(2);
  if (mode === 'look') {
    const [level, out, from = 30, to = recording(level).steps - 1] = rest;
    const steps = Array.from({ length: 24 }, (_, i) => Math.round(+from + ((to - from) * i) / 23));
    const pictures = await capture(browser, level, steps, 'image/jpeg');
    convert(Buffer.concat(pictures), '-f', 'image2pipe', '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=480:-1,tile=4x6', '-frames:v', '1', out);
    console.log(steps.join(' '));
  } else {
    const names = mode ? [mode, ...rest] : Object.keys(SHOTS);
    const take = async (name) => {
      const [level, step] = SHOTS[name];
      const [picture] = await capture(browser, level, [step], 'image/png');
      convert(picture, '-f', 'image2pipe', '-c:v', 'png', '-i', '-', '-vf', `scale=${SIZE.join(':')}:flags=lanczos,format=rgb24`, `${OUT}${name}.png`);
      console.log(name);
    };
    await Promise.all(names.map(take));
  }
} finally {
  await browser.close();
}
