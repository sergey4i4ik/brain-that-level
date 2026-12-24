import { Capacitor } from '@capacitor/core';

// Browsers have no meta tag to force landscape. In the native app the Android manifest
// already locks it (sensorLandscape). On the web:
//  - on the first tap of a touch device, go fullscreen and lock to landscape
//    (Chrome on Android only allows the lock in fullscreen);
//  - where that is not possible (iOS Safari, user declined), a CSS overlay
//    asks to rotate the phone while it is held upright.

type LockableOrientation = ScreenOrientation & { lock?: (o: 'landscape') => Promise<void> };

export function setupOrientation() {
  if (Capacitor.isNativePlatform()) return;

  const overlay = document.getElementById('rotate');
  const text = document.getElementById('rotate-text');
  if (text) text.textContent = navigator.language.startsWith('ru') ? 'Поверните телефон горизонтально' : 'Please rotate your phone';

  const touch = window.matchMedia('(pointer: coarse)').matches;
  if (!touch) {
    overlay?.remove();
    return;
  }

  const lock = async () => {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
      await (screen.orientation as LockableOrientation).lock?.('landscape');
    } catch {
      // Not supported (e.g. iOS): the rotate overlay covers it.
    }
  };
  // Every tap re-tries, so leaving fullscreen (Back gesture) is undone by the next tap.
  window.addEventListener('pointerup', () => {
    if (!document.fullscreenElement) void lock();
  });
}
