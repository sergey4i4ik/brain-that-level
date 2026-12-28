import Phaser from 'phaser';
import { setWalkingSound, startMusic } from '../audio';
import { t } from '../i18n';
import { drawPose, FEET, FRAME, type Key, PAD, type Pose, sample, SIDE, STANDING, walkPose } from '../objects/boyRig';
import { label, onAnyConfirm, UIScene } from '../ui';
import { needs } from './WarmupScene';

/*
 * The end of the game, after the last level: he went out of it on the right, so he comes in here
 * from the left, out in the open at last, walks to the end of the land, sits down there and looks
 * at the brain, which is the moon. New in the port. Everything is worked out from the scene's
 * time, so a new screen size draws it again at the same moment. A tap goes to the menu,
 * but only when all of it has been seen.
 * Canvas units from the screen's centre, except where noted.
 */

/** The land's top edge, and where it ends. */
const GROUND = 230;
const CLIFF = -112;
const MOON = { x: 730, y: -285, w: 600, h: 514, glow: 470 };
const STARS = { count: 150, twinkling: 26, bottom: 160 };
const WORD = { size: 205, room: 800 };
/** Distances from the end of the land. */
const TREE = { x: -935, height: 92, width: 24 };
const GRASS = [
  { key: 'wood-grass-1', x: -690, w: 80, h: 90 },
  { key: 'wood-grass-2', x: -400, w: 74, h: 61 },
  { key: 'wood-grass-1', x: -118, w: 56, h: 63 },
];

/** His size (canvas px per frame unit), and texture pixels per frame unit. */
const BOY_SCALE = 2.5;
const RES = 4.5;
const BOY_TEXTURE = 'ending-boy';
/** He sits this far from the end; walking: px/s, and how fast his legs go against the level's walk. */
const SEAT = -13;
const WALK = { speed: 330, pace: 0.82 };
/** How far his picture goes down when he sits (frame units): from his soles to his seat. */
const SIT_DROP = FEET - 79.5;

// The moments, s. He walks from START; the rest is counted from his stop at the edge.
const FADE_IN = 1.2;
const START = 0.9;
const SIT = { from: 1.3, to: 2.2 };
const WORD_IN = { from: 2.9, to: 4.9 };

const LOOK: Partial<Pose> = { hy: 28, ey: 23.6, tilt: -1.4 };
const SEATED: Partial<Pose> = { ...LOOK, armL: [-22, -10], armR: [14, 30], legL: [78, 6], legR: [88, 16] };
const SETTLE: Key[] = [
  [0, {}],
  [0.6, LOOK],
  [SIT.from, LOOK],
  [SIT.from + 0.35, { ...LOOK, ey: 30, tilt: 0.5, armL: [-30, -22], armR: [26, 34], legL: [48, -30], legR: [54, -26] }],
  [SIT.to, SEATED],
];
const BLINK = { every: 3.7, for: 0.18 };

/** The same "random" numbers every time, so that nothing moves on a redraw. */
function randoms(seed: number) {
  return (a: number, b: number) => {
    seed = (seed * 16807) % 2147483647;
    return a + ((b - a) * seed) / 2147483647;
  };
}

/** 0 before from, 1 after to, eased between. */
const ease = (time: number, { from, to }: { from: number; to: number }) => Phaser.Math.Easing.Sine.InOut(Phaser.Math.Clamp((time - from) / (to - from), 0, 1));

export class EndingScene extends UIScene {
  private elapsed = 0;
  private leaving = false;
  /** All of it has been seen: he sits, the words are there. */
  private played = false;
  private boy?: Phaser.GameObjects.Image;
  private word?: Phaser.GameObjects.Text;
  private dark?: Phaser.GameObjects.Rectangle;
  private stars: { dot: Phaser.GameObjects.Arc; alpha: number; rate: number; phase: number }[] = [];

  constructor() {
    super('Ending');
  }

  init() {
    this.elapsed = 0;
    this.leaving = false;
    this.played = false;
  }

  preload() {
    needs(this, 'menu'); // the brain and the grass
  }

  create() {
    super.create();
    startMusic();
    this.input.on('pointerup', () => this.leave());
    onAnyConfirm(this, () => this.leave());
    this.events.once('shutdown', () => setWalkingSound(false));
  }

