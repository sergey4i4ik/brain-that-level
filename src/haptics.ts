import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

/**
 * A short, light tap felt when a game control is pressed.
 * Native app: the system's light impact. Browser: a 12 ms vibration where supported
 * (Android Chrome; iPhone browsers have no vibration API, so nothing happens there).
 */
export function tapFeedback() {
  if (Capacitor.isNativePlatform()) {
    void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
  } else if ('vibrate' in navigator) {
    navigator.vibrate(12);
  }
}
