import Phaser from 'phaser';
import { playClick } from '../audio';
import { tapFeedback } from '../haptics';
import type { ControlsConfig } from '../levels/layout';
import { IS_MOBILE } from '../device';
import { onLeaveFullscreen } from '../fullscreen';
import { HALO_COLOR, haloTexture } from '../halo';
import type { Press } from '../replay';
import { prefs } from '../storage';
import { frameBox, glyph, linearAlpha } from '../ui';
import { wu, wx, wy } from '../world';

export type ControlButton = 'left' | 'right' | 'jump' | 'special' | 'pause' | 'skip';

export interface ControlsHandlers {
  /** -1 left, 1 right, 0 stop. */
  move(dir: -1 | 0 | 1): void;
  /** On press, like ArrowScript Direction.Jump. */
  jump(): void;
  /** The jump button let go (Level75 walks with it). */
  jumpRelease?(): void;
  /** On release, like ArrowScript Direction.Special. */
  special(): void;
  pause(): void;
  /** The skip icon: the boy plays the level by himself (LevelScene). */
  skip?(): void;
}

export interface ControlsData {
  config: ControlsConfig;
  handlers: ControlsHandlers;
  /** The boy plays by himself (replay.ts): the buttons only show what is pressed; the pause works. */
  demo?: boolean;
  /** The skip icon is there from the start (tries.ts). */
  canSkip?: boolean;
}

/*
 * Layout, in world units around the camera centre (1 unit is ~9 mm on a typical phone held
 * sideways). Based on Controls.prefab, adjusted for comfort:
 *  - Icons ~15-30% larger than the originals, still inside the black bar under the level floor
 *    (floor top at y -2.465, screen bottom at -3.69).
 *  - Touch zones much larger than the icons and running to the screen edges, so a thumb only
 *    has to land roughly in the corner. They reach y -0.9 (~25 mm above the bottom edge).
 *  - The two arrows share one movement pad: the thumb can rock or slide between them without
 *    lifting, and the direction follows the finger.
 *  - Jump (the main action) owns the corner; the special button sits further inwards with a gap
 *    between the two zones, so jump presses do not trigger it.
 */
const ROW_Y = -3.07;
const ZONE_TOP = -0.9;
const ARROWS = { outer: -6.4, inner: -3.8, padRight: -2.5 };
const JUMP = { x: 6.1, zoneLeft: 4.7 };
const SPECIAL = { x: 3.5, zoneLeft: 2.5, zoneRight: 4.5 };
const PAUSE = { x: -7.1, y: 2.8, icon: 0.7 * 0.9, zone: 1.6 };
const SKIP_X = -PAUSE.x; // the opposite corner, level with the pause
// For testing (dev only, for now): touch zones only just around each icon, so taps elsewhere on
// the screen (dragging the boy) are not taken as presses.
const TIGHT_ZONES = import.meta.env.DEV;
const TIGHT_MARGIN = 0.08;

// Icon sizes (the original play triangle was 0.5 x 0.95). Unity put each icon on a scaled-up grey copy,
// which made the grey edge uneven; here every icon gets the same grey halo all round instead.
const SIDE = { len: 0.62, base: 1.05 }; // with the halo, still clear of the level floor
const UP = { len: 0.68, base: 1.25 };
const CIRCLE = { d: 0.92 };

// Pressed: the white fill turns the halo's grey, so halo and fill read as one grey button.
const PRESSED_COLOR = HALO_COLOR;
const PAUSE_PRESSED_ALPHA = linearAlpha(62 / 255); // SpriteButtonScript pressedColor

/** How long a tap of the special button is shown when the boy plays by himself. */
const TAP_MS = 180;

/**
 * Not there on a computer, which has keys for them. The special button stays: it tells that the level
 * has something to do with it.
 */
const MOBILE_ONLY: ControlButton[] = ['left', 'right', 'jump'];

type Shape = 'left' | 'right' | 'up' | 'circle';

interface Pressable {
  objects: Phaser.GameObjects.GameObject[];
  draw(pressed: boolean): void;
  /** Its colour when not pressed (Level71 turns the special button red). */
  color?: { value: number };
}

/**
 * On-screen controls shared by every level: arrows, jump, the optional special button and
 * the pause button. Runs as an overlay scene above LevelScene, which launches it.
 */
