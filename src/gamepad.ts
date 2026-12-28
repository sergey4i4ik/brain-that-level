import Phaser from 'phaser';

/*
 * A gamepad, on a computer or a phone. Everything in the game already has a key (HelpScene), so the
 * gamepad only presses those keys: menus, levels and the joystick's panel need to know nothing of it.
 * The pause menu alone, where every icon has a key of its own, listens to PAD_EVENT and lets him
 * choose an icon.
 *
 * Buttons go by place, as in the browsers' "standard" layout: down is A on an Xbox pad and a cross on
 * a PlayStation one.
 */

const BUTTON = { down: 0, right: 1, left: 2, up: 3, select: 8, start: 9, dUp: 12, dDown: 13, dLeft: 14, dRight: 15 };
const AXIS = { x: 0, y: 1, rightX: 2 };
/** A stick counts as pushed from ON, and as let go below OFF. */
const STICK = { on: 0.45, off: 0.3 };
/** A direction kept pressed repeats, like a key (ms). */
const REPEAT = { first: 400, next: 130 };

type Dir = 'left' | 'right' | 'up' | 'down';
export type PadPress = 'left' | 'right' | 'press' | 'back' | 'start' | 'select';
/** Emitted on game.events while the pause menu is open. */
export const PAD_EVENT = 'pad';

/** KeyboardEvent.code and the old keyCode, which Phaser goes by. */
const KEYS = {
  ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Enter: 13, Backspace: 8, Space: 32,
  KeyE: 69, KeyH: 72, KeyN: 78, KeyP: 80, Digit4: 52, Digit5: 53, Digit6: 54,
};
type Key = keyof typeof KEYS;
const ARROW: Record<Dir, Key> = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown' };

type Place = 'game' | 'pause' | 'menu';
const BUTTON_KEYS: Record<'game' | 'menu', Record<number, Key>> = {
  game: { [BUTTON.down]: 'Space', [BUTTON.left]: 'KeyE', [BUTTON.right]: 'KeyE', [BUTTON.up]: 'Digit5', [BUTTON.select]: 'KeyN', [BUTTON.start]: 'KeyP' },
  menu: { [BUTTON.down]: 'Enter', [BUTTON.start]: 'Enter', [BUTTON.right]: 'Backspace', [BUTTON.select]: 'KeyH' },
};
const PAUSE_BUTTONS: Record<number, PadPress> = {
  [BUTTON.down]: 'press', [BUTTON.right]: 'back', [BUTTON.start]: 'start', [BUTTON.select]: 'select',
};

let last = false;
/** The player's last press was on a gamepad. */
export const byGamepad = () => last;
window.addEventListener('pointerdown', () => (last = false), true);
window.addEventListener('keydown', (e) => e.isTrusted && (last = false), true);

function sendKey(type: 'keydown' | 'keyup', code: Key, repeat = false) {
  const e = new KeyboardEvent(type, { code, key: code, repeat, bubbles: true, cancelable: true });
  // Not every browser takes it from the constructor.
  Object.defineProperty(e, 'keyCode', { value: KEYS[code] });
  window.dispatchEvent(e);
}

/** What is pressed on all the gamepads together. */
function read() {
  const buttons = new Set<number>();
  const axes = [0, 0, 0];
  let pads: (Gamepad | null)[] = [];
  try {
    pads = [...(navigator.getGamepads?.() ?? [])];
  } catch {
    // The page around the game does not allow it.
  }
  for (const pad of pads) {
    if (!pad?.connected) continue;
    pad.buttons.forEach((b, i) => b.pressed && buttons.add(i));
    for (const i of Object.values(AXIS)) if (Math.abs(pad.axes[i] ?? 0) > Math.abs(axes[i])) axes[i] = pad.axes[i];
  }
  return { buttons, axes };
}

