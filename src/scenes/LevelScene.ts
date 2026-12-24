import Phaser from 'phaser';
import { playSound, setWalkingSound } from '../audio';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { t } from '../i18n';
import { createLevelBackground } from '../levelBackground';
import { layoutFor } from '../levels';
import { controlsFor } from '../levels/controls';
import type { LevelAction, LevelLayout } from '../levels/layout';
import { Boy, preloadBoy } from '../objects/Boy';
import { Door, preloadDoor } from '../objects/Door';
import { Crate } from '../objects/Crate';
import { FloatingDeck } from '../objects/FloatingDeck';
import { FloorButton, preloadFloorButton } from '../objects/FloorButton';
import { AppearingWood } from '../objects/AppearingWood';
import { Key, preloadKey } from '../objects/Key';
import { Laser } from '../objects/Laser';
import { preloadShuriken, Shuriken } from '../objects/Shuriken';
import { preloadSpike, Spike } from '../objects/Spike';
import { preloadSwitcher, Switcher } from '../objects/Switcher';
import { addWood, preloadWood } from '../objects/wood';
import { Body, DEFAULT_MATERIAL, MATTER_GRAVITY_Y, staticRect } from '../physics';
import { prefs, TOTAL_LEVELS } from '../storage';
import { label } from '../ui';
import { wu, wx, wy } from '../world';
import type { ControlsData, ControlsScene } from './ControlsScene';

export interface LevelData {
  level: number;
}

// The level is laid out once around this point (Unity's world origin); on resize the camera
// re-centres on it instead of rebuilding, so the level keeps its state.
const OX = GAME_WIDTH / 2;
const OY = GAME_HEIGHT / 2;

// Level*.unity > Bg: an 1800 x 1060 px texture (100 px/unit) scaled 0.86 x 0.7, tinted 195.
// The texture is generated in code (levelBackground.ts).
const BG = { w: 18 * 0.86, h: 10.6 * 0.7, tint: 0xc3c3c3 };

// Frame.prefab: black unit squares around the play field (centre x, y, width, height). Ceil,
// the walls and the floor are solid; LeftOver / RightOver are only black paint, so the boy can
// walk in from behind the left one. Touching the FinishWall completes the level.
type Rect = [number, number, number, number];
const FRAME = {
  ceil: [0.02, 3.86, 16.02, 0.71],
  leftWall: [-7.18, 2.21, 1.45, 4.03],
  leftOver: [-8.42, 0.03, 1.57, 8.31],
  rightWall: [7.19, 1.93, 1.58, 4.5],
  rightOver: [8.4, 0.01, 1.57, 8.23],
  startWall: [-9.15, 0.02, 0.79, 8.4],
  finishWall: [9.16, 0.02, 1.11, 8.4],
  floor: [0.12, -3.34, 19.21, 1.75],
} satisfies Record<string, Rect>;
const SOLID_FRAME: (keyof typeof FRAME)[] = ['ceil', 'leftWall', 'rightWall', 'startWall', 'floor'];

// LevelText.prefab: at 450 px below the centre, the number right-aligned to x -10 and the
// word left-aligned from x 15, size 80, white at 0.24.
// Offsets are shifted by the label's 16px side padding.
const LEVEL_TEXT = { y: 450, numberRight: -10 + 16, wordLeft: 15 - 16, size: 80, alpha: 0.24 };

/** One level: background, frame, level content and the boy, with the controls overlay on top. */
export class LevelScene extends Phaser.Scene {
  private level = 1;
  private boy?: Boy;
  private door?: Door;
  private buttons: FloorButton[] = [];
  /** Things that kill on touch. */
  private hazards: (Spike | Shuriken | Laser)[] = [];
  private lasers: Laser[] = [];
  /** pressInOrder: the buttons pressed so far, and the order they must go in. */
  private pressedInOrder: FloorButton[] = [];
  private buttonOrder: FloorButton[] = [];
  private shurikens: Shuriken[] = [];
  private spikes: Spike[] = [];
  private keys: Key[] = [];
  private decks: FloatingDeck[] = [];
  private crates: Crate[] = [];
  private finished = false;
  private doorNeedsAllButtons = false;
  private finishRect!: Phaser.Geom.Rectangle;

  constructor() {
    super({
      key: 'Level',
      physics: {
        default: 'matter',
        matter: {
          gravity: { x: 0, y: MATTER_GRAVITY_Y },
          positionIterations: 10,
          velocityIterations: 8,
          // Dev: ?physics=1 outlines the bodies.
          debug: import.meta.env.DEV && new URLSearchParams(location.search).has('physics'),
        },
      },
    });
  }