export class ControlsScene extends Phaser.Scene {
  private handlers!: ControlsHandlers;
  private demo = false;
  private canSkip = false;
  private visible: Record<ControlButton, boolean> = { left: true, right: true, jump: true, special: false, pause: true, skip: true };
  private views = new Map<ControlButton, Pressable>();
  /** Buttons recoloured by the level (kept across a rebuild). */
  private colors = new Map<ControlButton, number>();
  private zones = new Map<'pad' | 'pad2' | 'jump' | 'special' | 'pause' | 'skip', Phaser.GameObjects.Zone>();
  /** Screen x of each arrow, to pick the direction under the finger. */
  private arrowX = { left: 0, right: 0 };

  /** Pointer holding the movement pad and the arrow it is on. */
  private padTouch: { id: number; dir: -1 | 1 } | null = null;
  private keyDirs: (-1 | 1)[] = [];
  private moveDir: -1 | 0 | 1 = 0;
  /** Which pointer (or 'key') holds jump / special. */
  private held = new Map<'jump' | 'special', number | 'key'>();

  constructor() {
    super('Controls');
  }

  init(data: ControlsData) {
    this.handlers = data.handlers;
    this.demo = !!data.demo;
    this.canSkip = !!data.canSkip && !this.demo;
    this.visible = { ...data.config, pause: true, skip: this.canSkip };
    this.padTouch = null;
    this.keyDirs = [];
    this.moveDir = 0;
    this.held.clear();
    this.colors.clear();
  }

  create() {
    this.build();
    this.input.on('pointermove', this.onPointerMove, this);
    this.input.on('pointerup', this.onPointerUp, this);
    this.input.on('pointerupoutside', this.onPointerUp, this);
    this.bindKeys();
    const stopWatching = onLeaveFullscreen(() => this.scene.isActive() && this.visible.pause && this.handlers.pause());

    this.scale.on('resize', this.rebuild, this);
    this.events.once('shutdown', () => {
      stopWatching();
      this.scale.off('resize', this.rebuild, this);
      this.input.off('pointermove', this.onPointerMove, this);
      this.input.off('pointerup', this.onPointerUp, this);
      this.input.off('pointerupoutside', this.onPointerUp, this);
    });
  }

  /** Show or hide one button (some levels keep only part of the controls). */
  setButtonVisible(name: ControlButton, visible: boolean) {
    this.visible[name] = visible;
    this.showView(name);
    if (!visible) {
      if (name === 'jump' || name === 'special') this.release(name, false);
      if (name === 'left' || name === 'right') {
        this.padTouch = null;
        this.keyDirs = this.keyDirs.filter((d) => d !== (name === 'left' ? -1 : 1));
        this.updateMove();
      }
    }
    this.syncZones();
  }

  /** Draws a button or not. When the boy plays by himself they all show, for what is pressed. */
  private showView(name: ControlButton) {
    const shown = this.visible[name] && (this.demo || IS_MOBILE || !MOBILE_ONLY.includes(name));
    this.views.get(name)?.objects.forEach((o) => (o as unknown as Phaser.GameObjects.Components.Visible).setVisible(shown));
  }

  /** The skip icon turns up in the middle of play. */
  allowSkip() {
    if (this.canSkip || this.demo) return;
    this.canSkip = true;
    this.setButtonVisible('skip', true);
  }

  /** Recolours a round button (the special one): its colour when not pressed. */
  setButtonColor(name: ControlButton, color: number) {
    this.colors.set(name, color);
    const view = this.views.get(name);
    if (!view?.color) return;
    view.color.value = color;
    view.draw(false);
  }

  /** Show or hide every button at once. */
  setAllVisible(visible: boolean) {
    (['left', 'right', 'jump', 'special', 'pause', 'skip'] as ControlButton[]).forEach((b) => this.setButtonVisible(b, visible && (b !== 'skip' || this.canSkip)));
  }

  /** Shows a press of the recording being played. */
  showPress(press: Press) {
    if (press === 'L' || press === 'R' || press === '0') this.moveDir = press === 'L' ? -1 : press === 'R' ? 1 : 0;
    else if (press === 'J') this.held.set('jump', 'key');
    else if (press === 'j') this.held.delete('jump');
    else if (press === 'S') {
      // Recorded when let go: shown as a short tap.
      this.held.set('special', 'key');
      this.time.delayedCall(TAP_MS, () => {
        this.held.delete('special');
        this.redrawPressed();
      });
    }
    this.redrawPressed();
  }

  /** Lets go of everything without firing release actions (used when the level pauses). */
  releaseAll() {
    if (this.demo) return;
    this.release('jump', false);
    this.release('special', false);
    this.padTouch = null;
    this.keyDirs = [];
    this.updateMove();
  }

