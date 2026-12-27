import { newSeed } from './random';

// A run of a level: what was pressed and at which step. Recorded in the dev build (?record in the
// address) when the owner plays a level to the end, and played back by the skip icon.

/**
 * What can be pressed. L R 0: left, right, neither; J j: jump down, up; S: the special button.
 * A joystick's panel: its number in the level and a PanelKey, as in "0:left".
 */
export type PanelKey = 'left' | 'right' | 'stop' | 'middle' | 'down' | 'up';
export type Press = 'L' | 'R' | '0' | 'J' | 'j' | 'S' | `${number}:${PanelKey}`;

export interface Replay {
  /** Where the level's chance starts from (random.ts). */
  seed: number;
  /** Steps until he reached the finish. */
  steps: number;
  presses: [step: number, press: Press][];
}

/** One attempt at a level, from its start: live, or played from a recording. */
export class Run {
  readonly seed: number;
  readonly demo?: Replay;
  /** Something no recording can repeat has happened (dev: the boy was dragged). */
  spoiled = false;
  private step = 0;
  private next = 0;
  private waiting: Press[] = [];
  private presses: Replay['presses'] = [];

  constructor(demo?: Replay) {
    this.demo = demo;
    this.seed = demo?.seed ?? newSeed();
  }

  /** The player's press: it takes effect at the start of the next step. */
  press(p: Press) {
    if (!this.demo) this.waiting.push(p);
  }

  /** The presses of the step about to be made. */
  take(): Press[] {
    const step = this.step++;
    if (this.demo) {
      const { presses } = this.demo;
      const from = this.next;
      while (this.next < presses.length && presses[this.next][0] <= step) this.next++;
      return presses.slice(from, this.next).map(([, p]) => p);
    }
    const now = this.waiting;
    this.waiting = [];
    for (const p of now) this.presses.push([step, p]);
    return now;
  }

  get recording(): Replay {
    return { seed: this.seed, steps: this.step, presses: this.presses };
  }
}

const FILES = import.meta.glob<Replay>('./replays/*.json', { import: 'default' });

/** The recording of a level, if there is one. */
export async function loadReplay(level: string): Promise<Replay | undefined> {
  if (import.meta.env.DEV) {
    // Straight from the dev server: it knows the files added and deleted since it started.
    const r = await fetch(`/__replay/${level}`);
    return r.status === 200 ? r.json() : undefined;
  }
  return FILES[`./replays/${level}.json`]?.();
}