  init(data: LevelData) {
    this.level = data.level ?? 1;
    this.boy = undefined;
    this.door = undefined;
    this.buttons = [];
    this.hazards = [];
    this.lasers = [];
    this.pressedInOrder = [];
    this.buttonOrder = [];
    this.shurikens = [];
    this.spikes = [];
    this.keys = [];
    this.decks = [];
    this.crates = [];
    this.finished = false;
    this.doorNeedsAllButtons = false;
  }

  preload() {
    preloadFloorButton(this.load);
    preloadBoy(this.load);
    preloadWood(this.load);
    preloadDoor(this.load);
    preloadSpike(this.load);
    preloadShuriken(this.load);
    preloadKey(this.load);
    preloadSwitcher(this.load);
    this.load.audio('finish', 'assets/sounds/finish.mp3');
  }

  create() {
    createLevelBackground(this, 'level-bg');
    this.build();
    this.centerCamera();

    const data: ControlsData = {
      config: controlsFor(this.level),
      handlers: {
        move: (dir) => this.boy?.setMove(dir),
        jump: () => this.boy?.jump(),
        special: () => {},
        pause: () => this.pauseGame(),
      },
    };
    this.scene.launch('Controls', data);

    // The controls follow the level: paused, resumed and stopped with it.
    this.events.on('pause', () => setWalkingSound(false));
    this.events.on('resume', () => this.scene.resume('Controls'));
    this.events.once('shutdown', () => {
      setWalkingSound(false);
      this.scene.stop('Controls');
      this.scale.off('resize', this.centerCamera, this);
    });
    this.scale.on('resize', this.centerCamera, this);
  }

  update(_time: number, delta: number) {
    for (const s of this.shurikens) s.update(delta);
    for (const c of this.crates) c.update();
    const boy = this.boy;
    const pressers = this.crates.map((c) => c.body);
    if (boy?.alive) pressers.push(boy.body);
    let onButton = false;
    for (const b of this.buttons) onButton = (!!boy && b.update(pressers).includes(boy.body)) || onButton;
    if (boy) {
      boy.onButton = onButton;
      boy.update();
      // Any deck he stands on counts.
      boy.onDeck = false;
      for (const d of this.decks) d.update(boy);
      if (boy.alive) {
        const rect = boy.rect;
        if (Phaser.Geom.Rectangle.Overlaps(rect, this.finishRect)) return this.finish();
        for (const k of this.keys) if (k.touches(rect)) k.pick();
        if (this.hazards.some((h) => h.touches(rect))) boy.die(() => this.scene.restart({ level: this.level }));
      }
    }
  }

  get controls() {
    return this.scene.get('Controls') as ControlsScene;
  }

  private centerCamera() {
    this.cameras.main.centerOn(OX, OY);
  }

  private build() {
    this.add.image(OX, OY, 'level-bg').setDisplaySize(wu(BG.w), wu(BG.h)).setTint(BG.tint);

    const layout = layoutFor(this.level);
    if (layout) this.buildContent(layout);

    // Frame on top (Unity sorting order 10), with its solid parts.
    const frame = this.add.graphics().fillStyle(0x000000);
    for (const [x, y, w, h] of Object.values(FRAME)) frame.fillRect(OX + wx(x) - wu(w) / 2, OY + wy(y) - wu(h) / 2, wu(w), wu(h));
    for (const k of SOLID_FRAME) this.solidRect(FRAME[k], 'frame');
    const [fx, fy, fw, fh] = FRAME.finishWall;
    this.finishRect = new Phaser.Geom.Rectangle(OX + wx(fx) - wu(fw) / 2, OY + wy(fy) - wu(fh) / 2, wu(fw), wu(fh));

    const ty = OY + LEVEL_TEXT.y;
    const opts = { bold: false, alpha: LEVEL_TEXT.alpha };
    label(this, OX + LEVEL_TEXT.numberRight, ty, String(this.level), LEVEL_TEXT.size, { ...opts, originX: 1 });
    label(this, OX + LEVEL_TEXT.wordLeft, ty, t('level'), LEVEL_TEXT.size, { ...opts, originX: 0 });
  }