  private rebuild() {
    this.children.removeAll(true);
    this.build();
  }

  private build() {
    this.views.clear();
    this.zones.clear();
    const cam = this.cameras.main;
    const cx = cam.centerX;
    const cy = cam.centerY;
    // Left-handed (RightHand = 0) mirrors everything, like GameManager.SetControls: movement on
    // the right, jump on the left. The outer arrow then points right, so each arrow still points
    // where the boy goes.
    const m = prefs.rightHand ? 1 : -1;
    const X = (u: number) => cx + wx(u * m);
    const y = cy + wy(ROW_Y);
    const bottom = cam.height;
    const top = cy + wy(ZONE_TOP);
    /** Zone between two world x positions (either may be a screen edge), from ZONE_TOP to the bottom. */
    const zone = (x1: number, x2: number) => {
      const l = Math.min(x1, x2);
      const r = Math.max(x1, x2);
      return this.add.zone((l + r) / 2, (top + bottom) / 2, r - l, bottom - top).setInteractive();
    };
    const edge = m === 1 ? 0 : cam.width; // screen edge on the movement side
    const farEdge = cam.width - edge;

    this.arrowX = { left: X(m === 1 ? ARROWS.outer : ARROWS.inner), right: X(m === 1 ? ARROWS.inner : ARROWS.outer) };
    this.views.set('left', this.drawButton(this.arrowX.left, y, 'left', 0xffffff));
    this.views.set('right', this.drawButton(this.arrowX.right, y, 'right', 0xe0e0e0));
    this.views.set('special', this.drawButton(X(SPECIAL.x), y, 'circle', this.colors.get('special') ?? 0xffffff));
    this.views.set('jump', this.drawButton(X(JUMP.x), y, 'up', 0xe0e0e0));

    /** Zone hugging an icon of the given size (world units) centred at (x, y). */
    const around = (x: number, w: number, h: number) =>
      this.add.zone(x, y, wu(w + 2 * TIGHT_MARGIN), wu(h + 2 * TIGHT_MARGIN)).setInteractive();
    const onPad = (p: Phaser.Input.Pointer) => {
      if (this.padTouch) return;
      this.padTouch = { id: p.id, dir: this.dirAt(p.x) };
      tapFeedback();
      this.updateMove();
    };
    if (TIGHT_ZONES) {
      // Left arrow in 'pad', right arrow in 'pad2'; sliding between them still steers.
      this.zones.set('pad', around(this.arrowX.left, SIDE.len, SIDE.base).on('pointerdown', onPad));
      this.zones.set('pad2', around(this.arrowX.right, SIDE.len, SIDE.base).on('pointerdown', onPad));
    } else {
      this.zones.set('pad', zone(edge, X(ARROWS.padRight)).on('pointerdown', onPad));
    }
    const jump = TIGHT_ZONES ? around(X(JUMP.x), UP.base, UP.len) : zone(X(JUMP.zoneLeft), farEdge);
    jump.on('pointerdown', (p: Phaser.Input.Pointer) => this.press('jump', p.id));
    const special = TIGHT_ZONES ? around(X(SPECIAL.x), CIRCLE.d, CIRCLE.d) : zone(X(SPECIAL.zoneLeft), X(SPECIAL.zoneRight));
    special.on('pointerdown', (p: Phaser.Input.Pointer) => this.press('special', p.id));
    this.zones.set('jump', jump).set('special', special);

    this.addPause(X(PAUSE.x), cy + wy(PAUSE.y));
    this.addSkip(X(SKIP_X), cy + wy(PAUSE.y));

    for (const name of Object.keys(this.visible) as ControlButton[]) this.showView(name);
    this.syncZones();
    this.redrawPressed();

    // Dev: ?zones=1 shows the touch zones.
    if (import.meta.env.DEV && new URLSearchParams(location.search).has('zones')) {
      const g = this.add.graphics();
      for (const z of this.zones.values()) {
        g.fillStyle(0xff0000, z.input?.enabled ? 0.25 : 0.05).fillRect(z.x - z.width / 2, z.y - z.height / 2, z.width, z.height);
        g.lineStyle(2, 0xff0000).strokeRect(z.x - z.width / 2, z.y - z.height / 2, z.width, z.height);
      }
    }
  }

