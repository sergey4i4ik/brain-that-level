// Persistent settings, same keys and defaults as PlayerPrefs in the Unity version.
// Backed by localStorage (kept by the Capacitor WebView); swap the two helpers
// below for @capacitor/preferences later if needed.
const getInt = (key: string, def: number): number => {
  const v = localStorage.getItem(key);
  const n = v === null ? NaN : parseInt(v, 10);
  return Number.isNaN(n) ? def : n;
};
const setInt = (key: string, value: number) => localStorage.setItem(key, String(value));

export const prefs = {
  get music() { return getInt('PlayMusic', 1) === 1; },
  set music(on: boolean) { setInt('PlayMusic', on ? 1 : 0); },

  get sounds() { return getInt('PlaySounds', 1) === 1; },
  set sounds(on: boolean) { setInt('PlaySounds', on ? 1 : 0); },

  /** true = right-handed controls (Unity default). */
  get rightHand() { return getInt('RightHand', 1) === 1; },
  set rightHand(on: boolean) { setInt('RightHand', on ? 1 : 0); },

  /** The furthest level opened; one past the last when the game is finished (so levels added later open). */
  get reachedLevel() { return Math.max(getInt('ReachedLevel', 1), 1); },
  set reachedLevel(level: number) { setInt('ReachedLevel', level); },

  /** The levels gone past with the skip icon and not passed by himself since, by name: their numbers may change. */
  get skipped() { return (localStorage.getItem('SkippedLevels') ?? '').split(',').filter(Boolean); },
  set skipped(levels: string[]) { localStorage.setItem('SkippedLevels', levels.join(',')); },
};
