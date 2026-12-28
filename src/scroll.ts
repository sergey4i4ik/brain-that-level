import Phaser from 'phaser';

const DRAG_THRESHOLD = 12;

export interface DragScroll {
  /** The last touch was a drag, not a tap on what is under it. */
  dragged: boolean;
  /** Before the screen is built again. */
  stop(): void;
}

/** Scrolls by dragging inside area (screen px), with a short fling after it, and by the wheel. */
export function dragScroll(scene: Phaser.Scene, area: Phaser.Geom.Rectangle, get: () => number, set: (y: number) => void): DragScroll {
  let startY = 0;
  let startScroll = 0;
  let dragging = false;
  let velocity = 0;
  let lastY = 0;
  let lastT = 0;

  const down = (p: Phaser.Input.Pointer) => {
    if (!area.contains(p.x, p.y)) return;
    dragging = true;
    result.dragged = false;
    startY = lastY = p.y;
    startScroll = get();
    velocity = 0;
    lastT = p.time;
  };
  const move = (p: Phaser.Input.Pointer) => {
    if (!dragging || !p.isDown) return;
    if (Math.abs(p.y - startY) > DRAG_THRESHOLD) result.dragged = true;
    if (!result.dragged) return;
    const dt = Math.max(1, p.time - lastT);
    velocity = (lastY - p.y) / dt;
    lastY = p.y;
    lastT = p.time;
    set(startScroll + (startY - p.y));
  };
  const up = () => {
    if (!dragging) return;
    dragging = false;
    if (!result.dragged || Math.abs(velocity) <= 0.2) return;
    const target = { v: velocity };
    scene.tweens.add({ targets: target, v: 0, duration: 600, ease: 'Cubic.easeOut', onUpdate: () => set(get() + target.v * 16) });
  };
  const wheel = (_p: Phaser.Input.Pointer, _o: unknown, _dx: number, dy: number) => set(get() + dy);

  const { input } = scene;
  input.on('pointerdown', down).on('pointermove', move).on('pointerup', up).on('wheel', wheel);
  const result: DragScroll = {
    dragged: false,
    stop: () => void input.off('pointerdown', down).off('pointermove', move).off('pointerup', up).off('wheel', wheel),
  };
  return result;
}