  /** Level content, in Unity's sorting order: woods (2-3), door (3), buttons (3-4), boy (5). */
  private buildContent(layout: LevelLayout) {
    // Spikes first, behind the woods: their bases sink into the planks, floor and walls
    // they stick out of.
    for (const p of layout.spikes ?? []) {
      const s = new Spike(this, OX, OY, p);
      this.spikes.push(s);
      this.hazards.push(s);
    }

    // Lasers behind the woods too: the emitter sits inside the plank or step it is fixed to.
    for (const p of layout.lasers ?? []) {
      const l = new Laser(this, OX, OY, p);
      this.lasers.push(l);
      this.hazards.push(l);
    }

    for (const [name, p] of layout.woods) {
      addWood(this, OX, OY, name, p);
      const [sx, sy] = (p.scale ?? [1, 1]).map(Math.abs);
      if (p.circle) {
        this.matter.add.circle(OX + wx(p.x), OY + wy(p.y), wu(p.circle * sx), { isStatic: true, label: 'solid', ...DEFAULT_MATERIAL });
      } else if (p.body) {
        const [w, h, ox = 0, oy = 0] = p.body;
        // The collider offset turns with the piece (Unity angle: counter-clockwise).
        const a = Phaser.Math.DegToRad(p.angle ?? 0);
        const dx = ox * sx * Math.cos(a) - oy * sy * Math.sin(a);
        const dy = ox * sx * Math.sin(a) + oy * sy * Math.cos(a);
        const body = this.solidRect([p.x + dx, p.y + dy, w * sx, h * sy]);
        if (a) Body.setAngle(body, -a);
      }
    }


    for (const p of layout.floating ?? []) {
      this.decks.push(new FloatingDeck(this, OX, OY, p));
    }

    for (const p of layout.crates ?? []) this.crates.push(new Crate(this, OX, OY, p));

    for (const p of layout.switchers ?? []) new Switcher(this, OX, OY, p.x, p.y, () => this.runAction(p.action), p.mirror);
    if (layout.appearingWoods) {
      const { wood, at, places } = layout.appearingWoods;
      places.forEach((p, i) => new AppearingWood(this, OX, OY, wood, p.x, p.y, at[i] * 1000));
    }
    for (const p of layout.shurikens ?? []) {
      const s = new Shuriken(this, OX, OY, p);
      this.shurikens.push(s);
      this.hazards.push(s);
    }

    if (layout.door) {
      this.door = new Door(this, OX, OY, layout.door.x, layout.door.y);
      this.doorNeedsAllButtons = !!layout.door.allButtons;
    }

    for (const b of layout.buttons ?? []) {
      const button = new FloorButton(this, OX, OY, b.x, b.y, (btn) => this.runAction(b.action, btn), () => this.keys.some((k) => !k.picked));
      this.buttons.push(button);
    }

    this.buttonOrder = (layout.buttonOrder ?? []).map((i) => this.buttons[i]);

    // Keys over the woods and door (sorting order 4).
    for (const k of layout.keys ?? []) this.keys.push(new Key(this, OX, OY, k.x, k.y));
    (layout.floating ?? []).forEach((p, i) => {
      if (!p.key) return;
      const key = new Key(this, OX, OY, p.x + p.key.dx, p.y + p.key.dy);
      this.keys.push(key);
      this.decks[i].riders.push(key);
    });

    this.boy = new Boy(this, OX, OY, layout.boy.x, layout.boy.y, layout.boy.walkIn ?? true);
    if (import.meta.env.DEV) this.boy.enableDrag();
  }

  /** Static body for a world-space rectangle [centre x, centre y, width, height]. */
  private solidRect([x, y, w, h]: Rect, label = 'solid') {
    return staticRect(this, OX + wx(x), OY + wy(y), wu(w), wu(h), label);
  }

  private runAction(action: LevelAction, button?: FloorButton) {
    if (action === 'pressInOrder' && button) return this.pressInOrder(button);
    if (action === 'disableLasers') for (const l of this.lasers) l.off();
    if (action === 'openDoor') {
      // Each button calls it once fully down; a door that needs them all waits for the last.
      if (this.doorNeedsAllButtons && !this.buttons.every((b) => b.pressed)) return;
      this.door?.open();
    }
    else if (action === 'hidePeaks') for (const s of this.spikes) s.forceHide();
  }

  /** Level10.OnButtonPressed: a button fully down, checked against the order. */
  private pressInOrder(button: FloorButton) {
    const order = this.buttonOrder;
    const pressed = this.pressedInOrder;
    const inOrder = pressed.every((b, i) => b === order[i]);
    if (!inOrder || (pressed.length > 0 && button !== order[pressed.length])) {
      for (const b of pressed) b.reset();
      pressed.length = 0;
    }
    pressed.push(button);
    button.blockUp = true;
    if (pressed.length === order.length) this.door?.open();
  }

  /** The boy reached the finish wall: GameManager.NextLevel (ads not ported yet). */
  private finish() {
    if (this.finished) return;
    this.finished = true;
    this.boy?.freeze();
    playSound('finish');
    const next = this.level + 1;
    if (next > prefs.reachedLevel) prefs.reachedLevel = next;
    this.time.delayedCall(400, () => {
      if (next > TOTAL_LEVELS) this.scene.start('Menu');
      else this.scene.restart({ level: next });
    });
  }

  private pauseGame() {
    this.controls.releaseAll();
    this.scene.pause('Controls');
    this.scene.launch('Pause', { level: this.level });
    this.scene.pause();
  }
}
