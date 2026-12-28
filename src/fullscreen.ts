import { IS_MOBILE } from './device';

/*
 * Leaving full screen. There the browser keeps Esc for itself: the game never hears the key, only
 * that the window has shrunk. On itch.io the page around the game is what goes full screen, so
 * document.fullscreenElement says nothing in here: the size of the window tells.
 */

const isFull = () =>
  !!document.fullscreenElement ||
  window.matchMedia('(display-mode: fullscreen)').matches ||
  (window.innerWidth >= screen.width - 1 && window.innerHeight >= screen.height - 1);

/** Calls fn when full screen is left, on a computer. Returns what stops listening. */
export function onLeaveFullscreen(fn: () => void) {
  // On a phone it comes and goes by itself (orientation.ts).
  if (IS_MOBILE) return () => {};
  let full = isFull();
  const check = () => {
    const was = full;
    full = isFull();
    if (was && !full) fn();
  };
  window.addEventListener('resize', check);
  document.addEventListener('fullscreenchange', check);
  return () => {
    window.removeEventListener('resize', check);
    document.removeEventListener('fullscreenchange', check);
  };
}
