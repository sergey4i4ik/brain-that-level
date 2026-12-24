import Phaser from 'phaser';
import { layoutFor } from '../levels';
import { prefs, TOTAL_LEVELS } from '../storage';
import { button, frameBox, label, linearAlpha, screenFrame, UIScene } from '../ui';

// "Scroll View" in Menu.unity: 2000x760 centred, grid of 120x120 cells,
// spacing 85 x 35, 10 per row, 10px top padding, upper-centre aligned.
const VIEW_W = 2000;
const VIEW_H = 760;
const CELL = 120;
const GAP_X = 85;
const GAP_Y = 35;
const COLS = 10;
const PAD_TOP = 10;

const REACHED_TINT = 0x003464; // Color32(0, 52, 100)
const LOCKED_ALPHA = 62 / 255;
const DRAG_THRESHOLD = 12;

export class LevelsScene extends UIScene {
  private gridCam?: Phaser.Cameras.Scene2D.Camera;
  private scrollY = 0;
  private maxScroll = 0;
  private dragged = false;

  constructor() {
    super('Levels');
  }

  protected build() {
    const main = this.cameras.main;
    const cx = main.centerX;
    const cy = main.centerY;

    screenFrame(this, 'levels', () => this.scene.start('Menu'));
    const frameObjects = [...this.children.list];

    // The grid lives in its own world area (far right) and is shown through a
    // second camera whose viewport is the scroll view: that clips it and lets us scroll.
    const ox = 100000;
    const PORTED_TINT = 0x5fd35f;
    // TEMP: every level open while porting. Back to prefs.reachedLevel later.
    const reached = TOTAL_LEVELS || prefs.reachedLevel;
    const gridW = COLS * CELL + (COLS - 1) * GAP_X;
    const rows = Math.ceil(TOTAL_LEVELS / COLS);
    const contentH = PAD_TOP + rows * CELL + (rows - 1) * GAP_Y;
    this.maxScroll = Math.max(0, contentH - VIEW_H);
    this.scrollY = Phaser.Math.Clamp(this.scrollY, 0, this.maxScroll);

    const gridObjects: Phaser.GameObjects.GameObject[] = [];
    for (let i = 1; i <= TOTAL_LEVELS; i++) {
      const col = (i - 1) % COLS;
      const row = Math.floor((i - 1) / COLS);
      const x = ox + (VIEW_W - gridW) / 2 + CELL / 2 + col * (CELL + GAP_X);
      const y = PAD_TOP + CELL / 2 + row * (CELL + GAP_Y);

      // frame_small.png: 5px border on 70px -> ~8.6 on 120.
      const frame = frameBox(this, x, y, CELL, CELL, (CELL * 5) / 70, i === reached ? REACHED_TINT : layoutFor(i) ? PORTED_TINT : 0xffffff);
      const num = label(this, x, y, String(i), 65, { bold: false });
      gridObjects.push(frame, num);
      // TEMP: ported levels in green while porting.
      if (layoutFor(i)) num.setTint(PORTED_TINT);

      if (i > reached) {
        // Locked: frame dimmed, Button disabled (Unity default disabled tint on the text).
        frame.setAlpha(linearAlpha(LOCKED_ALPHA));
        num.setAlpha(linearAlpha(0.5));
        continue;
      }
      const zone = button(this, x, y, CELL, CELL, () => this.playLevel(i), [frame, num], {
        canClick: () => !this.dragged,
      });
      gridObjects.push(zone);
    }

    if (this.gridCam) this.cameras.remove(this.gridCam);
    this.gridCam = this.cameras.add(cx - VIEW_W / 2, cy - VIEW_H / 2, VIEW_W, VIEW_H);
    this.gridCam.setScroll(ox, this.scrollY);
    this.gridCam.ignore(frameObjects);
    main.ignore(gridObjects);

    this.setupScrolling(cx, cy);
  }

  private setupScrolling(cx: number, cy: number) {
    const area = new Phaser.Geom.Rectangle(cx - VIEW_W / 2, cy - VIEW_H / 2, VIEW_W, VIEW_H);
    let startY = 0;
    let startScroll = 0;
    let dragging = false;
    let velocity = 0;
    let lastY = 0;
    let lastT = 0;

    this.input.removeAllListeners();
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (!area.contains(p.x, p.y)) return;
      dragging = true;
      this.dragged = false;
      startY = lastY = p.y;
      startScroll = this.scrollY;
      velocity = 0;
      lastT = p.time;
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (!dragging || !p.isDown) return;
      if (Math.abs(p.y - startY) > DRAG_THRESHOLD) this.dragged = true;
      if (!this.dragged) return;
      const dt = Math.max(1, p.time - lastT);
      velocity = (lastY - p.y) / dt;
      lastY = p.y;
      lastT = p.time;
      this.setScroll(startScroll + (startY - p.y));
    });
    this.input.on('pointerup', () => {
      if (!dragging) return;
      dragging = false;
      // Short fling after release.
      if (this.dragged && Math.abs(velocity) > 0.2) {
        const target = { v: velocity };
        this.tweens.add({
          targets: target,
          v: 0,
          duration: 600,
          ease: 'Cubic.easeOut',
          onUpdate: () => this.setScroll(this.scrollY + target.v * 16),
        });
      }
    });
    this.input.on('wheel', (_p: Phaser.Input.Pointer, _o: unknown, _dx: number, dy: number) => this.setScroll(this.scrollY + dy));
  }

  private setScroll(y: number) {
    this.scrollY = Phaser.Math.Clamp(y, 0, this.maxScroll);
    this.gridCam?.setScroll(this.gridCam.scrollX, this.scrollY);
  }

  private playLevel(level: number) {
    this.scene.start('Level', { level });
  }
}