  /** Zones follow button visibility. */
  private syncZones() {
    const enable = (key: 'pad' | 'pad2' | 'jump' | 'special' | 'pause' | 'skip', on: boolean) => {
      const z = this.zones.get(key);
      if (z?.input) z.input.enabled = on && (key === 'pause' || !this.demo);
    };
    if (TIGHT_ZONES) {
      enable('pad', IS_MOBILE && this.visible.left);
      enable('pad2', IS_MOBILE && this.visible.right);
    } else enable('pad', IS_MOBILE && (this.visible.left || this.visible.right));
    enable('jump', IS_MOBILE && this.visible.jump);
    enable('special', this.visible.special);
    enable('pause', this.visible.pause);
    enable('skip', this.visible.skip);
  }

  /** Path of an icon centred on (0, 0): triangles point right, 'up' is rotated afterwards. */
  private iconPath(ctx: CanvasRenderingContext2D, shape: Shape) {
    ctx.beginPath();
    if (shape === 'circle') {
      ctx.arc(0, 0, wu(CIRCLE.d) / 2, 0, Math.PI * 2);
    } else {
      const s = shape === 'up' ? UP : SIDE;
      const l = wu(s.len);
      const b = wu(s.base);
      ctx.moveTo(-l / 2, -b / 2);
      ctx.lineTo(-l / 2, b / 2);
      ctx.lineTo(l / 2, 0);
    }
    ctx.closePath();
  }

  /** Grey halo behind an icon (shared with the magnet's controls). */
  private haloTexture(shape: Shape) {
    const kind = shape === 'circle' ? 'circle' : shape === 'up' ? 'up' : 'side';
    const s = kind === 'circle' ? { len: CIRCLE.d, base: CIRCLE.d } : kind === 'up' ? UP : SIDE;
    return haloTexture(this, `ctl-halo-${kind}`, wu(s.len), wu(s.base), (ctx) =>
      this.iconPath(ctx, kind === 'side' ? 'right' : (kind as Shape)),
    );
  }

  private drawButton(x: number, y: number, shape: Shape, color: number): Pressable {
    const bg = this.add.image(x, y, this.haloTexture(shape));
    const fg = this.add.graphics({ x, y });

    if (shape === 'circle') {
      const tint = { value: color };
      const draw = (pressed: boolean) =>
        fg.clear().fillStyle(pressed ? PRESSED_COLOR : tint.value, 1).fillCircle(0, 0, wu(CIRCLE.d) / 2);
      draw(false);
      return { objects: [bg, fg], draw, color: tint };
    }

    // Triangle pointing right in local space; 'left' is flipped, 'up' rotated.
    const s = shape === 'up' ? UP : SIDE;
    const l = wu(s.len);
    const b = wu(s.base);
    const draw = (pressed: boolean) => {
      fg.clear().fillStyle(pressed ? PRESSED_COLOR : color, 1);
      fg.fillTriangle(-l / 2, -b / 2, -l / 2, b / 2, l / 2, 0);
    };
    draw(false);

    for (const g of [bg, fg]) {
      if (shape === 'left') g.setScale(-1, 1);
      if (shape === 'up') g.setAngle(-90);
    }
    return { objects: [bg, fg], draw };
  }

  /** A framed icon in a top corner and its touch zone. */
  private cornerIcon(name: 'pause' | 'skip', x: number, y: number) {
    const s = wu(PAUSE.icon);
    // pause.png: 5px border on 70px.
    const icon = this.add.container(x, y, [frameBox(this, 0, 0, s, s, (s * 5) / 70), glyph(this, name, s)]);
    const size = wu(TIGHT_ZONES ? PAUSE.icon + 2 * TIGHT_MARGIN : PAUSE.zone);
    const zone = this.add.zone(x, y, size, size).setInteractive({ useHandCursor: true });
    zone.on('pointerdown', () => icon.setAlpha(PAUSE_PRESSED_ALPHA));
    this.views.set(name, { objects: [icon], draw: () => {} });
    this.zones.set(name, zone);
    return { icon, zone };
  }

  private addSkip(x: number, y: number) {
    const { icon, zone } = this.cornerIcon('skip', x, y);
    zone.on('pointerout', () => icon.setAlpha(1));
    zone.on('pointerup', () => {
      icon.setAlpha(1);
      playClick();
      this.handlers.skip?.();
    });
  }

  private addPause(x: number, y: number) {
    const { icon, zone } = this.cornerIcon('pause', x, y);
    // Slid off while held: cancelled. (A touch also gets pointerout when the finger lifts, after
    // pointerup: then it is no longer down and the icon stays dimmed for the pause menu.)
    zone.on('pointerout', (p: Phaser.Input.Pointer) => {
      if (p.isDown) icon.setAlpha(1);
    });
    zone.on('pointerup', () => {
      // Stays dimmed: the pause menu comes up over it at once and would dim it again anyway
      // (lit for a moment in between, it looked like a blink). Lit again when play resumes.
      playClick();
      this.handlers.pause();
    });
    const lit = () => icon.setAlpha(1);
    this.events.on('resume', lit);
    this.events.once('shutdown', () => this.events.off('resume', lit));
  }

