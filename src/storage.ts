// Persistent settings, same keys and defaults as PlayerPrefs in the Unity version.
// Backed by localStorage (kept by the Capacitor WebView); swap the two helpers
// below for @capacitor/preferences later if needed.
const getInt = (key: string, def: number): number => {
  const v = localStorage.getItem(key);
  const n = v === null ? NaN : parseInt(v, 10);
  return Number.isNaN(n) ? def : n;
};
const setInt = (key: string, value: number) => localStorage.setItem(key, String(value));

export const TOTAL_LEVELS = 78; // Level1..Level78 are in the Unity build settings

export const prefs = {
  get music() { return getInt('PlayMusic', 1) === 1; },
  set music(on: boolean) { setInt('PlayMusic', on ? 1 : 0); },

  get sounds() { return getInt('PlaySounds', 1) === 1; },
  set sounds(on: boolean) { setInt('PlaySounds', on ? 1 : 0); },

  /** true = right-handed controls (Unity default). */
  get rightHand() { return getInt('RightHand', 1) === 1; },
  set rightHand(on: boolean) { setInt('RightHand', on ? 1 : 0); },

  get showAds() { return getInt('ShowADS', 1) === 1; },
  set showAds(on: boolean) { setInt('ShowADS', on ? 1 : 0); },

  get reachedLevel() { return Math.min(Math.max(getInt('ReachedLevel', 1), 1), TOTAL_LEVELS); },
  set reachedLevel(level: number) { setInt('ReachedLevel', level); },
};
