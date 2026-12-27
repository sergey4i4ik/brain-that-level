import { random } from '../random';
import { label } from '../ui';

/** The count of keys still to find, big in the middle of the screen (screen UI in Unity). */
export function keyCounter(scene: Phaser.Scene, n: number) {
  const cam = scene.cameras.main;
  return label(scene, cam.width / 2, cam.height / 2, String(n), 120, { originX: 0.5 })
    .setOrigin(0.5)
    .setScrollFactor(0)
    .setDepth(10);
}

/** Shows how many are left; after the last key the count goes, rather than showing 0 (the owner's choice). */
export function showLeft(text: Phaser.GameObjects.Text, n: number) {
  if (n > 0) text.setText(String(n));
  else text.destroy();
}

/** A random point in a KeysZone sprite: [centre x, centre y, width, height]. */
export function inZone([x, y, w, h]: [number, number, number, number]) {
  return { x: x + (random() - 0.5) * w, y: y + (random() - 0.5) * h };
}

/** Seconds-based delayed call. */
export function later(scene: Phaser.Scene, s: number, fn: () => void) {
  scene.time.delayedCall(s * 1000, fn);
}
