import { Capacitor } from '@capacitor/core';

/**
 * A phone or a tablet, as opposed to a computer. Told by the browser's name, not by whether the screen
 * takes touches: many laptops have a touch screen too. An iPad calls itself a Mac, but a Mac has no touch.
 */
export const IS_MOBILE =
  Capacitor.isNativePlatform() ||
  /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
