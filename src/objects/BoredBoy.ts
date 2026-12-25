import Phaser from 'phaser';
import { drawPose, FEET, FRAME, type Key, PAD, type Pose, sample, STANDING } from './boyRig';

/*
 * The boy of the main menu: the game's own boy (boyRig.ts), large, standing about and bored. He
 * is posed and drawn live rather than from the 'boy' sheet, which is too small for this size and
 * has none of these moves.
 */

const TEXTURE = 'bored-boy';
/** Texture pixels per frame unit. */
const RES = 4.5;

// Head turned: the far eye narrower and nearer the edge, as in the game's side view.
const LEFT: Partial<Pose> = { hx: 32.6, shade: 0.4, eLx: 17.6, eLw: 8.6, eLh: 11.6, eRx: 30.4, eRw: 13.2, eRh: 13 };
const RIGHT: Partial<Pose> = { hx: 35.4, shade: 0.72, eLx: 37.6, eLw: 13.2, eLh: 13, eRx: 50.4, eRw: 8.6, eRh: 11.6 };
const UP: Partial<Pose> = { hy: 27.4, ey: 20.8, eLx: 25.4, eRx: 43.4, eLw: 13.6, eRw: 13.6, eLh: 11.8, eRh: 11.8 };
const DOWN: Partial<Pose> = { hy: 29.6, ey: 35, eLw: 14.6, eRw: 14.6, eLh: 12.8, eRh: 12.8 };

/** Things he does, each from standing still and back (times in s). */
const ACTS: Key[][] = [
  // Looks left, then right.
  [[0, {}], [0.35, LEFT], [1.5, LEFT], [2.0, RIGHT], [3.2, RIGHT], [3.6, {}]],
  // Looks up at the lamp.
  [[0, {}], [0.4, UP], [2.2, UP], [2.6, {}]],
  // Sighs: shoulders up, then a slump, looking at his feet.
  [
    [0, {}],
    [0.6, { hy: 27.6, ey: 28.6, bt: 47, sy: 51.6, armL: [-5, 0], armR: [5, 0] }],
    [1.2, { ...DOWN, bt: 48.8, sy: 54.4 }],
    [2.4, { ...DOWN, bt: 48.8, sy: 54.4 }],
    [2.9, {}],
  ],
  // Taps his foot, looking aside.
  [
    [0, {}],
    [0.35, RIGHT],
    ...[0.6, 1.0, 1.4, 1.8].flatMap((t): Key[] => [
      [t, RIGHT],
      [t + 0.14, { ...RIGHT, legR: [20, 26] }],
      [t + 0.26, RIGHT],
    ]),
    [2.4, RIGHT],
    [2.8, {}],
  ],
  // Scratches his head, eyes up.
  [
    [0, {}],
    [0.4, { ...UP, armR: [108, -170] }],
    ...[0.5, 0.8, 1.1, 1.4].flatMap((t): Key[] => [
      [t, { ...UP, armR: [100, -160] }],
      [t + 0.15, { ...UP, armR: [118, -178] }],
    ]),
    [1.7, { ...UP, armR: [108, -170] }],
    [2.1, {}],
  ],
];
/** Rest between two acts, blinks and breathing (s). */
const REST = [0.9, 2.2] as const;
const BLINK_EVERY = [2, 4.5] as const;
const BLINK = 0.18;
const BREATH = { period: 3.2, rise: 0.35 };

const between = ([a, b]: readonly [number, number]) => a + Math.random() * (b - a);

export class BoredBoy {
  readonly image: Phaser.GameObjects.Image;
  private readonly texture: Phaser.Textures.CanvasTexture;
  private time = 0;
  private act = -1;
  /** Time into the act; negative while resting before it. */
  private actTime = -1;
  private nextBlink = 1.2;

  /** (x, y): between his feet, on the ground; scale: canvas px per frame unit. */
  constructor(scene: Phaser.Scene, x: number, y: number, scale: number) {
    const w = (FRAME.w + PAD * 2) * RES;
    const h = (FRAME.h + PAD * 2) * RES;
    const { textures } = scene;
    this.texture = textures.exists(TEXTURE)
      ? (textures.get(TEXTURE) as Phaser.Textures.CanvasTexture)
      : textures.createCanvas(TEXTURE, w, h)!;
    this.image = scene.add
      .image(x, y, TEXTURE)
      .setOrigin((PAD + STANDING.bx) / (FRAME.w + PAD * 2), (PAD + FEET) / (FRAME.h + PAD * 2))
      .setScale(scale / RES);
    this.pickAct();
    this.draw();
  }

  update(dt: number) {
    this.time += dt;
    this.actTime += dt;
    const keys = ACTS[this.act];
    if (this.actTime > keys[keys.length - 1][0]) this.pickAct();
    if (this.time > this.nextBlink + BLINK) this.nextBlink = this.time + between(BLINK_EVERY);
    this.draw();
  }

  /** The next thing to do, never the same twice running. He starts by looking around. */
  private pickAct() {
    if (this.act < 0) this.act = 0;
    else this.act = (this.act + 1 + Math.floor(Math.random() * (ACTS.length - 1))) % ACTS.length;
    this.actTime = -between(REST);
  }

  private draw() {
    const pose = { ...sample(STANDING, ACTS[this.act], this.actTime) };
    const breath = BREATH.rise * Math.sin((this.time / BREATH.period) * Math.PI * 2);
    pose.hy += breath;
    pose.ey += breath;
    pose.bt += breath;
    pose.sy += breath;
    const b = (this.time - this.nextBlink) / BLINK;
    if (b > 0 && b < 1) pose.blink = Math.min(1, 2 * Math.sin(b * Math.PI));

    const ctx = this.texture.getContext();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.texture.width, this.texture.height);
    ctx.setTransform(RES, 0, 0, RES, PAD * RES, PAD * RES);
    drawPose(ctx, pose);
    this.texture.refresh();
  }
}
