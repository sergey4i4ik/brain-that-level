import Phaser from 'phaser';
import { playClick } from '../audio';
import { haloTexture } from '../halo';
import { staticRect } from '../physics';
import type { PanelKey } from '../replay';
import { prefs } from '../storage';
import { wu, wx } from '../world';

// LevelControls.prefab: a machine's own controls, shown in the level while the boy touches the
// joystick: grey-rimmed white arrows left and right (1 either side) and a circle between them
// (the middle button), drawn over everything.
// The white icons (Unity's inner shapes); the grey rim is now the shared soft halo.
// Over the grey level the controls' usual grey would blend in: here halo and pressed fill are
// near-black instead.
const DARK = { color: 0x1c1c1e, css: '#1c1c1e' };
const PANEL = { arrow: { w: 0.775 * 0.82, h: 0.71 * 0.82 }, circle: { r: 0.3 } };

// Kept pressed this long, the middle button starts repeating (a tap stays a single step).
const HOLD_MS = 250;

// Joystick.prefab: joystick.png at 0.7 (0.68 x 1.02), solid; touching it shows the controls
// (ButtonsPanel: toggles them on touching and on leaving). joystick.svg is drawn anew, the same size.
const STICK = { w: 0.68 * 0.7, h: 1.02 * 0.7 };

export function preloadJoystick(load: Phaser.Loader.LoaderPlugin) {
  load.svg('joystick', 'assets/objects/joystick.svg', { scale: 3 });
}

/**
 * The panel's x from the middle of the room (units). It stands over the walking arrows, so with the
 * left-handed controls it goes to the other side with them.
 */
export const panelX = (x: number) => (prefs.rightHand ? x : -x);

/** What the panel's buttons do (IControls: MoveLeft / MoveRight, StopMoving, MoveDown). */
export interface PanelActions {
  side(dir: -1 | 1): void;
  stop(): void;
  middle(): void;
  /** Given, the middle button acts on touching it, and this follows while it is kept pressed. */
  hold?(on: boolean): void;
}

/** The panel's buttons on the keyboard, by KeyboardEvent.code: the same with Num Lock off. */
type PanelButton = 'left' | 'middle' | 'right';
const KEYS: Record<string, PanelButton> = { Numpad4: 'left', Numpad5: 'middle', Numpad6: 'right', Digit4: 'left', Digit5: 'middle', Digit6: 'right' };

/** A joystick standing in the level and the panel it brings up while the boy touches it. */
export class JoystickPanel {
  private scene: Phaser.Scene;
  private panel: Phaser.GameObjects.Container;
  private joystick: Phaser.GameObjects.Rectangle;
  private act: PanelActions;
  /** The middle button is kept pressed: since when (ms of the scene). */
  private holding?: { since: number; on: boolean };
  /** The player's finger on it. */
  private finger?: Phaser.Input.Pointer;
  /** Its buttons held on the keyboard, the last one pressed at the end. */
  private keys: PanelButton[] = [];
  private draw!: Record<PanelButton, (pressed: boolean) => void>;
  /** Where a touched button is reported (LevelScene): it comes back through press() at the next step. */
  onPress: (key: PanelKey) => void = () => {};

  /** (x, y): the joystick, (px, py): the panel's centre, screen px. */
  constructor(scene: Phaser.Scene, x: number, y: number, px: number, py: number, act: PanelActions) {
    this.scene = scene;
    this.act = act;
    this.joystick = this.buildJoystick(x, y);
    this.panel = this.buildPanel(px, py);
    this.bindKeys();
  }

  private bindKeys() {
    const { scene } = this;
    scene.input.keyboard?.on('keydown', (e: KeyboardEvent) => !e.repeat && KEYS[e.code] && this.keyDown(KEYS[e.code]));
    scene.input.keyboard?.on('keyup', (e: KeyboardEvent) => KEYS[e.code] && this.keyUp(KEYS[e.code]));
    // A key let go in the pause menu or in another window is not heard here.
    const letGo = () => {
      for (const b of [...this.keys]) this.keyUp(b, true);
    };
    scene.events.on('pause', letGo);
    scene.game.events.on(Phaser.Core.Events.BLUR, letGo);
    scene.events.once('shutdown', () => {
      scene.events.off('pause', letGo);
      scene.game.events.off(Phaser.Core.Events.BLUR, letGo);
    });
  }

  private keyDown(b: PanelButton) {
    if (!this.panel.visible || this.keys.includes(b)) return;
    if (b === 'middle') {
      if (this.act.hold) this.onPress('down');
      else this.draw.middle(true);
    } else {
      // The other arrow is held: it stops first.
      if (this.keys.some((k) => k !== 'middle')) this.onPress('stop');
      this.onPress(b);
    }
    this.keys.push(b);
  }

  /** cancel: let go without acting. */
  private keyUp(b: PanelButton, cancel = false) {
    if (!this.keys.includes(b)) return;
    const arrow = () => this.keys.filter((k) => k !== 'middle').pop() as 'left' | 'right' | undefined;
    const active = arrow();
    this.keys = this.keys.filter((k) => k !== b);
    if (b === 'middle') {
      if (this.act.hold) this.onPress('up');
      else {
        this.draw.middle(false);
        if (!cancel && this.panel.visible) this.onPress('middle');
      }
    } else if (b === active) {
      this.onPress('stop');
      const other = arrow();
      if (other && !cancel && this.panel.visible) this.onPress(other);
    }
  }