export function setupGamepad(game: Phaser.Game) {
  let place: Place | undefined;
  let before = new Set<number>();
  /** The keys now held for the gamepad: by button number, or by what the stick does. */
  const held = new Map<number | 'dir' | 'joystick', Key>();
  let dir: Dir | undefined;
  let side: -1 | 0 | 1 = 0;
  let repeatAt = 0;
  /** A direction still held from another screen does nothing in a menu until it is let go. */
  let stale = false;

  const hold = (by: number | 'dir' | 'joystick', key: Key) => {
    held.set(by, key);
    sendKey('keydown', key);
  };
  const letGo = (by: number | 'dir' | 'joystick') => {
    const key = held.get(by);
    held.delete(by);
    if (key && ![...held.values()].includes(key)) sendKey('keyup', key);
  };

  const pushed = (value: number, was: boolean) => Math.abs(value) > (was ? STICK.off : STICK.on);
  const readDir = ({ buttons, axes }: ReturnType<typeof read>, now: Place): Dir | undefined => {
    if (buttons.has(BUTTON.dLeft)) return 'left';
    if (buttons.has(BUTTON.dRight)) return 'right';
    const [x, y] = [axes[AXIS.x], axes[AXIS.y]];
    const sideways: Dir = x < 0 ? 'left' : 'right';
    // In a level only left and right count, however the stick is tilted.
    if (now === 'game') return pushed(x, dir === sideways) ? sideways : undefined;
    if (buttons.has(BUTTON.dUp)) return 'up';
    if (buttons.has(BUTTON.dDown)) return 'down';
    const upright: Dir = y < 0 ? 'up' : 'down';
    if (Math.abs(x) >= Math.abs(y)) return pushed(x, dir === sideways) ? sideways : undefined;
    return pushed(y, dir === upright) ? upright : undefined;
  };

  game.events.on(Phaser.Core.Events.PRE_STEP, (time: number) => {
    const state = read();
    const now: Place = game.scene.isActive('Pause') ? 'pause' : game.scene.isActive('Controls') ? 'game' : 'menu';
    if (now !== place) {
      for (const by of [...held.keys()]) letGo(by);
      place = now;
      dir = undefined;
      side = 0;
      stale = now !== 'game';
    }

    const pressed = [...state.buttons].filter((b) => !before.has(b));
    for (const b of before) if (!state.buttons.has(b)) letGo(b);
    before = state.buttons;

    const to = readDir(state, now);
    if (!to) stale = false;
    if (pressed.length || (to && to !== dir)) last = true;

    if (!stale && to !== dir) {
      letGo('dir');
      dir = to;
      if (to) {
        repeatAt = time + REPEAT.first;
        if (now !== 'pause') hold('dir', ARROW[to]);
        else if (to === 'left' || to === 'right') game.events.emit(PAD_EVENT, to);
      }
    } else if (dir && time >= repeatAt) {
      repeatAt = time + REPEAT.next;
      // In a level as well: one that has just started over must hear that he is still walking.
      if (now !== 'pause') sendKey('keydown', ARROW[dir], true);
      else if (dir === 'left' || dir === 'right') game.events.emit(PAD_EVENT, dir);
    }

    if (now === 'game') {
      const x = state.axes[AXIS.rightX];
      const s = pushed(x, side === Math.sign(x)) ? (Math.sign(x) as -1 | 1) : 0;
      if (s !== side) {
        letGo('joystick');
        side = s;
        if (s) hold('joystick', s < 0 ? 'Digit4' : 'Digit6');
      }
    }

    // One of these may open another screen: what comes after it would go to the wrong one.
    const b = pressed.find((i) => (now === 'pause' ? PAUSE_BUTTONS : BUTTON_KEYS[now])[i] !== undefined);
    if (now === 'pause') {
      if (b !== undefined) game.events.emit(PAD_EVENT, PAUSE_BUTTONS[b]);
    } else {
      for (const i of now === 'game' ? pressed : b === undefined ? [] : [b]) {
        const key = BUTTON_KEYS[now][i];
        if (key) hold(i, key);
      }
    }
  });
}
