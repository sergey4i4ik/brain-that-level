import Phaser from 'phaser';
import { prefab } from '../levels/common';
import { playSound, setWalkingSound, setWindSound } from '../audio';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { t } from '../i18n';
import { createLevelBackground } from '../levelBackground';
import { recordingStarts, recordingStops, saveRecording } from '../dev/recorder';
import { IS_MOBILE } from '../device';
import { runInFixedSteps, STEP_MS } from '../fixedStep';
import { layoutFor, levelName, TOTAL_LEVELS } from '../levels';
import type { LevelAction, LevelApi, LevelLayout } from '../levels/layout';
import { Bomb, CrackedWall } from '../objects/Bomb';
import { Boy } from '../objects/Boy';
import { Fan } from '../objects/Fan';
import { Door } from '../objects/Door';
import { CarryKey } from '../objects/CarryKey';
import { LooseKey } from '../objects/LooseKey';
import { ArrowGun } from '../objects/ArrowGun';
import { HiddingWood } from '../objects/HiddingWood';
import { Crate } from '../objects/Crate';
import { FloatingDeck } from '../objects/FloatingDeck';
import { FloorButton } from '../objects/FloorButton';
import { AppearingWood } from '../objects/AppearingWood';
import { Jumper } from '../objects/Jumper';
import { Magnet } from '../objects/Magnet';
import { Key } from '../objects/Key';
import { Laser } from '../objects/Laser';
import { Shuriken } from '../objects/Shuriken';
import { Spike } from '../objects/Spike';
import { Switcher } from '../objects/Switcher';
import { Teleport } from '../objects/Teleport';
import { Flashlight } from '../objects/Flashlight';
import { addWood, type WoodName, type WoodPlacement } from '../objects/wood';
import { Body, boundsOf, DEFAULT_MATERIAL, MATTER_GRAVITY_Y, type MBody, mv, staticRect } from '../physics';
import { addBranch } from '../objects/Branch';
import { type Box, Rock } from '../objects/Rock';
import { Beam, Mirror, Receiver } from '../objects/Optics';
import { Rope } from '../objects/Rope';
import { Seesaw } from '../objects/Seesaw';
import { Scales } from '../objects/Scales';
import { bounceOff, type Motion } from '../objects/bounce';
import { Booster } from '../objects/Booster';
import { seedRandom } from '../random';
import { loadReplay, type PanelKey, type Press, type Replay, Run } from '../replay';
import type { JoystickPanel } from '../objects/Joystick';
import { prefs } from '../storage';
import { markPassed, maySkip, Way } from '../tries';
import { label } from '../ui';
import { wu, wx, wy } from '../world';
import type { ControlsData, ControlsHandlers, ControlsScene } from './ControlsScene';
import { needs } from './WarmupScene';

export interface LevelData {
  level: number;
  /** The boy plays the level by himself (the skip icon). */
  replay?: Replay;
}

// The level is laid out once around this point (Unity's world origin); on resize the camera
// re-centres on it instead of rebuilding, so the level keeps its state.
const OX = GAME_WIDTH / 2;
const OY = GAME_HEIGHT / 2;