  protected build() {
    const { width: w, height: h } = this.scale;
    const cx = w / 2;
    const cy = h / 2;
    const end = cx + CLIFF;
    const ground = cy + GROUND;
    const { add } = this;
    const random = randoms(7);

    add.image(0, 0, this.paint('ending-sky', w, h, (ctx) => paintSky(ctx, w, h, cx, cy, random))).setOrigin(0);
    this.stars = Array.from({ length: STARS.twinkling }, () => ({
      dot: add.circle(random(0, w), random(0, cy + STARS.bottom), random(2, 4), 0xffffff),
      alpha: random(0.5, 1),
      rate: random(0.8, 2.2),
      phase: random(0, 6),
    }));
    add.image(cx + MOON.x, cy + MOON.y, this.paint('ending-glow', 512, 512, paintGlow)).setDisplaySize(MOON.glow * 2, MOON.glow * 2);
    add.image(cx + MOON.x, cy + MOON.y, 'menu-brain').setDisplaySize(MOON.w, MOON.h);
    add.image(0, 0, this.paint('ending-land', w, h, (ctx) => paintLand(ctx, w, h, end, ground, random))).setOrigin(0);
    for (const g of GRASS) add.image(end + g.x, ground + 5, g.key).setOrigin(0.5, 1).setDisplaySize(g.w, g.h);

    // In the middle of the sky over the land.
    this.word = label(this, end / 2, ground / 2, t('theEnd'), WORD.size);
    this.word.setScale(Math.min(1, WORD.room / this.word.width));

    const texture = this.paint(BOY_TEXTURE, (FRAME.w + PAD * 2) * RES, (FRAME.h + PAD * 2) * RES, () => {});
    this.boy = add
      .image(0, 0, texture)
      .setOrigin((PAD + STANDING.bx) / (FRAME.w + PAD * 2), (PAD + FEET) / (FRAME.h + PAD * 2))
      .setScale(BOY_SCALE / RES);
    this.dark = add.rectangle(0, 0, w, h, 0x000000).setOrigin(0);
    this.show();
  }

  update(_time: number, delta: number) {
    this.elapsed += Math.min(delta, 100) / 1000;
    this.show();
  }

  /** Draws the moment this.elapsed. */
  private show() {
    if (!this.boy || !this.word || !this.dark) return;
    const time = this.elapsed;
    const seat = this.scale.width / 2 + CLIFF + SEAT;
    const from = -FRAME.w * BOY_SCALE;
    const x = Math.min(from + Math.max(0, time - START) * WALK.speed, seat);
    const walking = time > START && x < seat;
    /** Since he stopped at the edge. */
    const there = time - START - (seat - from) / WALK.speed;
    this.played = there >= WORD_IN.to;

    let pose: Pose;
    if (there < 0) pose = walkPose((time - START) * WALK.pace);
    else {
      pose = { ...sample(SIDE, SETTLE, there) };
      const sat = Phaser.Math.Clamp(there - SIT.to, 0, 1);
      // Breathes, dangles his legs, blinks.
      const breath = 0.35 * Math.sin(there * 1.9);
      pose.hy += breath;
      pose.ey += breath;
      const swing = (phase: number) => sat * 9 * Math.sin(there * 2.1 + phase);
      pose.legL = [pose.legL[0], pose.legL[1] + swing(0)];
      pose.legR = [pose.legR[0], pose.legR[1] + swing(2.4)];
      const b = (there % BLINK.every) / BLINK.for;
      if (b < 1) pose.blink = Math.min(1, 2 * Math.sin(b * Math.PI));
    }
    this.boy.setPosition(x, this.scale.height / 2 + GROUND + 4 + SIT_DROP * BOY_SCALE * ease(there, SIT));
    this.drawBoy(pose);
    setWalkingSound(walking && !this.leaving);

    this.word.setAlpha(0.95 * ease(there, WORD_IN));
    if (!this.leaving) this.dark.setAlpha(1 - ease(time, { from: 0, to: FADE_IN }));
    for (const s of this.stars) s.dot.setAlpha(s.alpha * (0.6 + 0.4 * Math.sin(time * s.rate + s.phase)));
  }