  /** Arrow closest to the finger, among the visible ones. */
  private dirAt(x: number): -1 | 1 {
    if (!this.visible.left) return 1;
    if (!this.visible.right) return -1;
    return Math.abs(x - this.arrowX.left) < Math.abs(x - this.arrowX.right) ? -1 : 1;
  }

  private updateMove() {
    const dir = this.padTouch?.dir ?? this.keyDirs[this.keyDirs.length - 1] ?? 0;
    if (dir !== this.moveDir) {
      this.moveDir = dir;
      this.handlers.move(dir);
    }
    this.redrawPressed();
  }

  private redrawPressed() {
    this.views.get('left')?.draw(this.moveDir === -1);
    this.views.get('right')?.draw(this.moveDir === 1);
    this.views.get('jump')?.draw(this.held.has('jump'));
    this.views.get('special')?.draw(this.held.has('special'));
  }

  private press(name: 'jump' | 'special', by: number | 'key') {
    if (this.held.has(name) || !this.visible[name]) return;
    this.held.set(name, by);
    if (by !== 'key') tapFeedback();
    this.redrawPressed();
    if (name === 'jump') this.handlers.jump();
  }

  private release(name: 'jump' | 'special', fire = true) {
    if (!this.held.delete(name)) return;
    this.redrawPressed();
    if (fire && name === 'special') this.handlers.special();
    if (name === 'jump') this.handlers.jumpRelease?.();
  }

  private onPointerMove(p: Phaser.Input.Pointer) {
    if (this.padTouch?.id !== p.id || !p.isDown) return;
    const dir = this.dirAt(p.x);
    if (dir !== this.padTouch.dir) {
      this.padTouch.dir = dir;
      tapFeedback(); // felt when the thumb slides onto the other arrow
      this.updateMove();
    }
  }

  private onPointerUp(p: Phaser.Input.Pointer) {
    if (this.padTouch?.id === p.id) {
      this.padTouch = null;
      this.updateMove();
    }
    for (const [name, by] of [...this.held]) if (by === p.id) this.release(name);
  }

  /**
   * Keyboard, for playing in a browser: A / D or the arrows walk, Space, W or up jumps, E, Shift, S or
   * down is the special button, P or Esc pauses (in full screen Esc is the browser's), N is the skip icon while it is there. A joystick's panel has its
   * own keys, 4 5 6 (Joystick.ts), and so does the pause menu (PauseScene).
   */
  private bindKeys() {
    const kb = this.input.keyboard;
    if (!kb) return;
    const K = Phaser.Input.Keyboard.KeyCodes;
    // Not on repeats: Esc also closes the pause, and held down it would open and close it over and over.
    const pause = (e: KeyboardEvent) => !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && this.visible.pause && this.handlers.pause();
    kb.on('keydown-ESC', pause);
    kb.on('keydown-P', pause);
    if (this.demo) return;
    kb.on('keydown-N', (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !this.visible.skip) return;
      playClick();
      this.handlers.skip?.();
    });
    const moveKey = (code: number, dir: -1 | 1, name: 'left' | 'right') => {
      const key = kb.addKey(code);
      key.on('down', (_key: unknown, e: KeyboardEvent) => {
        // With Num Lock off these come as arrows, but they are the joystick's.
        if (e.code === 'Numpad4' || e.code === 'Numpad6') return;
        if (!this.visible[name]) return;
        this.keyDirs = [...this.keyDirs.filter((d) => d !== dir), dir];
        this.updateMove();
      });
      key.on('up', () => {
        this.keyDirs = this.keyDirs.filter((d) => d !== dir);
        this.updateMove();
      });
    };
    moveKey(K.A, -1, 'left');
    moveKey(K.LEFT, -1, 'left');
    moveKey(K.D, 1, 'right');
    moveKey(K.RIGHT, 1, 'right');
    for (const [name, codes] of [['jump', [K.SPACE, K.W, K.UP]], ['special', [K.E, K.SHIFT, K.S, K.DOWN]]] as const) {
      for (const code of codes) {
        const key = kb.addKey(code);
        key.on('down', () => this.press(name, 'key'));
        key.on('up', () => this.held.get(name) === 'key' && this.release(name));
      }
    }
  }
}