  /** Called before every step: a finger lifted where the button could not hear it (in the pause menu, say). */
  watchFinger() {
    if (this.finger && !this.finger.isDown) this.liftFinger();
  }

  private liftFinger() {
    this.finger = undefined;
    this.onPress('up');
  }

  /** A button pressed, by the player or by a recording. */
  press(key: PanelKey) {
    if (key === 'left' || key === 'right') {
      this.draw[key](true);
      this.act.side(key === 'left' ? -1 : 1);
    } else if (key === 'stop') {
      this.draw.left(false);
      this.draw.right(false);
      this.act.stop();
    } else if (key === 'up') this.endHold();
    else {
      if (key === 'down') {
        if (this.holding) return;
        this.holding = { since: this.scene.time.now, on: false };
        this.draw.middle(true);
      }
      playClick();
      this.act.middle();
    }
  }

  private endHold() {
    if (!this.holding) return;
    this.holding = undefined;
    this.draw.middle(false);
    this.act.hold?.(false);
  }

  /** Called every frame: the panel shown while the boy touches the joystick. */
  update(boyRect: Phaser.Geom.Rectangle | undefined) {
    const touching = !!boyRect && Phaser.Geom.Rectangle.Overlaps(this.joystick.getBounds(), boyRect);
    if (touching !== this.panel.visible) {
      if (!touching) {
        this.act.stop();
        this.endHold();
      }
      this.panel.setVisible(touching);
    }
    const h = this.holding;
    if (h && !h.on && this.scene.time.now - h.since >= HOLD_MS) {
      h.on = true;
      this.act.hold?.(true);
    }
  }

  private buildJoystick(x: number, y: number) {
    const w = wu(STICK.w);
    const h = wu(STICK.h);
    this.scene.add.image(x, y, 'joystick').setDisplaySize(w, h);
    staticRect(this.scene, x, y, w, h, 'joystick');
    // Its area, a little larger, to tell when he touches it.
    return this.scene.add.rectangle(x, y, w + 6, h + 6).setVisible(false);
  }

  private buildPanel(x: number, y: number) {
    const s = this.scene;
    const c = s.add.container(x, y).setDepth(2).setVisible(false);
    // White icons with the same soft halo as the level controls (near-black here), turning
    // near-black while pressed.
    const button = (bx: number, key: string, w: number, h: number, path: (g: CanvasRenderingContext2D | Phaser.GameObjects.Graphics) => void) => {
      const bg = s.add.image(bx, 0, haloTexture(s, key, w, h, (ctx) => path(ctx), DARK.css));
      const fg = s.add.graphics({ x: bx, y: 0 });
      const draw = (pressed: boolean) => {
        fg.clear().fillStyle(pressed ? DARK.color : 0xffffff, 1);
        path(fg);
      };
      draw(false);
      const zone = s.add.zone(bx, 0, w + wu(0.2), h + wu(0.2)).setInteractive();
      c.add([bg, fg, zone]);
      return { zone, draw };
    };
    const aw = wu(PANEL.arrow.w);
    const ah = wu(PANEL.arrow.h);
    const sides = ([-1, 1] as const).map((dir) => {
      const tri = (g: CanvasRenderingContext2D | Phaser.GameObjects.Graphics) => {
        const p = [(dir * aw) / 2, 0, (-dir * aw) / 2, -ah / 2, (-dir * aw) / 2, ah / 2];
        if (g instanceof Phaser.GameObjects.Graphics) g.fillTriangle(p[0], p[1], p[2], p[3], p[4], p[5]);
        else {
          g.beginPath();
          g.moveTo(p[0], p[1]);
          g.lineTo(p[2], p[3]);
          g.lineTo(p[4], p[5]);
          g.closePath();
        }
      };
      const { zone, draw } = button(wx(dir), dir < 0 ? 'magnet-halo-left' : 'magnet-halo-right', aw, ah, tri);
      const release = () => this.onPress('stop');
      zone.on('pointerdown', () => this.onPress(dir < 0 ? 'left' : 'right'));
      zone.on('pointerup', release);
      zone.on('pointerout', (p: Phaser.Input.Pointer) => p.isDown && release());
      return draw;
    });
    const r = wu(PANEL.circle.r);
    const round = (g: CanvasRenderingContext2D | Phaser.GameObjects.Graphics) => {
      if (g instanceof Phaser.GameObjects.Graphics) g.fillCircle(0, 0, r);
      else {
        g.beginPath();
        g.arc(0, 0, r, 0, Math.PI * 2);
        g.closePath();
      }
    };
    const drop = button(0, 'magnet-halo-circle', r * 2, r * 2, round);
    this.draw = { left: sides[0], right: sides[1], middle: drop.draw };
    if (this.act.hold) {
      drop.zone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (this.finger) return;
        this.finger = pointer;
        this.onPress('down');
      });
      const letGo = (p: Phaser.Input.Pointer) => p === this.finger && this.liftFinger();
      drop.zone.on('pointerup', letGo);
      drop.zone.on('pointerout', letGo);
      return c;
    }
    drop.zone.on('pointerdown', () => drop.draw(true));
    drop.zone.on('pointerout', (p: Phaser.Input.Pointer) => p.isDown && drop.draw(false));
    drop.zone.on('pointerup', () => {
      drop.draw(false);
      this.onPress('middle');
    });
    return c;
  }

}
