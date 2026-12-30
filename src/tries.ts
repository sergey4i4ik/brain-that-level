import type { Boy } from './objects/Boy';
import type { Press } from './replay';
import { prefs } from './storage';
import { wu } from './world';

// When the skip icon turns up: only for someone who has really tried (the owner's rule). A level
// needs enough way made, walking and jumping; standing, pushing at a wall or being carried does not
// count. Deaths don't matter: some levels are long and tiring without killing him. It adds up over
// the tries, and starts from zero once he leaves the level. On a level already passed the icon is
// there at once.

/** From where the boy stops at the start of level 1 to its door (units). */
const CROSSING = 13;
const NEED_WAY = 6 * CROSSING;
/** The special button and a joystick's panel are work too, though he stands still: each press counts as this much way. */
const PRESS_WAY = 1;
/** Moving counts while a button is held and this many steps after (a jump goes on when the button is let go). */
const TAIL_STEPS = 60;
/** More than this in one step (units) is a teleport, not a walk. */
const MAX_STEP = 0.4;
/** Less than this in a step (units) is not going sideways. */
const SIDEWAYS = 0.005;

/** The hint with the special button's key (ActionHint): how long it has been on, and when it goes (ms). */
export interface HintTime {
  shown: number;
  end: number;
}

function visit(level: string) {
  return { level, way: 0, hint: { shown: 0, end: Infinity } as HintTime };
}

/** The level being played and what has been done on it. Another level, the menu or closing the game: from zero. */
let now = visit('');

export function leaveLevel() {
  now = visit('');
}

/** The hint on the level being played: once a visit, however often he dies. */
export const hintTime = () => now.hint;

/** The skip icon may be shown on this level. */
export function maySkip(level: number) {
  return level < prefs.reachedLevel || now.way >= NEED_WAY;
}

/** The way made in one attempt at a level. */
export class Way {
  private held = { move: false, jump: false };
  private idle = Infinity;
  private at = new Map<Boy, { x: number; y: number }>();

  constructor(level: string) {
    if (level !== now.level) now = visit(level);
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
      const { x, y } = boy.unseenAt ?? boy.body.position;
      const from = this.at.get(boy);
      this.at.set(boy, { x, y });
      if (!from) continue;
      const dx = Math.abs(x - from.x) / wu(1);
      const dy = Math.abs(y - from.y) / wu(1);
      // Hopping along is as long as walking; up and down counts when he jumps on the spot.
      if (Math.max(dx, dy) <= MAX_STEP) most = Math.max(most, dx > SIDEWAYS ? dx : dy);
    }
    if (this.idle < TAIL_STEPS) now.way += most;
  }
}
