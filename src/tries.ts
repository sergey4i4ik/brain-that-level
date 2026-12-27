import type { Boy } from './objects/Boy';
import type { Press } from './replay';
import { prefs } from './storage';
import { wu } from './world';

// When the skip icon turns up: only for someone who has really tried (the owner's rule). A level
// needs both enough tries (deaths and restarts) and enough way made, walking and jumping; standing,
// pushing at a wall or being carried does not count. It adds up over the tries, and starts
// from zero once he leaves the level. On a level already passed the icon is there at once.

/** From where the boy stops at the start of level 1 to its door (units). */
const CROSSING = 13;
const NEED = { tries: 3, way: 6 * CROSSING };
/** The special button and a joystick's panel are work too, though he stands still: each press counts as this much way. */
const PRESS_WAY = 1;
/** Moving counts while a button is held and this many steps after (a jump goes on when the button is let go). */
const TAIL_STEPS = 60;
/** More than this in one step (units) is a teleport, not a walk. */
const MAX_STEP = 0.4;
/** Less than this in a step (units) is not going sideways. */
const SIDEWAYS = 0.005;
/**
 * Dev: with ?tries in the address the rule holds as for the players, and the count is shown. Passed
 * then means since the page was opened, whatever has been opened before.
 */
const TESTING = import.meta.env.DEV && new URLSearchParams(location.search).has('tries');

const passedHere = new Set<number>();

/** The boy has reached the finish of this level. */
export const markPassed = (level: number) => void passedHere.add(level);

const passed = (level: number) => passedHere.has(level) || (!TESTING && level < prefs.reachedLevel);

/** The level being played and what has been done on it. Another level, the menu or closing the game: from zero. */
let now = { level: '', tries: 0, way: 0 };

export function leaveLevel() {
  now = { level: '', tries: 0, way: 0 };
}

/** He died or started the level over. */
export const countTry = () => void now.tries++;

/** The skip icon may be shown on this level. */
export function maySkip(level: number) {
  // Dev: always there, for recording and testing.
  if (import.meta.env.DEV && !TESTING) return true;
  return passed(level) || (now.tries >= NEED.tries && now.way >= NEED.way);
}

let counter: HTMLElement | undefined;

/** Dev: "tries 2/3   way 41/78" at the top of the screen. */
function showCount() {
  if (!counter) {
    counter = document.body.appendChild(document.createElement('div'));
    counter.style.cssText = 'position:fixed;top:4px;left:50%;transform:translateX(-50%);font:bold 13px sans-serif;color:#ff9f0a;pointer-events:none;z-index:10';
  }
  counter.textContent = `tries ${Math.min(now.tries, NEED.tries)}/${NEED.tries}   way ${Math.min(Math.floor(now.way), NEED.way)}/${NEED.way}`;
}

/** The way made in one attempt at a level. */
export class Way {
  private held = { move: false, jump: false };
  private idle = Infinity;
  private at = new Map<Boy, { x: number; y: number }>();

  constructor(level: string) {
    if (level !== now.level) now = { level, tries: 0, way: 0 };
  }

  /** Every step. */
  step(presses: Press[], boys: Boy[]) {
    const { held } = this;
    for (const p of presses) {
      if (p === 'L' || p === 'R' || p === '0') held.move = p !== '0';
      else if (p === 'J' || p === 'j') held.jump = p === 'J';
      else if (!/stop|up/.test(p)) now.way += PRESS_WAY;
    }
    this.idle = presses.length || held.move || held.jump ? 0 : this.idle + 1;

    // Boys moving together make one way, not several.
    let most = 0;
    for (const boy of boys) {
      const { x, y } = boy.body.position;
      const from = this.at.get(boy);
      this.at.set(boy, { x, y });
      if (!from) continue;
      const dx = Math.abs(x - from.x) / wu(1);
      const dy = Math.abs(y - from.y) / wu(1);
      // Hopping along is as long as walking; up and down counts when he jumps on the spot.
      if (Math.max(dx, dy) <= MAX_STEP) most = Math.max(most, dx > SIDEWAYS ? dx : dy);
    }
    if (this.idle < TAIL_STEPS) now.way += most;

    if (TESTING) showCount();
  }
}
