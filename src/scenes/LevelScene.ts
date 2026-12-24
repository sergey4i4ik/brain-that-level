import Phaser from 'phaser';
import { playSound, setWalkingSound } from '../audio';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { t } from '../i18n';
import { createLevelBackground } from '../levelBackground';
import { layoutFor } from '../levels';
import { controlsFor } from '../levels/controls';
import type { LevelAction, LevelApi, LevelLayout } from '../levels/layout';
import { Boy } from '../objects/Boy';
import { Door } from '../objects/Door';
import { CarryKey } from '../objects/CarryKey';
import { LooseKey } from '../objects/LooseKey';
import { Crate } from '../objects/Crate';
import { FloatingDeck } from '../objects/FloatingDeck';
import { FloorButton, preloadFloorButton } from '../objects/FloorButton';
import { AppearingWood } from '../objects/AppearingWood';
import { Jumper } from '../objects/Jumper';
import { Magnet, preloadMagnet } from '../objects/Magnet';
import { Key, preloadKey } from '../objects/Key';
import { Laser } from '../objects/Laser';
import { preloadShuriken, Shuriken } from '../objects/Shuriken';
import { preloadSpike, Spike } from '../objects/Spike';
import { preloadSwitcher, Switcher } from '../objects/Switcher';
import { Teleport } from '../objects/Teleport';
import { Flashlight } from '../objects/Flashlight';
import { addWood, preloadWood, type WoodName, type WoodPlacement } from '../objects/wood';
import { Body, DEFAULT_MATERIAL, MATTER_GRAVITY_Y, type MBody, staticRect } from '../physics';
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
  /** The camera is zoomed in on the boy (LevelLayout.zoom). */
  private zoomed = false;
  /** Rooms' x (world units, the main room at 0) and the one the camera shows. */
  private roomXs: number[] = [0];
  private roomX = 0;
  /** A wide level's camera range along x (world units, from 0), or undefined. */
  private scrollMax?: number;
  /** Every boy: the main one first, then any others (moreBoys). */
  private boys: Boy[] = [];
  private door?: Door;
  private buttons: FloorButton[] = [];
  /** Per button: the boy does not press it (restrictedTags Boy). */
  private buttonNoBoy: boolean[] = [];
  /** Things that kill on touch. */
  private hazards: (Spike | Shuriken | Laser)[] = [];
  private lasers: Laser[] = [];
  /** pressInOrder: the buttons pressed so far, and the order they must go in. */
  private pressedInOrder: FloorButton[] = [];
  private buttonOrder: FloorButton[] = [];
  private shurikens: Shuriken[] = [];
  /** Pieces a lever shows (hiddenWoods). */
  private hidden: { group: number; show: () => void }[] = [];
  private spikes: Spike[] = [];
  private keys: Key[] = [];
  private carryKeys: CarryKey[] = [];
  private looseKeys: LooseKey[] = [];
  /** slidingWoods: each one's start. */
  private slides: (() => void)[] = [];
  private decks: FloatingDeck[] = [];
  private crates: Crate[] = [];
  private finished = false;
  private dying = false;
  /** Switching boys: the one taking the controls, and the direction held on the pad. */
  private controlled?: Boy;
  private heldMove: -1 | 0 | 1 = 0;
  private sideDoor?: Door;
  private teleports: Teleport[] = [];
  private jumpers: Jumper[] = [];
  private magnet?: Magnet;
  private switchers: Switcher[] = [];
  private flashlight?: Flashlight;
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
    this.zoomed = false;
    this.roomXs = [0];
    this.roomX = 0;
    this.scrollMax = undefined;
    this.boys = [];
    this.door = undefined;
    this.buttons = [];
    this.buttonNoBoy = [];
    this.hazards = [];
    this.lasers = [];
    this.pressedInOrder = [];
    this.buttonOrder = [];
    this.shurikens = [];
    this.hidden = [];
    this.spikes = [];
    this.keys = [];
    this.carryKeys = [];
    this.looseKeys = [];
    this.slides = [];
    this.decks = [];
    this.crates = [];
    this.finished = false;
    this.dying = false;
    this.controlled = undefined;
    this.heldMove = 0;
    this.sideDoor = undefined;
    this.teleports = [];
    this.jumpers = [];
    this.magnet = undefined;
    this.switchers = [];
    this.flashlight = undefined;
    this.doorNeedsAllButtons = false;
  }

  preload() {
    preloadFloorButton(this.load);
    preloadMagnet(this.load);
    preloadWood(this.load);
    preloadSpike(this.load);
    preloadShuriken(this.load);
    preloadKey(this.load);
    preloadSwitcher(this.load);
  }

  create() {
    createLevelBackground(this, 'level-bg');
    this.build();
    this.centerCamera();

    const data: ControlsData = {
      config: controlsFor(this.level),
      handlers: {
        move: (dir) => {
          this.heldMove = dir;
          this.boys.forEach((b) => b.setMove(dir));
        },
        jump: () => this.boys.forEach((b) => b.jump()),
        special: () => {
          const layout = layoutFor(this.level);
          if (layout?.specialResetsBall) this.resetBall();
          else if (this.crates.some((c) => c.pickable) || this.carryKeys.length > 0 || layout?.tube) this.pickPut();
          else this.switchBoy();
        },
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
    this.followRoom();
    if (this.flashlight && this.boy) this.flashlight.follow(this.boy.body.position.x, this.boy.body.position.y);
    for (const s of this.shurikens) s.update(delta);
    for (const c of this.crates) c.update();
    const pressers = [...this.crates.filter((c) => !c.holder).map((c) => c.body), ...this.jumpers.map((j) => j.body)];
    for (const boy of this.boys) if (boy.alive) pressers.push(boy.body);
    const onButton = new Set<MBody>();
    const boyBodies = new Set(this.boys.map((b) => b.body));
    this.buttons.forEach((b, i) => {
      const by = this.buttonNoBoy[i] ? pressers.filter((p) => !boyBodies.has(p)) : pressers;
      for (const body of b.update(by)) onButton.add(body);
    });
    for (const j of this.jumpers) j.update(pressers, this.boys);
    this.magnet?.update(delta, this.boy?.alive ? this.boy.rect : undefined, pressers);
    for (const boy of this.boys) {
      boy.onButton = onButton.has(boy.body);
      boy.update();
      // Any deck he stands on counts.
      boy.onDeck = false;
    }
    for (const d of this.decks) d.update(this.boys);
    for (const t of this.teleports) t.update(this.boys);
    for (const k of this.carryKeys) k.update(this.door);
    for (const k of this.looseKeys) k.update(this.door);
    for (const boy of this.boys) {
      if (!boy.alive) continue;
      const rect = boy.rect;
      if (Phaser.Geom.Rectangle.Overlaps(rect, this.finishRect)) return this.finish();
      for (const k of this.keys) if (k.touches(rect)) k.pick();
      if (this.hazards.some((h) => h.touches(rect))) this.die(boy);
    }
  }

  /**
   * Special button with a box or key to carry (LevelScript.CheckPickPut): standing on something,
   * he puts down what he holds, or picks up one beside him.
   */
  private pickPut() {
    const boy = this.boy;
    if (!boy?.alive || this.finished || this.dying || !boy.isGrounded) return;
    const held = this.crates.find((c) => c.holder === boy) ?? this.carryKeys.find((k) => k.holder === boy);
    if (held) return held.putDown();
    (this.crates.find((c) => c.isNear(boy)) ?? this.carryKeys.find((k) => k.isNear(boy)))?.pickUp(boy);
  }

  /**
   * Special button with boys taking turns (LevelScript.ToggleBoys): the controls go to the next
   * boy, and the one before stays where he is, drawn behind.
   */
  /** Level34.SpecialKey: the special sound, and the ball back at its start (in the tube). */
  private resetBall() {
    if (this.finished || this.dying) return;
    playSound('special');
    this.crates[0]?.reset();
  }

  private switchBoy() {
    const current = this.controlled;
    if (!current || this.finished || this.dying) return;
    const next = this.boys[(this.boys.indexOf(current) + 1) % this.boys.length];
    playSound('special');
    current.setControlled(false);
    next.setControlled(true);
    next.setMove(this.heldMove);
    this.children.moveBelow(current.sprite as never, next.sprite as never);
    this.controlled = next;
  }

  /** One boy dies: the level restarts (once, however many boys there are). */
  private die(boy: Boy) {
    if (this.dying) return;
    this.dying = true;
    boy.die(() => this.scene.restart({ level: this.level }));
  }

  get controls() {
    return this.scene.get('Controls') as ControlsScene;
  }

  private centerCamera() {
    // A zoomed level's camera follows the boy instead.
    if (!this.zoomed) this.cameras.main.centerOn(OX + wx(this.roomX), OY);
  }

  /**
   * Tube.prefab: a black square (1 x 1) under the ceiling with a red rim along its mouth (1.1 x
   * 0.08, 0.46 below its centre) and thin solid sides (0.03 wide); drawn over the boxes falling
   * out of it. Level30.CreateBox: a box appears inside it every few seconds, up to the limit.
   */
  private buildTube(t: NonNullable<LevelLayout['tube']>) {
    const g = this.add.graphics().setDepth(1);
    const rect = (x: number, y: number, w: number, h: number, color: number) =>
      g.fillStyle(color).fillRect(OX + wx(x) - wu(w) / 2, OY + wy(y) - wu(h) / 2, wu(w), wu(h));
    rect(t.x, t.y, 1, 1, 0x000000);
    rect(t.x, t.y - 0.46, 1.1, 0.08, 0xa40f00);
    for (const dx of [-0.48, 0.48]) this.solidRect([t.x + dx, t.y, 0.03, 1], 'frame');
    if (!t.every) return;
    this.time.addEvent({
      delay: t.every * 1000,
      repeat: (t.limit ?? 1) - 1,
      callback: () => this.crates.push(new Crate(this, OX, OY, { x: t.x, y: t.y, scale: t.scale, pickable: true })),
    });
  }

  /** MultiLevel.AdjustCameraPos: the camera on the room nearest the boy. */
  private followRoom() {
    if (this.scrollMax !== undefined && this.boy) {
      // MovingLevel.Update: the camera on the boy's x, kept within 0..maxX.
      const bx = (this.boy.body.position.x - OX) / wu(1);
      this.roomX = Phaser.Math.Clamp(bx, 0, this.scrollMax);
      this.centerCamera();
      return;
    }
    if (this.roomXs.length < 2 || !this.boy) return;
    const bx = (this.boy.body.position.x - OX) / wu(1);
    const nearest = this.roomXs.reduce((a, b) => (Math.abs(b - bx) < Math.abs(a - bx) ? b : a));
    if (nearest === this.roomX) return;
    this.roomX = nearest;
    this.centerCamera();
  }

  private build() {
    const layout = layoutFor(this.level);
    const rooms = [{ x: 0, frame: layout?.frame }, ...(layout?.rooms ?? [])];
    this.roomXs = rooms.map((r) => r.x);
    if (layout?.scroll) {
      // Bg stretched across the whole level (its localScale.x instead of 0.86).
      const { x, scaleX } = layout.scroll.bg;
      this.add.image(OX + wx(x), OY, 'level-bg').setDisplaySize(wu((BG.w / 0.86) * scaleX), wu(BG.h)).setTint(BG.tint);
      this.scrollMax = layout.scroll.maxX;
    } else for (const r of rooms) this.add.image(OX + wx(r.x), OY, 'level-bg').setDisplaySize(wu(BG.w), wu(BG.h)).setTint(BG.tint);

    if (layout) {
      this.buildContent(layout);
      layout.onStart?.(this.api);
    }

    // Frame on top (Unity sorting order 10), with its solid parts; some levels move parts.
    const parts: Record<keyof typeof FRAME, Rect> = { ...FRAME, ...layout?.frame };
    // Depth 1: over the keys carried in front of the boy too.
    const frame = this.add.graphics().fillStyle(0x000000).setDepth(1);
    for (const room of rooms) {
      const own: Record<keyof typeof FRAME, Rect> = { ...FRAME, ...room.frame };
      const rects = Object.values(own).map(([x, y, w, h]): Rect => [x + room.x, y, w, h]);
      if (room.x === 0) rects.push(...(layout?.extraFrame ?? []));
      for (const [x, y, w, h] of rects) frame.fillRect(OX + wx(x) - wu(w) / 2, OY + wy(y) - wu(h) / 2, wu(w), wu(h));
      for (const k of SOLID_FRAME) this.solidRect([own[k][0] + room.x, own[k][1], own[k][2], own[k][3]], 'frame');
    }
    for (const r of layout?.extraFrame ?? []) this.solidRect(r, 'frame');
    const [fx, fy, fw, fh] = parts.finishWall;
    this.finishRect = new Phaser.Geom.Rectangle(OX + wx(fx) - wu(fw) / 2, OY + wy(fy) - wu(fh) / 2, wu(fw), wu(fh));
    // The dark over everything, the frame included.
    if (layout?.dark) this.flashlight = new Flashlight(this);

    const ty = OY + LEVEL_TEXT.y;
    const opts = { bold: false, alpha: LEVEL_TEXT.alpha };
    // Over the dark too (in Unity it was screen UI).
    const title = [
      label(this, OX + LEVEL_TEXT.numberRight, ty, String(this.level), LEVEL_TEXT.size, { ...opts, originX: 1 }).setDepth(10),
      label(this, OX + LEVEL_TEXT.wordLeft, ty, t('level'), LEVEL_TEXT.size, { ...opts, originX: 0 }).setDepth(10),
    ];
    // Zoomed in or with rooms, it stays where it always is on the screen: fixed to the camera,
    // which scales everything by its zoom around the screen centre.
    if (this.zoomed || this.roomXs.length > 1 || this.scrollMax !== undefined) {
      const cam = this.cameras.main;
      const z = cam.zoom;
      for (const o of title) {
        o.setScrollFactor(0)
          .setScale(o.scaleX / z, o.scaleY / z)
          .setPosition(cam.width / 2 + (o.x - OX) / z, cam.height / 2 + (o.y - OY) / z);
      }
    }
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

    for (const { group, wood } of layout.hiddenWoods ?? []) this.hidden.push({ group, show: this.addHiddenWood(wood) });
    this.slides = (layout.slidingWoods ?? []).map((s) => this.addSlidingWood(s));

    // Levers behind the woods as well: the plate sits inside the wall it is fixed to.
    for (const p of layout.switchers ?? []) this.switchers.push(new Switcher(this, OX, OY, p, () => this.runAction(p.action)));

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
    if (layout.tube) this.buildTube(layout.tube);
    if (layout.magnet) this.magnet = new Magnet(this, OX, OY, layout.magnet);

    if (layout.appearingWoods) {
      const { wood, at, places } = layout.appearingWoods;
      places.forEach((p, i) => new AppearingWood(this, OX, OY, wood, p.x, p.y, at[i] * 1000));
    }
    for (const p of layout.shurikens ?? []) {
      const s = new Shuriken(this, OX, OY, p);
      this.shurikens.push(s);
      this.hazards.push(s);
    }

    // Teleports over the woods (sorting order 2-4), under the door.
    this.jumpers = (layout.jumpers ?? []).map((p) => new Jumper(this, OX, OY, p));
    this.teleports = (layout.teleports ?? []).map((p) => new Teleport(this, OX, OY, p));
    (layout.teleports ?? []).forEach((p, i) => (this.teleports[i].target = (p.target === undefined ? undefined : this.teleports[p.target])));

    if (layout.sideDoor) this.sideDoor = new Door(this, OX, OY, layout.sideDoor.x, layout.sideDoor.y);
    if (layout.door) {
      this.door = new Door(this, OX, OY, layout.door.x, layout.door.y);
      this.doorNeedsAllButtons = !!layout.door.allButtons;
    }

    for (const b of layout.buttons ?? []) {
      const button = new FloorButton(this, OX, OY, b.x, b.y, (btn) => this.runAction(b.action, btn), () => this.keys.some((k) => !k.picked));
      this.buttons.push(button);
      this.buttonNoBoy.push(!!b.noBoy);
    }

    this.buttonOrder = (layout.buttonOrder ?? []).map((i) => this.buttons[i]);

    // Keys over the woods and door (sorting order 4).
    for (const k of layout.keys ?? []) this.keys.push(new Key(this, OX, OY, k.x, k.y));
    this.carryKeys = (layout.carryKeys ?? []).map((p) => new CarryKey(this, OX, OY, p));
    this.looseKeys = (layout.looseKeys ?? []).map((p) => new LooseKey(this, OX, OY, p));
    (layout.floating ?? []).forEach((p, i) => {
      if (!p.key) return;
      const key = new Key(this, OX, OY, p.x + p.key.dx, p.y + p.key.dy);
      this.keys.push(key);
      this.decks[i].riders.push(key);
    });

    this.boy = new Boy(this, OX, OY, layout.boy.x, layout.boy.y, layout.boy.walkIn ?? true);
    if (layout.boyTune) this.boy.tune(layout.boyTune);
    if (layout.zoom) {
      this.zoomed = true;
      this.cameras.main.setZoom(layout.zoom).startFollow(this.boy.sprite, true);
    }
    this.boys = [this.boy, ...(layout.moreBoys ?? []).map((p) => new Boy(this, OX, OY, p.x, p.y, false))];
    for (const p of layout.switchBoys ?? []) {
      const b = new Boy(this, OX, OY, p.x, p.y, false);
      b.setControlled(false);
      this.children.moveBelow(b.sprite as never, this.boy.sprite as never);
      this.boys.push(b);
    }
    if (layout.switchBoys) this.controlled = this.boy;
    if (import.meta.env.DEV) for (const b of this.boys) b.enableDrag();
    if (layout.blinkingBoy) {
      // Level14.ShowHideBoy: shown 2.3 s, fades out (0.3 s), hidden 2 s, fades in, shown 2 s...
      this.tweens.add({ targets: this.boy.sprite, alpha: 0, duration: 300, delay: 2300, hold: 2000, yoyo: true, repeatDelay: 2000, repeat: -1 });
    }
  }

  /** A solid piece that slides along x once started (Level37.MoveDeck: DOMoveX). */
  private addSlidingWood({ wood: [name, p], dx, duration }: NonNullable<LevelLayout['slidingWoods']>[number]) {
    const image = addWood(this, OX, OY, name, p);
    const [w, h, ox = 0, oy = 0] = p.body ?? [0, 0];
    const [sx, sy] = (p.scale ?? [1, 1]).map(Math.abs);
    const body = this.solidRect([p.x + ox * sx, p.y + oy * sy, w * sx, h * sy]);
    const offset = body.position.x - image.x;
    let started = false;
    return () => {
      if (started) return;
      started = true;
      this.tweens.add({
        targets: image,
        x: image.x + wu(dx),
        duration: duration * 1000,
        ease: 'Quad.easeOut', // DOTween's default ease
        onUpdate: () => Body.setPosition(body, { x: image.x + offset, y: body.position.y }, true),
      });
    };
  }

  /** A solid piece kept out of sight and out of the world until show() (GameObject.SetActive). */
  private addHiddenWood([name, p]: [WoodName, WoodPlacement]) {
    const image = addWood(this, OX, OY, name, p).setVisible(false);
    const [w, h, ox = 0, oy = 0] = p.body ?? [0, 0];
    const [sx, sy] = (p.scale ?? [1, 1]).map(Math.abs);
    const body = this.solidRect([p.x + ox * sx, p.y + oy * sy, w * sx, h * sy]);
    this.matter.world.remove(body);
    let shown = false;
    return () => {
      if (shown) return;
      shown = true;
      image.setVisible(true);
      this.matter.world.add(body);
    };
  }

  /** Static body for a world-space rectangle [centre x, centre y, width, height]. */
  private solidRect([x, y, w, h]: Rect, label = 'solid') {
    return staticRect(this, OX + wx(x), OY + wy(y), wu(w), wu(h), label);
  }

  private runAction(action: LevelAction, button?: FloorButton) {
    if (typeof action === 'function') return action(this.api);
    if (action === 'pressInOrder' && button) return this.pressInOrder(button);
    if (action === 'disableLasers') for (const l of this.lasers) l.off();
    if (action === 'openDoor') {
      // Each button calls it once fully down; a door that needs them all waits for the last.
      if (this.doorNeedsAllButtons && !this.buttons.every((b) => b.pressed)) return;
      this.door?.open();
    }
    else if (action === 'openSideDoor') this.sideDoor?.open();
    else if (action === 'hidePeaks') for (const s of this.spikes) s.forceHide();
    else if (action === 'showItems1' || action === 'showItems2') {
      const group = action === 'showItems1' ? 1 : 2;
      for (const h of this.hidden) if (h.group === group) h.show();
    }
  }

  private get api(): LevelApi {
    return { decks: this.decks, slides: this.slides, switchers: this.switchers, buttons: this.buttons, keys: this.keys };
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
    for (const b of this.boys) b.freeze();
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
