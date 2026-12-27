import type { Replay } from '../replay';

// Dev only: with ?record in the address, a level played to the end is saved by the dev server as
// src/replays/<level>.json (vite.config.ts). A level that has its file is left alone: to record it
// again, delete the file. The mark at the top of the screen tells which it is.

// Test scripts play levels too: theirs are not the owner's.
const ON = new URLSearchParams(location.search).has('record') && !navigator.webdriver;
const MARKS = {
  recording: ['● REC', '#ff3b30'],
  done: ['✓ already recorded', '#8c8c90'],
  saved: ['✓ saved', '#34c759'],
  spoiled: ['dragged: not saved', '#ff9f0a'],
  failed: ['✗ NOT SAVED', '#ff9f0a'],
} as const;

let mark: HTMLElement | undefined;
/** The level being played has its recording already. */
let done = false;
let asked = 0;
/** How the level before went: the next one opens too soon to read it. */
let before = '';

function show(state: keyof typeof MARKS | undefined) {
  if (!mark) {
    mark = document.body.appendChild(document.createElement('div'));
    mark.style.cssText = 'position:fixed;top:4px;left:50%;transform:translateX(-50%);font:bold 13px sans-serif;pointer-events:none;z-index:10';
  }
  const [text, color] = state ? MARKS[state] : ['', ''];
  mark.textContent = state && before ? `${text}   (${before})` : text;
  mark.style.color = color;
}

const url = (level: string) => `/__replay/${level}`;

export async function recordingStarts(level: string) {
  if (!ON) return;
  const ask = ++asked;
  done = false;
  show('recording');
  const exists = await fetch(url(level)).then((r) => r.status === 200, () => false);
  if (ask !== asked) return;
  done = exists;
  if (done) show('done');
}

export function recordingStops() {
  if (!ON) return;
  asked++;
  show(undefined);
}

export async function saveRecording(level: string, replay: Replay, spoiled: boolean) {
  if (!ON || done) return;
  const result = (state: keyof typeof MARKS) => {
    before = '';
    show(state);
    before = `${level}: ${MARKS[state][0]}`;
  };
  if (spoiled) return result('spoiled');
  const status = await fetch(url(level), { method: 'POST', body: JSON.stringify(replay) }).then((r) => r.status, () => 0);
  // 409: it has been recorded meanwhile, on another device say.
  result(status === 201 ? 'saved' : status === 409 ? 'done' : 'failed');
}
