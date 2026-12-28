// Persistent settings, same keys (after a prefix) and defaults as PlayerPrefs in the Unity version.
// Backed by localStorage (kept by the Capacitor WebView); swap `store` for
// @capacitor/preferences later if needed.

/** Before every key: on itch.io other games may share the same localStorage. */
const PREFIX = 'btl.';

/** What could not be written: kept while the page is open. */
const unsaved = new Map<string, string>();

/**
 * localStorage that never throws. A browser may refuse it altogether (site data blocked, above all
 * in a frame on another site, as on itch.io): the game then plays on and forgets when closed.
 */
export const store = {
  get(key: string): string | null {
    const kept = unsaved.get(key);
    if (kept !== undefined) return kept;
    try {
      return localStorage.getItem(PREFIX + key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string) {
    try {
      localStorage.setItem(PREFIX + key, value);
      unsaved.delete(key);
    } catch {
      unsaved.set(key, value);
    }
  },
};

const getInt = (key: string, def: number): number => {
  const v = store.get(key);
  const n = v === null ? NaN : parseInt(v, 10);
  return Number.isNaN(n) ? def : n;
};
const setInt = (key: string, value: number) => store.set(key, String(value));

export const prefs = {
  get music() { return getInt('PlayMusic', 1) === 1; },
  set music(on: boolean) { setInt('PlayMusic', on ? 1 : 0); },

  get sounds() { return getInt('PlaySounds', 1) === 1; },
  set sounds(on: boolean) { setInt('PlaySounds', on ? 1 : 0); },

  /** 1 to 100; kept while the music or the sounds are off. 100 is as loud as the game was made; the music starts lower, testers found it loud. */
  get musicVolume() { return getInt('MusicVolume', 70); },
  set musicVolume(v: number) { setInt('MusicVolume', v); },

  get soundsVolume() { return getInt('SoundsVolume', 100); },
  set soundsVolume(v: number) { setInt('SoundsVolume', v); },

  /** true = right-handed controls (Unity default). */
  get rightHand() { return getInt('RightHand', 1) === 1; },
  set rightHand(on: boolean) { setInt('RightHand', on ? 1 : 0); },

  /** The furthest level opened; one past the last when the game is finished (so levels added later open). */
  get reachedLevel() { return Math.max(getInt('ReachedLevel', 1), 1); },
  set reachedLevel(level: number) { setInt('ReachedLevel', level); },

  /** The levels gone past with the skip icon and not passed by himself since, by name: their numbers may change. */
  get skipped() { return (store.get('SkippedLevels') ?? '').split(',').filter(Boolean); },
  set skipped(levels: string[]) { store.set('SkippedLevels', levels.join(',')); },
};