// Level*.unity > Bg: an 1800 x 1060 px texture (100 px/unit) scaled 0.86 x 0.7, tinted 195.
// The texture is generated in code (levelBackground.ts).
const BG = { w: 18 * 0.86, h: 10.6 * 0.7, tint: 0xc3c3c3 };
// Dev, dragging the boy: how near an edge (share of the screen) the finger moves the camera, units/s.
const PAN = { edge: 0.12, speed: 6 };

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
  /** This attempt: its presses, live or from a recording. */
  private run!: Run;
  private way!: Way;
  private perform: (p: Press) => void = () => {};
  private boy?: Boy;
  /** The frame drawn as rock (LevelLayout.rock). */
  private rock?: Rock;
  /** The camera is zoomed in on the boy (LevelLayout.zoom). */
  private zoomed = false;
  /** Rooms' x (world units, the main room at 0) and the one the camera shows. */
  private roomXs: number[] = [0];
  private roomX = 0;
  /** A wide level's camera range along x (world units, from 0), or undefined. */
  private scrollMax?: number;
  /** Dev: the camera is on its way back to the boy after a drag. */
  private catchingUp = false;
  /** MovingLevel going up too (Level59): the camera follows y between 0 and this. */
  private scrollMaxY = 0;
  private roomY = 0;
  /** Every boy: the main one first, then any others (moreBoys). */
  private boys: Boy[] = [];
  private door?: Door;
  private buttons: FloorButton[] = [];
  /** Per button: the boy does not press it (restrictedTags Boy). */
  private buttonNoBoy: boolean[] = [];
  /** Things that kill on touch. */
  private hazards: (Spike | Shuriken | Laser | Beam)[] = [];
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
  private arrowGuns: ArrowGun[] = [];
  private hiddingWoods: HiddingWood[] = [];
  /** slidingWoods: each one's start. */
  private slides: (() => void)[] = [];
  private toggles: LevelApi['toggles'] = [];
  private decks: FloatingDeck[] = [];
  private crates: Crate[] = [];
  private scales: Scales[] = [];
  private boosters: Booster[] = [];
  private ropes: Rope[] = [];
  private seesaws: Seesaw[] = [];
  private fans: Fan[] = [];
  private bombs: Bomb[] = [];
  private cracked: CrackedWall[] = [];
  private beams: Beam[] = [];
  private mirrors: Mirror[] = [];
  private receivers: Receiver[] = [];
  private picks: { body: MBody; spikes: Spike[] }[] = [];
  private finished = false;
  private dying = false;
  /** Switching boys: the one taking the controls, and the direction held on the pad. */
  private controlled?: Boy;
  private heldMove: -1 | 0 | 1 = 0;
  private sideDoor?: Door;
  private teleports: Teleport[] = [];
  private jumpers: Jumper[] = [];
  /** Boys the controls do not move (moreBoys independent: Level76). */
  private independent = new Set<Boy>();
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
    const run = new Run(data.replay);
    this.run = run;
    this.way = new Way(levelName(this.level));
    seedRandom(run.seed);
    runInFixedSteps(this, () => this.beforeStep());
    this.boy = undefined;
    this.rock = undefined;
    this.zoomed = false;
    this.catchingUp = false;
    this.roomXs = [0];
    this.roomX = 0;
    this.scrollMax = undefined;
    this.scrollMaxY = 0;
    this.roomY = 0;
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
    this.arrowGuns = [];
    this.hiddingWoods = [];
    this.slides = [];
    this.toggles = [];
    this.decks = [];
    this.crates = [];
    this.finished = false;
    this.dying = false;
    this.controlled = undefined;
    this.heldMove = 0;
    this.sideDoor = undefined;
    this.teleports = [];
    this.scales = [];
    this.boosters = [];
    this.picks = [];
    this.ropes = [];
    this.seesaws = [];
    this.fans = [];
    this.bombs = [];
    this.cracked = [];
    this.beams = [];
    this.mirrors = [];
    this.receivers = [];
    this.jumpers = [];
    this.independent = new Set();
    this.magnet = undefined;
    this.switchers = [];
    this.flashlight = undefined;
    this.doorNeedsAllButtons = false;
  }

  preload() {
    needs(this, 'level');
  }

  create() {
    createLevelBackground(this, 'level-bg');
    this.build();
    this.centerCamera();

    const move = (dir: -1 | 0 | 1) => {
      this.heldMove = dir;
      const onMove = layoutFor(this.level)?.onMove;
      if (onMove && !this.finished && !this.dying) onMove(this.api, dir);
      const mirror = layoutFor(this.level)?.mirrorBoys;
      this.boys.forEach((b, i) => {
        if (!this.independent.has(b)) b.setMove(mirror && i > 0 ? (-dir as typeof dir) : dir);
      });
    };
    const jump = () => {
      // LevelScript.CheckBoyJump: before the jump, while he still stands.
      const onJump = layoutFor(this.level)?.onJump;
      if (onJump && this.boy?.isGrounded && !this.finished && !this.dying) onJump(this.api);
      this.boys.forEach((b) => {
        if (!this.independent.has(b)) b.jump();
      });
    };
    // Level75 (ArrowScript dirs swapped): the left arrow walks right, the right arrow jumps and
    // the jump button walks left.
    const swapped = !!layoutFor(this.level)?.swapControls;
    let arrow: -1 | 0 | 1 = 0;
    let upHeld = false;
    const swappedMove = () => move(upHeld ? -1 : arrow === -1 ? 1 : 0);
    const act: ControlsHandlers = {
      move: (dir) => {
        if (!swapped) return move(dir);
        if (dir === 1 && arrow !== 1) jump();
        arrow = dir;
        swappedMove();
      },
      jump: () => {
        if (!swapped) return jump();
        upHeld = true;
        swappedMove();
      },
      jumpRelease: () => {
        if (!swapped) return;
        upHeld = false;
        swappedMove();
      },
      special: () => {
        const layout = layoutFor(this.level);
        if (layout?.special) {
          if (!this.finished && !this.dying) layout.special(this.api);
        } else if (layout?.gravityToggle) this.toggleGravity();
        else if (layout?.specialResetsBall) this.resetBall();
        else if (this.crates.some((c) => c.pickable) || this.carryKeys.length > 0 || this.bombs.length > 0 || layout?.tube) this.pickPut();
        else this.switchBoy();
      },
      pause: () => this.pauseGame(),
    };
    const { run } = this;
    this.perform = (p) => {
      if (p === 'J') act.jump();
      else if (p === 'j') act.jumpRelease?.();
      else if (p === 'S') act.special();
      else if (p === 'L' || p === 'R' || p === '0') act.move(p === 'L' ? -1 : p === 'R' ? 1 : 0);
      else {
        const [n, key] = p.split(':');
        this.panels[Number(n)]?.press(key as PanelKey);
      }
    };
    this.panels.forEach((panel, i) => (panel.onPress = (key) => run.press(`${i}:${key}`)));
    const data: ControlsData = {
      config: { left: true, right: true, jump: true, special: false, ...layoutFor(this.level)?.controls },
      demo: !!run.demo,
      canSkip: maySkip(this.level),
      handlers: {
        move: (dir) => run.press(dir < 0 ? 'L' : dir > 0 ? 'R' : '0'),
        jump: () => run.press('J'),
        jumpRelease: () => run.press('j'),
        special: () => run.press('S'),
        pause: act.pause,
        skip: () => void this.skip(),
      },
    };
    this.scene.launch('Controls', data);
    if (import.meta.env.DEV) {
      this.addLevelKeys();
      if (!run.demo) void recordingStarts(levelName(this.level));
      this.events.once('shutdown', recordingStops);
    }

    // The controls follow the level: paused, resumed and stopped with it.
    this.events.on('pause', () => {
      setWalkingSound(false);
      setWindSound(0);
    });
    this.events.on('resume', () => this.scene.resume('Controls'));
    this.events.once('shutdown', () => {
      setWalkingSound(false);
      setWindSound(0);
      this.scene.stop('Controls');
      this.scale.off('resize', this.centerCamera, this);
    });
    this.scale.on('resize', this.centerCamera, this);
  }

  /**
   * TEMPORARY, remove before release: key 1 opens the previous level, key 2 the next one. On the
   * phone, a swipe with two fingers: to the left the next level, to the right the previous one.
   */
  private addLevelKeys() {
    const go = (step: number) => {
      const level = this.level + step;
      if (!this.scene.isActive() || level < 1) return;
      if (level > TOTAL_LEVELS) this.scene.start('Ending');
      else this.scene.start('Level', { level });
    };
    const onKey = (step: number) => (e: KeyboardEvent) => !e.repeat && go(step);
    for (const key of ['ONE', 'NUMPAD_ONE']) this.input.keyboard?.on(`keydown-${key}`, onKey(-1));
    for (const key of ['TWO', 'NUMPAD_TWO']) this.input.keyboard?.on(`keydown-${key}`, onKey(1));

    // Both fingers must go the same way, so holding an arrow and the jump button is not a swipe.
    let from: Map<number, Touch> | undefined;
    const onStart = (e: TouchEvent) => {
      from = e.touches.length === 2 ? new Map([...e.touches].map((t) => [t.identifier, t])) : undefined;
    };
    const onSwipe = (e: TouchEvent) => {
      if (!from || e.touches.length !== 2) return;
      const need = window.innerWidth * 0.12;
      const dirs = [...e.touches].map((t) => {
        const start = from?.get(t.identifier);
        if (!start) return 0;
        const dx = t.clientX - start.clientX;
        return Math.abs(dx) > need && Math.abs(dx) > 2 * Math.abs(t.clientY - start.clientY) ? Math.sign(dx) : 0;
      });
      if (!dirs[0] || dirs[0] !== dirs[1]) return;
      from = undefined;
      go(-dirs[0]);
    };
    const onEnd = () => (from = undefined);
    window.addEventListener('touchstart', onStart);
    window.addEventListener('touchmove', onSwipe);
    window.addEventListener('touchend', onEnd);
    window.addEventListener('touchcancel', onEnd);
    this.events.once('shutdown', () => {
      window.removeEventListener('touchstart', onStart);
      window.removeEventListener('touchmove', onSwipe);
      window.removeEventListener('touchend', onEnd);
      window.removeEventListener('touchcancel', onEnd);
    });
  }

  /** Presses wait for the next step, so that a recording can make them at the very same moment. */
  private beforeStep() {
    const { run } = this;
    for (const p of this.panels) p.watchFinger();
    if (this.boys.some((b) => b.draggedBy)) run.spoiled = true;
    const pressed = run.take();
    if (!run.demo && !this.finished && !this.dying) {
      this.way.step(pressed, this.boys);
      if (maySkip(this.level)) this.controls.allowSkip();
    }
    for (const p of pressed) {
      this.perform(p);
      if (run.demo) this.controls.showPress(p);
    }
  }

  update(_time: number, delta: number) {
    this.followRoom();
    if (this.flashlight && this.boy) this.flashlight.follow(this.boy.body.position.x, this.boy.body.position.y);
    for (const s of this.shurikens) s.update(delta);
    for (const c of this.crates) c.update();
    for (const m of this.mirrors) m.update();
    for (const b of this.beams) b.update(this.mirrors, this.receivers, this.crates);
    this.burn();
    for (const r of this.receivers) r.update(delta, this.beams.some((b) => b.target === r));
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
    for (const r of this.ropes) r.update(delta, this.boys);
    for (const s of this.seesaws) s.update(this.boys);
    for (const b of this.bombs) b.update(delta);
    if (this.fans.length) this.updateFans(delta);
    for (const boy of this.boys) {
      boy.onButton = onButton.has(boy.body);
      boy.update();
      // Any deck he stands on counts.
      boy.onDeck = false;
    }
    for (const d of this.decks) d.update(this.boys);
    // PicksWood.OnCollisionEnter2D: landed on from above, its spikes come out.
    for (const pk of this.picks) if (this.boys.some((b) => b.alive && b.ground.includes(pk.body))) for (const s of pk.spikes) s.setShown(true);
    for (const t of this.teleports) t.update(this.boys);
    const loose = this.crates.filter((c) => !c.holder).map((c) => c.body);
    for (const t of this.teleports) t.updateBoxes(loose, this.boys);
    for (const s of this.scales) s.update(loose);
    for (const b of this.boosters) b.update(delta, this.boy, this.boy?.alive ? this.boy.rect : undefined);
    for (const k of this.carryKeys) k.update(this.door);
    for (const k of this.looseKeys) k.update(this.door);
    for (const h of this.hiddingWoods) h.update(this.boys);
    if (this.arrowGuns.length) {
      const solids = (this.matter.world.getAllBodies() as MBody[]).filter((b) => !b.isSensor && b.collisionFilter.mask !== 0 && b.label !== 'boy' && b.label !== 'arrow');
      const boy = this.boy?.alive ? this.boy : undefined;
      for (const g of this.arrowGuns) if (g.update(delta, solids, boy?.rect) && boy) this.die(boy);
    }
    for (const boy of this.boys) {
      if (!boy.alive) continue;
      const rect = boy.rect;
      if (boy.canFinish && Phaser.Geom.Rectangle.Overlaps(rect, this.finishRect)) return this.finish();
      for (const k of this.keys) if (k.touches(rect)) k.pick();
      if (this.hazards.some((h) => h.touches(rect))) this.die(boy);
    }
  }

  /** The light sets off a bomb it falls on, and burns through the rope of a hung box. */
  private burn() {
    for (const beam of this.beams) {
      if (beam.struck) this.bombs.find((b) => b.body === beam.struck)?.ignite();
      for (const c of this.crates) if (c.rope && beam.crosses(...c.rope)) c.cut();
    }
  }

  private updateFans(delta: number) {
    for (const b of this.boys) b.wind = 0;
    for (const f of this.fans) f.update(delta, this.boys, this.crates, this.bombs.filter((b) => !b.holder).map((b) => b.body));
    const running = this.fans.filter((f) => f.running);
    setWindSound(running.length === 0 || this.finished ? 0 : running.some((f) => f.felt) ? 1 : 0.35);
  }

  /**
   * Special button with a box or key to carry (LevelScript.CheckPickPut): standing on something,
   * he puts down what he holds, or picks up one beside him.
   */
  private pickPut() {
    const boy = this.boy;
    if (!boy?.alive || this.finished || this.dying) return;
    // A bomb can be let go of in the air too.
    const bomb = this.bombs.find((b) => b.holder === boy);
    if (bomb) return bomb.putDown();
    if (!boy.isSettled) return;
    const far = (b: Bomb) => Math.abs(b.body.position.x - boy.body.position.x);
    const near = this.bombs.filter((b) => b.isNear(boy)).sort((a, b) => far(a) - far(b))[0];
    if (near) return near.pickUp(boy);
    const held = this.crates.find((c) => c.holder === boy) ?? this.carryKeys.find((k) => k.holder === boy);
    if (held) return held.putDown();
    (this.crates.find((c) => c.isNear(boy)) ?? this.carryKeys.find((k) => k.isNear(boy)))?.pickUp(boy);
  }

  /**
   * Special button with boys taking turns (LevelScript.ToggleBoys): the controls go to the next
   * boy, and the one before stays where he is, drawn behind.
   */
  /** LevelScript.ToggleBoyGravity: the special sound, and the boy's gravity turned over. */
  private toggleGravity() {
    if (!this.boy?.alive || this.finished || this.dying) return;
    playSound('special');
    this.boy.toggleGravity();
  }

  /** Level34.SpecialKey: the special sound, and the ball back at its start (in the tube). */
  private resetBall() {
    if (this.finished || this.dying) return;
    playSound('special');
    this.crates[0]?.reset();
  }

  /**
   * Teleport.Clone (Boy): a new boy fades in on the teleport and takes the controls
   * (LevelScript.CreateBoy, SetCurrentBoy); the special key goes round all of them.
   */
  private cloneBoy(at: Teleport) {
    if (this.finished || this.dying || !this.controlled) return;
    const { x, top } = at.landing;
    const b = new Boy(this, 0, 0, 0, 0, false);
    this.sinkIntoHollows(b);
    const bounds = b.body.bounds;
    b.carry(x - b.body.position.x, top - bounds.max.y);
    b.setControlled(false);
    b.sprite.setAlpha(0);
    this.tweens.add({ targets: b.sprite, alpha: 1, duration: 300 });
    if (import.meta.env.DEV) b.enableDrag();
    this.boys.push(b);
    const current = this.controlled;
    current.setControlled(false);
    b.setControlled(true);
    b.setMove(this.heldMove);
    this.children.moveBelow(current.sprite as never, b.sprite as never);
    this.controlled = b;
  }

  /**
   * Bouncing.OnCollisionEnter2D: the ball hitting a booster loses its fall and is thrown up
   * (an impulse of `force` on its mass), with the jump sound; the booster punches. Done after the
   * step, as in Unity, when the ball has bounced off the slope: that gives its speed sideways.
   */
  private watchBouncing({ crate, force }: { crate: number; force: number }) {
    let hit: Booster | undefined;
    let before = { x: 0, y: 0 };
    let after: Motion | undefined;
    const remember = () => {
      const ball = this.crates[crate]?.body;
      if (ball) before = { x: ball.position.x, y: ball.position.y };
    };
    const onHit = (e: { pairs: { bodyA: MBody; bodyB: MBody }[] }) => {
      const ball = this.crates[crate];
      if (!ball) return;
      for (const pr of e.pairs) {
        const a = pr.bodyA.parent;
        const b = pr.bodyB.parent;
        const other = a === ball.body ? b : b === ball.body ? a : undefined;
        const booster = other && this.boosters.find((x) => x.body === other);
        if (!booster) continue;
        const { position: at, angularVelocity: spin, circleRadius, restitution, friction } = ball.body;
        // The step it has just made, before the engine pushes it out of the triangle.
        const step = { ...before, vx: at.x - before.x, vy: at.y - before.y, spin };
        after = bounceOff(step, circleRadius!, booster.body, restitution, friction);
        hit = booster;
        playSound('jump');
        booster.punch();
      }
    };
    const throwUp = () => {
      const ball = this.crates[crate];
      if (!hit || !ball) return;
      hit = undefined;
      if (after) {
        Body.setPosition(ball.body, { x: after.x, y: after.y });
        Body.setAngularVelocity(ball.body, after.spin);
      }
      Body.setVelocity(ball.body, { x: after?.vx ?? ball.body.velocity.x, y: -mv(force / (ball.placement.ball?.mass ?? 10)) });
    };
    this.matter.world.on('beforeupdate', remember);
    this.matter.world.on('collisionstart', onHit);
    this.matter.world.on('afterupdate', throwUp);
    // The world may already be gone when the scene shuts down (it drops its listeners itself).
    this.events.once('shutdown', () => {
      this.matter.world?.off('beforeupdate', remember);
      this.matter.world?.off('collisionstart', onHit);
      this.matter.world?.off('afterupdate', throwUp);
    });
  }

  /** Teleport.Clone (MovingObject): a copy of the box fades in on the target (CloneMovingObject). */
  private cloneBox(at: Teleport, box: MBody) {
    const from = this.crates.find((c) => c.body === box);
    if (!from) return;
    const { x, top } = at.landing;
    const c = new Crate(this, OX, OY, { ...from.placement, x: (x - OX) / wu(1), y: -(top - OY) / wu(1) + 1 });
    const b = boundsOf(c.body);
    Body.translate(c.body, { x: 0, y: top - b.bottom - 1 });
    c.image.setAlpha(0);
    this.tweens.add({ targets: c.image, alpha: 1, duration: 300 });
    this.crates.push(c);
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
    // Dev: nothing kills him while a finger holds him.
    if (this.dying || boy.draggedBy) return;
    this.dying = true;
    boy.die(() => this.scene.restart({ level: this.level }));
  }

  get controls() {
    return this.scene.get('Controls') as ControlsScene;
  }

  private centerCamera() {
    // A zoomed level's camera follows the boy instead.
    if (!this.zoomed) this.cameras.main.centerOn(OX + wx(this.roomX), OY + wy(this.roomY));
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

  /**
   * Dev: dragged with a finger, he must not pull the camera along (it would move the place under
   * the finger, and he would run away from it). It moves only while the finger is near an edge.
   */
  private panWhileDragging(boy: Boy, finger: Phaser.Input.Pointer) {
    const { width, height } = this.cameras.main;
    const step = (PAN.speed * STEP_MS) / 1000;
    const side = (at: number, size: number) => (at < size * PAN.edge ? -1 : at > size * (1 - PAN.edge) ? 1 : 0);
    this.roomX = Phaser.Math.Clamp(this.roomX + side(finger.x, width) * step, 0, this.scrollMax!);
    this.roomY = Phaser.Math.Clamp(this.roomY - side(finger.y, height) * step, 0, this.scrollMaxY);
    this.catchingUp = true;
    this.centerCamera();
    boy.followFinger();
  }

  /** MultiLevel.AdjustCameraPos: the camera on the room nearest the boy. */
  private followRoom() {
    if (this.zoomed && this.boy && !!this.boy.draggedBy !== this.catchingUp) {
      // Dev: a zoomed level's camera lets go of him too while a finger holds him.
      this.catchingUp = !this.catchingUp;
      if (this.catchingUp) this.cameras.main.stopFollow();
      else this.cameras.main.startFollow(this.boy.sprite, true);
    }
    if (this.scrollMax !== undefined && this.boy) {
      if (this.boy.draggedBy) return this.panWhileDragging(this.boy, this.boy.draggedBy);
      // MovingLevel.Update: the camera on the boy's x, kept within 0..maxX.
      const bx = (this.boy.body.position.x - OX) / wu(1);
      const from = { x: this.roomX, y: this.roomY };
      this.roomX = Phaser.Math.Clamp(bx, 0, this.scrollMax);
      const by = -(this.boy.body.position.y - OY) / wu(1);
      this.roomY = Phaser.Math.Clamp(by, 0, this.scrollMaxY);
      if (this.catchingUp) {
        // Let go after a drag: glides to him instead of jumping.
        this.catchingUp = Math.hypot(this.roomX - from.x, this.roomY - from.y) > 0.05;
        this.roomX = Phaser.Math.Linear(from.x, this.roomX, 0.15);
        this.roomY = Phaser.Math.Linear(from.y, this.roomY, 0.15);
      }
      this.centerCamera();
      return;
    }
    // The boy at the controls (MultiLevel: the current one, after a switch or a teleport).
    const boy = this.controlled ?? this.boy;
    if (this.roomXs.length < 2 || !boy) return;
    const bx = (boy.body.position.x - OX) / wu(1);
    const nearest = this.roomXs.reduce((a, b) => (Math.abs(b - bx) < Math.abs(a - bx) ? b : a));
    if (nearest === this.roomX) return;
    this.roomX = nearest;
    this.centerCamera();
  }

  /** Boxes of everything but the background, the planks and the decoration: what rock must not hide. */
  private placedThings(): Box[] {
    return this.children.list.flatMap((o) => {
      if (!(o instanceof Phaser.GameObjects.Image || o instanceof Phaser.GameObjects.Sprite)) return [];
      if (/^(level-bg|wood-|branch-)/.test(o.texture.key) || this.boys.some((b) => b.sprite === o)) return [];
      const { left, top, right, bottom } = o.getBounds();
      return [{ l: left, t: top, r: right, b: bottom }];
    });
  }

  private sinkIntoHollows(boy: Boy) {
    const { rock } = this;
    if (rock) boy.dipAt = (x, feetY) => (rock.onFloor(x, feetY) ? rock.depthAt(x) : 0);
  }

  private build() {
    const layout = layoutFor(this.level);
    const rooms = [{ x: 0, frame: layout?.frame }, ...(layout?.rooms ?? [])];
    this.roomXs = rooms.map((r) => r.x);
    if (layout?.scroll) {
      // Bg stretched across the whole level (its localScale.x instead of 0.86).
      // Some levels piece it together from several (Level63: two rooms and a shaft between).
      for (const { x, scaleX, y = 0, scaleY = 0.7, flipY = false } of [layout.scroll.bg].flat()) {
        this.add.image(OX + wx(x), OY + wy(y), 'level-bg').setDisplaySize(wu((BG.w / 0.86) * scaleX), wu((BG.h / 0.7) * scaleY)).setFlipY(flipY).setTint(BG.tint);
      }
      this.scrollMax = layout.scroll.maxX;
      this.scrollMaxY = layout.scroll.maxY ?? 0;
    } else for (const r of rooms) this.add.image(OX + wx(r.x), OY, 'level-bg').setDisplaySize(wu(BG.w), wu(BG.h)).setTint(BG.tint);

    if (layout) {
      this.buildContent(layout);
      layout.onStart?.(this.api);
    }

    // Frame on top (Unity sorting order 10), with its solid parts; some levels move parts.
    // A part set to null is not there (m_RemovedGameObjects in the scene).
    const parts: Record<keyof typeof FRAME, Rect | null> = { ...FRAME, ...layout?.frame };
    // Depth 1: over the keys carried in front of the boy too.
    const frame = this.add.graphics().fillStyle(0x000000).setDepth(1);
    const boxes: Box[] = [];
    const floors: Box[] = [];
    for (const room of rooms) {
      const own: Record<keyof typeof FRAME, Rect | null> = { ...FRAME, ...room.frame };
      const rects = Object.values(own)
        .filter((r): r is Rect => r !== null)
        .map(([x, y, w, h]): Rect => [x + room.x, y, w, h]);
      if (room.x === 0) rects.push(...(layout?.extraFrame ?? []));
      const roomBoxes = rects.map(([x, y, w, h]): Box => ({ l: OX + wx(x - w / 2), t: OY + wy(y + h / 2), r: OX + wx(x + w / 2), b: OY + wy(y - h / 2) }));
      boxes.push(...roomBoxes);
      if (own.floor) floors.push(roomBoxes[Object.values(own).filter((r) => r !== null).indexOf(own.floor)]);
      for (const k of SOLID_FRAME) {
        const r = own[k];
        if (r) this.solidRect([r[0] + room.x, r[1], r[2], r[3]], 'frame');
      }
    }
    if (layout?.rock) {
      const behind = this.add.graphics().fillStyle(0x000000);
      const back = this.boys.reduce((a, b) => (this.children.getIndex(b.sprite) < this.children.getIndex(a.sprite) ? b : a));
      this.children.moveBelow(behind as never, back.sprite as never);
      this.rock = new Rock(frame, behind, layout.rock, boxes, floors, this.placedThings(), (x) => OX + wx(x));
      for (const b of this.boys) this.sinkIntoHollows(b);
    } else for (const { l, t, r, b } of boxes) frame.fillRect(l, t, r - l, b - t);
    for (const r of layout?.extraFrame ?? []) this.solidRect(r, 'frame');
    const [fx, fy, fw, fh] = parts.finishWall ?? [0, -100, 0, 0];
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
    // On a phone it stands between the arrows and the jump button; without them, in the middle.
    if (!IS_MOBILE) {
      const [number, word] = title;
      const shift = OX - (number.x - number.width + word.x + word.width) / 2;
      for (const o of title) o.x += shift;
    }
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
    // PicksWood: a small plank (at 1.5) with two little spikes (PeakV at 0.3 in it), hidden until
    // the boy lands on it, unless it is locked.
    for (const p of layout.picksWoods ?? []) {
      // The spikes first: drawn behind the plank, which hides their bases.
      const spikes = [-0.1, 0.09].map((dx) => new Spike(this, OX, OY, { x: p.x + dx * 1.5, y: p.y + 0.15 * 1.5, angle: 90, scale: 0.45 }));
      const [name, wp] = prefab(p.wood, p.x, p.y);
      addWood(this, OX, OY, name, wp);
      const [w, h, bx = 0, by = 0] = wp.body ?? [0, 0];
      const body = this.solidRect([p.x + bx * 1.5, p.y + by * 1.5, w * 1.5, h * 1.5]);
      for (const s of spikes) {
        s.setShown(false);
        this.hazards.push(s);
      }
      if (!p.locked) this.picks.push({ body, spikes });
    }

    for (const { group, wood } of layout.hiddenWoods ?? []) this.hidden.push({ group, show: this.addHiddenWood(wood) });
    this.slides = (layout.slidingWoods ?? []).map((s) => this.addSlidingWood(s));
    this.toggles = (layout.toggleWoods ?? []).map((t) => this.addToggleWood(t.wood, !t.hidden));

    // Levers behind the woods as well: the plate sits inside the wall it is fixed to.
    for (const p of layout.switchers ?? []) this.switchers.push(new Switcher(this, OX, OY, p, () => this.runAction(p.action)));

    // Lasers behind the woods too: the emitter sits inside the plank or step it is fixed to.
    for (const p of layout.lasers ?? []) {
      const l = new Laser(this, OX, OY, p);
      this.lasers.push(l);
      this.hazards.push(l);
    }

    for (const [name, p] of layout.branches ?? []) addBranch(this, OX, OY, name, p);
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

    this.seesaws = (layout.seesaws ?? []).map((p) => new Seesaw(this, OX, OY, p));
    for (const p of layout.crates ?? []) this.crates.push(new Crate(this, OX, OY, p));
    this.mirrors = (layout.mirrors ?? []).map((p) => new Mirror(this, OX, OY, p));
    for (const c of this.crates) if (c.placement.mirror) this.mirrors.push(new Mirror(this, OX, OY, c));
    this.receivers = (layout.receivers ?? []).map((p) => new Receiver(this, OX, OY, p, () => this.runAction(p.action)));
    this.beams = (layout.beams ?? []).map((p) => new Beam(this, OX, OY, p));
    this.hazards.push(...this.beams);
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
    this.scales = (layout.scales ?? []).map((p) => new Scales(this, OX, OY, p));
    this.boosters = (layout.boosters ?? []).map((p) => new Booster(this, OX, OY, p));
    if (layout.bouncing) this.watchBouncing(layout.bouncing);
    this.teleports = (layout.teleports ?? []).map((p) => new Teleport(this, OX, OY, p));
    (layout.teleports ?? []).forEach((p, i) => (this.teleports[i].target = (p.target === undefined ? undefined : this.teleports[p.target])));
    for (const t of this.teleports) {
      if (!t.cloner) continue;
      t.target?.markClonerTarget();
      t.onClone = (at, box) => (box ? this.cloneBox(at, box) : this.cloneBoy(at));
    }

    if (layout.sideDoor) this.sideDoor = new Door(this, OX, OY, layout.sideDoor.x, layout.sideDoor.y);
    if (layout.door) {
      this.door = new Door(this, OX, OY, layout.door.x, layout.door.y);
      this.doorNeedsAllButtons = !!layout.door.allButtons;
    }

    for (const b of layout.buttons ?? []) {
      const button = new FloorButton(this, OX, OY, b.x, b.y, (btn) => this.runAction(b.action, btn), () => this.keys.some((k) => !k.picked), b.flip);
      this.buttons.push(button);
      this.buttonNoBoy.push(!!b.noBoy);
    }

    this.buttonOrder = (layout.buttonOrder ?? []).map((i) => this.buttons[i]);

    // Keys over the woods and door (sorting order 4).
    for (const k of layout.keys ?? []) this.keys.push(new Key(this, OX, OY, k.x, k.y));
    this.carryKeys = (layout.carryKeys ?? []).map((p) => new CarryKey(this, OX, OY, p));
    this.looseKeys = (layout.looseKeys ?? []).map((p) => new LooseKey(this, OX, OY, p));
    this.arrowGuns = (layout.arrowGuns ?? []).map((p) => new ArrowGun(this, OX, OY, p));
    this.hiddingWoods = (layout.hiddingWoods ?? []).map((p) => new HiddingWood(this, OX, OY, p));
    (layout.hiddingWoods ?? []).forEach((p, i) => (this.hiddingWoods[i].next = p.next === undefined ? undefined : this.hiddingWoods[p.next]));
    (layout.floating ?? []).forEach((p, i) => {
      if (!p.key) return;
      const key = new Key(this, OX, OY, p.x + p.key.dx, p.y + p.key.dy);
      this.keys.push(key);
      this.decks[i].riders.push(key);
    });

    this.cracked = (layout.cracked ?? []).map((p) => new CrackedWall(this, OX, OY, p, () => p.action && this.runAction(p.action)));
    this.fans = (layout.fans ?? []).map((p) => new Fan(this, OX, OY, p));
    this.bombs = (layout.bombs ?? []).map(
      (p) => new Bomb(this, OX, OY, p, { boys: () => this.boys, walls: () => this.cracked, boxes: () => this.crates, bombs: () => this.bombs, kill: (b) => this.die(b) }),
    );
    this.ropes = (layout.ropes ?? []).map((p) => new Rope(this, OX, OY, p));
    if (this.fans.length) for (const r of this.ropes) r.windAt = (x, y) => this.fans.reduce((s, f) => s + f.pushAt(x, y), 0);

    this.boy = new Boy(this, OX, OY, layout.boy.x, layout.boy.y, layout.boy.walkIn ?? true);
    if (layout.boyTune) this.boy.tune(layout.boyTune);
    if (layout.multiJump) this.boy.multiJump = true;
    // Level38: the whole level seen upside down (the controls stay as they are).
    this.cameras.main.setRotation(layout.upsideDown ? Math.PI : 0);
    if (layout.zoom) {
      this.zoomed = true;
      this.cameras.main.setZoom(layout.zoom).startFollow(this.boy.sprite, true);
    }
    this.boys = [
      this.boy,
      ...(layout.moreBoys ?? []).map((p) => {
        const b = new Boy(this, OX, OY, p.x, p.y, false);
        if (p.antigravity) b.toggleGravity();
        if (p.independent) this.independent.add(b);
        return b;
      }),
    ];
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

  /** A solid piece a level script shows and hides (GameObject.SetActive). */
  private addToggleWood([name, p]: [WoodName, WoodPlacement], shown: boolean) {
    const image = addWood(this, OX, OY, name, p);
    const [w, h, ox = 0, oy = 0] = p.body ?? [0, 0];
    const [sx, sy] = (p.scale ?? [1, 1]).map(Math.abs);
    const body = this.solidRect([p.x + ox * sx, p.y + oy * sy, w * sx, h * sy]);
    const set = (on: boolean) => {
      image.setVisible(on);
      body.collisionFilter.mask = on ? 0xffffffff : 0;
    };
    set(shown);
    return { set, get visible() { return image.visible; } };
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

  /** The panels of the level's joysticks, always in this order (recordings go by it). */
  private get panels(): JoystickPanel[] {
    return [this.magnet?.controls, ...this.boosters.map((b) => b.controls)].filter((p) => !!p);
  }

  private get api(): LevelApi {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const scene = this;
    return {
      scene: this,
      lasers: this.lasers,
      beams: this.beams,
      mirrors: this.mirrors,
      fans: this.fans,
      ropes: this.ropes,
      addKey: (x, y) => {
        const k = new Key(this, OX, OY, x, y);
        this.keys.push(k);
        return k;
      },
      removeKey: (k) => {
        k.image.destroy();
        this.keys = this.keys.filter((o) => o !== k);
      },
      arrowGuns: this.arrowGuns,
      restart: () => {
        if (this.finished || this.dying) return;
        this.scene.restart({ level: this.level });
      },
      get over() {
        return scene.finished || scene.dying;
      },
      shurikens: this.shurikens,
      addShuriken: (p) => {
        const s = new Shuriken(this, OX, OY, p);
        this.shurikens.push(s);
        this.hazards.push(s);
        return s;
      },
      removeShuriken: (s) => {
        s.image.destroy();
        this.shurikens = this.shurikens.filter((o) => o !== s);
        this.hazards = this.hazards.filter((o) => o !== s);
      },
      boys: this.boys,
      carryKeys: this.carryKeys,
      pickPut: () => this.pickPut(),
      magnet: this.magnet,
      spikes: this.spikes,
      crates: this.crates,
      get scales() {
        return scene.scales;
      },
      get controls() {
        return scene.controls;
      },
      boy: this.boy,
      toggleGravity: () => this.toggleGravity(),
      openDoor: () => this.door?.open(),
      openSideDoor: () => this.sideDoor?.open(),
      decks: this.decks, slides: this.slides, toggles: this.toggles, teleports: this.teleports, switchers: this.switchers, buttons: this.buttons, keys: this.keys };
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

  /** The boy reached the finish wall: GameManager.NextLevel. */
  private finish() {
    if (this.finished) return;
    this.finished = true;
    for (const b of this.boys) b.freeze();
    playSound('finish');
    if (import.meta.env.DEV && !this.run.demo) void saveRecording(levelName(this.level), this.run.recording, this.run.spoiled);
    markPassed(this.level);
    const next = this.level + 1;
    // Skipped, if he had not passed it before; no longer, once he has done it himself.
    const name = levelName(this.level);
    const others = prefs.skipped.filter((n) => n !== name);
    if (!this.run.demo) prefs.skipped = others;
    else if (next > prefs.reachedLevel) prefs.skipped = [...others, name];
    if (next > prefs.reachedLevel) prefs.reachedLevel = next;
    this.time.delayedCall(400, () => {
      if (next > TOTAL_LEVELS) this.scene.start('Ending');
      else this.scene.restart({ level: next });
    });
  }

  /** The skip icon: the level starts over and the boy plays it to the end by himself; then the next one opens. */
  private async skip() {
    const { run } = this;
    if (this.finished || this.dying) return;
    const replay = await loadReplay(levelName(this.level)).catch(() => undefined);
    // The player may have died, won or left while it was loading.
    if (replay && this.run === run && !this.finished && !this.dying && this.scene.isActive()) this.scene.restart({ level: this.level, replay });
  }

  private pauseGame() {
    this.controls.releaseAll();
    this.scene.pause('Controls');
    this.scene.launch('Pause', { level: this.level });
    this.scene.pause();
  }
}