  private drawBoy(pose: Pose) {
    const texture = this.textures.get(BOY_TEXTURE) as Phaser.Textures.CanvasTexture;
    const ctx = texture.getContext();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, texture.width, texture.height);
    ctx.setTransform(RES, 0, 0, RES, PAD * RES, PAD * RES);
    drawPose(ctx, pose);
    texture.refresh();
  }

  /** A texture drawn in code, made anew for this screen size. */
  private paint(key: string, w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
    if (this.textures.exists(key)) this.textures.remove(key);
    const texture = this.textures.createCanvas(key, Math.ceil(w), Math.ceil(h))!;
    draw(texture.getContext());
    texture.refresh();
    return key;
  }

  /** Sinks into the dark, then the menu. Not before the end has played through: a stray tap must not cut it. */
  private leave() {
    if (this.leaving || !this.played) return;
    this.leaving = true;
    this.tweens.add({ targets: this.dark, alpha: 1, duration: 500, onComplete: () => this.scene.start('Menu') });
  }

  protected rebuild() {
    // The fade to the menu is a tween, which the redraw stops: it starts over.
    this.leaving = false;
    super.rebuild();
  }
}

type Random = ReturnType<typeof randoms>;

function paintSky(ctx: CanvasRenderingContext2D, w: number, h: number, cx: number, cy: number, random: Random) {
  const x = cx + MOON.x;
  const y = cy + MOON.y;
  const sky = ctx.createRadialGradient(x, y, 60, x, y, 1750);
  // Many small steps along a curve: a few far ones would show as rings.
  for (let i = 0; i <= 32; i++) {
    const v = Math.round(12 + 134 * Math.exp((-2.7 * i) / 32));
    sky.addColorStop(i / 32, `rgb(${v},${v},${v + 4})`);
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < STARS.count; i++) {
    ctx.fillStyle = `rgba(255,255,255,${random(0.2, 0.75)})`;
    ctx.beginPath();
    ctx.arc(random(0, w), random(0, cy + STARS.bottom), random(1, 3), 0, Math.PI * 2);
    ctx.fill();
  }
  // Two rows of far hills: [part of the screen's width, height from its centre].
  const hills = (color: string, points: [number, number][]) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, cy + points[0][1]);
    points.slice(1).forEach(([px, py], i) => {
      const [qx, qy] = points[i];
      const middle = ((px + qx) / 2) * w;
      ctx.bezierCurveTo(middle, cy + qy, middle, cy + py, px * w, cy + py);
    });
    ctx.lineTo(w, h);
    ctx.fill();
  };
  hills('#3f3f44', [[0, 260], [0.19, 150], [0.4, 310], [0.62, 200], [0.82, 320], [1, 160]]);
  hills('#1f1f22', [[0, 340], [0.27, 360], [0.51, 290], [0.73, 390], [1, 280]]);
}

function paintGlow(ctx: CanvasRenderingContext2D) {
  const glow = ctx.createRadialGradient(256, 256, 0, 256, 256, 256);
  for (let i = 0; i <= 32; i++) glow.addColorStop(i / 32, `rgba(255,255,255,${0.6 * (1 - i / 32) ** 2})`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 512, 512);
}

/** The land he walks on, broken off at `end`, with a bare tree. */
function paintLand(ctx: CanvasRenderingContext2D, _w: number, h: number, end: number, ground: number, random: Random) {
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, ground);
  for (let x = random(28, 60); x < end - 60; x += random(28, 60)) ctx.lineTo(x, ground + random(-3, 5));
  ctx.lineTo(end - 40, ground + 1);
  for (const [dx, dy] of [[0, 1], [7, 20], [-30, 65], [-15, 100], [-85, 155], [-70, 195], [-165, 240], [-155, 330]]) ctx.lineTo(end + dx, ground + dy);
  ctx.lineTo(end - 230, h);
  ctx.fill();

  ctx.strokeStyle = '#000';
  ctx.lineCap = 'round';
  const branch = (x: number, y: number, angle: number, length: number, width: number) => {
    if (width < 1.6) return;
    for (let i = 0; i < 5; i++) {
      angle += random(-0.13, 0.13);
      const nx = x + (Math.cos(angle) * length) / 5;
      const ny = y + (Math.sin(angle) * length) / 5;
      ctx.lineWidth = width * (1 - i * 0.07);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(nx, ny);
      ctx.stroke();
      [x, y] = [nx, ny];
    }
    branch(x, y, angle - random(0.3, 0.6), length * 0.74, width * 0.64);
    branch(x, y, angle + random(0.25, 0.6), length * 0.68, width * 0.56);
  };
  branch(end + TREE.x, ground + 8, -1.45, TREE.height, TREE.width);
}
