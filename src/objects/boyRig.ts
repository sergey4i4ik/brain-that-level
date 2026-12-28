import Phaser from 'phaser';

/*
 * The boy, drawn in code from a few shapes and animated by posing them, in the style of the
 * redrawn idle frame: a nearly round shaded head with egg-shaped
 * eyes, a black body, arms and legs.
 *
 * Coordinates are those of the original 65 x 90 px frames (1 unit = 0.01 world units, y down).
 * Every frame of every clip is drawn once into one canvas texture ('boy'), padded so raised
 * arms can go past the original frame.
 *
 * The clips follow Boy.controller: a 2D blend tree on (x = walking direction, y = rising 1 /
 * falling -1 / on the ground 0) picking idle, walk, jump, down, walk_jump and walk_down, each
 * started from its first frame when the pair changes. The non-looping ones hold their last
 * frame. Timings are those of the Unity clips (60 fps).
 */

export const FRAME = { w: 65, h: 90 };
/** Spare room around the original frame, in frame units. */
export const PAD = 12;
/** Texture pixels per frame unit. */
export const TEX_SCALE = 2;

export type ClipName = 'idle' | 'walk' | 'jump' | 'down' | 'walkJump' | 'walkDown' | 'hang';

/** [upper, lower] limb angles in degrees from straight down, positive towards +x. */
type Limb = [number, number];

export interface Pose {
  /** Head centre. */
  hx: number;
  hy: number;
  /** Shading highlight across the head (0..1 of its width): moves to the front on turning. */
  shade: number;
  /** Eyes: centre x, width, height each; shared vertical position (gaze up / down). */
  eLx: number;
  eLw: number;
  eLh: number;
  eRx: number;
  eRw: number;
  eRh: number;
  ey: number;
  /** Extra drop of the right eye (the far one in profile): up -, down +, for a tilted gaze. */
  tilt: number;
  /** 0 open .. 1 shut. */
  blink: number;
  /** Body: centre x, width, top and bottom. */
  bx: number;
  bw: number;
  bt: number;
  bb: number;
  /** Shoulder joints (x; the y is shared) and how far in they grow out of the body. */
  sLx: number;
  sRx: number;
  sy: number;
  /** Hip joints (x), at the bottom of the body. */
  hipL: number;
  hipR: number;
  armL: Limb;
  armR: Limb;
  legL: Limb;
  legR: Limb;
}

// Limb sizes: arms 3.2 wide, legs 3.6, as in idle.svg.
const ARM = { w: 3.2, upper: 9.5, lower: 10 };
/** Rounding of the elbow, and how far along the arm from it the rounding may start. */
const ELBOW = { radius: 2.5, reach: 5 };
const LEG = { w: 3.6, upper: 7, lower: 7 };
const HEAD = { rx: 23.2, ry: 22.7, stroke: 2.6 };
const EYE_STROKE = 1.6;

/** Standing, facing the player: matches idle.svg. */
export const FRONT: Pose = {
  hx: 32.5,
  hy: 28.5,
  shade: 0.6,
  eLx: 24.3,
  eLw: 15.8,
  eLh: 14.2,
  eRx: 44.6,
  eRw: 15.8,
  eRh: 14.2,
  ey: 29.8,
  tilt: 0,
  blink: 0,
  bx: 34,
  bw: 15.6,
  bt: 48,
  bb: 78.6,
  sLx: 23.2,
  sRx: 44.8,
  sy: 53,
  hipL: 28,
  hipR: 40,
  armL: [0, 0],
  armR: [0, 0],
  legL: [0, 0],
  legR: [0, 0],
};

/** Standing for a large picture (menu, splash): the head right over the body. */
export const STANDING: Pose = { ...FRONT, hx: 34 };
/** His soles, in frame units from the top. */
export const FEET = 91.6;

/** Facing right (the picture is mirrored for left): head and eyes turned, a narrower body. */
export const SIDE: Pose = {
  ...FRONT,
  hx: 35,
  shade: 0.72,
  eLx: 38.2,
  eLw: 12.6,
  eLh: 12.4,
  eRx: 50.6,
  eRw: 6.8,
  eRh: 10.2,
  ey: 28.2,
  bx: 34,
  bw: 13,
  sLx: 25.4,
  sRx: 42.6,
  hipL: 32.4,
  hipR: 35.6,
};

export type Key = [time: number, pose: Partial<Pose>];

// ---- Pose maths ------------------------------------------------------------------------

function lerpPose(a: Pose, b: Pose, t: number): Pose {
  const out = { ...a };
  for (const k of Object.keys(a) as (keyof Pose)[]) {
    const va = a[k];
    const vb = b[k];
    if (Array.isArray(va) && Array.isArray(vb)) (out[k] as Limb) = [va[0] + (vb[0] - va[0]) * t, va[1] + (vb[1] - va[1]) * t];
    else (out[k] as number) = (va as number) + ((vb as number) - (va as number)) * t;
  }
  return out;
}

const smooth = (t: number) => t * t * (3 - 2 * t);

/** Pose at time t from keyframes (each a change on top of base), eased between keys. */
export function sample(base: Pose, keys: Key[], t: number): Pose {
  const poses = keys.map(([time, p]) => [time, { ...base, ...p }] as const);
  if (t <= poses[0][0]) return poses[0][1];
  for (let i = 1; i < poses.length; i++) {
    const [t1, p1] = poses[i];
    const [t0, p0] = poses[i - 1];
    if (t <= t1) return lerpPose(p0, p1, smooth((t - t0) / (t1 - t0)));
  }
  return poses[poses.length - 1][1];
}

// ---- Clips -----------------------------------------------------------------------------

const F = 1 / 60;

// Idle (idle.anim, 6.42 s): stands 3 s, blinks (0.2 s), stands, then flicks the right hand to
// the hip and back (6.0-6.4 s).
const BLINK: Key[] = [
  [0, {}],
  [0.07, { blink: 1 }],
  [0.12, { blink: 1 }],
  [0.2, {}],
];
const HIP: Key[] = [
  [0, {}],
  [0.17, { armR: [38, -42] }],
  [0.23, { armR: [38, -42] }],
  [0.4, {}],
];

// Jump (jump.anim, 0.22 s): arms swing up beside the head, legs tuck, eyes look up.
const JUMP: Key[] = [
  [0, {}],
  [0.05, { armL: [-30, 25], armR: [30, -25], ey: 27.5 }],
  [0.11, { armL: [-80, 120], armR: [80, -120], legL: [-8, 10], legR: [8, -10], ey: 23.5, hy: 28, eLw: 14.4, eRw: 14.4, eLh: 12.6, eRh: 12.6 }],
  [0.2, { armL: [-112, 165], armR: [112, -165], legL: [-18, 22], legR: [18, -22], ey: 20.6, hy: 27.6, eLx: 25.2, eRx: 43.6, eLw: 13.2, eRw: 13.2, eLh: 11.4, eRh: 11.4 }],
];

// Falling (down.anim, 0.33 s): arms rise out like wings, legs bend up, eyes look down.
const DOWN: Key[] = [
  [0, {}],
  [0.12, { armL: [-50, -10], armR: [50, 10], legL: [8, -10], legR: [-8, 10], ey: 31 }],
  [0.32, { armL: [-100, -12], armR: [100, 12], legL: [18, -62], legR: [-18, 62], ey: 34.4, hy: 29, eLw: 14.6, eRw: 14.6, eLh: 12.8, eRh: 12.8 }],
];

// Walking (walk.anim, 0.5 s loop): a full stride, legs swinging with the knee bending on the
// way forward, arms swinging against the legs, a slight bob.
export function walkPose(t: number): Pose {
  const a = (t / 0.5) * Math.PI * 2;
  const leg = (ph: number): Limb => {
    const thigh = 26 * Math.sin(ph);
    const bend = 52 * Math.max(0, Math.cos(ph)) ** 1.5;
    return [thigh, thigh - bend];
  };
  const arm = (ph: number): Limb => {
    const up = -14 * Math.sin(ph);
    return [up, up + 10 + 10 * Math.max(0, -Math.sin(ph))];
  };
  const bob = -0.9 * Math.cos(2 * a) + 0.4;
  return {
    ...SIDE,
    hy: SIDE.hy + bob,
    ey: SIDE.ey + bob,
    bt: SIDE.bt + bob,
    bb: SIDE.bb + bob,
    sy: SIDE.sy + bob,
    legL: leg(a),
    legR: leg(a + Math.PI),
    armL: arm(a),
    armR: arm(a + Math.PI),
  };
}

// In the air while walking (walk_jump.anim 0.42 s; walk_down.anim 0.25 s), facing right.
const WALK_JUMP: Key[] = [
  [0, { armL: [-15, 5], armR: [20, 40] }],
  [0.15, { armL: [-25, -10], armR: [60, 100], legL: [20, -20], legR: [-15, -45], ey: 25.4, tilt: -1.4, eLx: 39.2 }],
  [0.4, { armL: [-28, -12], armR: [92, 145], legL: [30, -10], legR: [-12, -60], ey: 22.8, tilt: -2.8, hy: 27.8, eLx: 40, eRx: 51, eLw: 11.4, eLh: 11.2, eRw: 6, eRh: 9 }],
];
const WALK_DOWN: Key[] = [
  [0, { armL: [-12, 0], armR: [12, 20] }],
  [0.23, { armL: [-14, 4], armR: [16, -6], legL: [14, -30], legR: [-6, -50], ey: 32.4, tilt: 2.8, hy: 29, eLx: 39.6, eRx: 51, eLw: 11.8, eLh: 11.4, eRw: 6.2, eRh: 9.4 }],
];

/** Angles of a limb of two segments from root that ends at the target, bending downwards. */
function reach(rx: number, ry: number, tx: number, ty: number, { upper, lower }: { upper: number; lower: number }, bend: 1 | -1): Limb {
  const deg = 180 / Math.PI;
  const d = Math.min(Math.hypot(tx - rx, ty - ry), upper + lower - 0.01);
  const to = Math.atan2(tx - rx, ty - ry);
  const a = to + bend * Math.acos((upper * upper + d * d - lower * lower) / (2 * upper * d));
  const kx = rx + Math.sin(a) * upper;
  const ky = ry + Math.cos(a) * upper;
  return [a * deg, Math.atan2(tx - kx, ty - ky) * deg];
}

// Holding a rope in front of him (at x 60), facing right: one hand over the other, the legs drawn
// up towards it and swaying a little. New in the port; Boy.ROPE_FRONT matches the 60.
function hangPose(t: number): Pose {
  const s = Math.sin((t / 1.2) * Math.PI * 2);
  const p = { ...SIDE, hx: 33, hy: 29, eLx: 36.4, eRx: 48.6, ey: 26, sLx: 41.4, sRx: 42.6 };
  return {
    ...p,
    armL: reach(p.sLx, p.sy, 60, 57, ARM, -1),
    armR: reach(p.sRx, p.sy, 60, 46, ARM, -1),
    legL: [42 + 5 * s, -4 + 9 * s],
    legR: [62 - 4 * s, 14 - 8 * s],
  };
}

interface FrameSpec {
  pose: Pose;
  /** ms; omitted = 1/60 s. */
  ms?: number;
}
interface ClipSpec {
  frames: FrameSpec[];
  loop: boolean;
}

/** Frames at the Unity clips' own key times (60 fps), from start to end inclusive. */
function at60(dur: number, poseAt: (t: number) => Pose): FrameSpec[] {
  const n = Math.round(dur / F);
  return Array.from({ length: n + 1 }, (_, i) => ({ pose: poseAt(i * F) }));
}

function clips(): Record<ClipName, ClipSpec> {
  const blink = at60(0.2, (t) => sample(FRONT, BLINK, t));
  const hip = at60(0.4, (t) => sample(FRONT, HIP, t));
  return {
    idle: {
      loop: true,
      frames: [
        { pose: FRONT, ms: 3000 },
        ...blink.slice(1, -1),
        { pose: FRONT, ms: 2800 },
        ...hip.slice(1, -1),
      ],
    },
    walk: { loop: true, frames: at60(0.5 - F, walkPose) },
    jump: { loop: false, frames: at60(0.2, (t) => sample(FRONT, JUMP, t)) },
    down: { loop: false, frames: at60(0.32, (t) => sample(FRONT, DOWN, t)) },
    walkJump: { loop: false, frames: at60(0.4, (t) => sample(SIDE, WALK_JUMP, t)) },
    hang: { loop: true, frames: Array.from({ length: 20 }, (_, i) => ({ pose: hangPose((i / 20) * 1.2), ms: 60 })) },
    walkDown: { loop: false, frames: at60(0.23, (t) => sample(SIDE, WALK_DOWN, t)) },
  };
}

// ---- Drawing ---------------------------------------------------------------------------

const rad = (deg: number) => (deg * Math.PI) / 180;
const dir = (deg: number) => ({ x: Math.sin(rad(deg)), y: Math.cos(rad(deg)) });

/** Egg-shaped ring, blunt end towards `blunt` (-1 left, 1 right). */
function eggPath(ctx: CanvasRenderingContext2D, cx: number, cy: number, w: number, h: number, blunt: number) {
  ctx.beginPath();
  for (let i = 0; i <= 48; i++) {
    const t = (i / 48) * Math.PI * 2;
    const c = Math.cos(t);
    const x = cx + (w / 2) * c;
    const y = cy + (h / 2) * Math.sin(t) * (1 + 0.09 * c * blunt);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawEye(ctx: CanvasRenderingContext2D, cx: number, cy: number, w: number, h: number, blunt: number, blink: number) {
  ctx.strokeStyle = '#000';
  if (blink > 0.75) {
    // Shut: a gently arched lid line.
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, cy + 0.6);
    ctx.quadraticCurveTo(cx, cy - 2.4, cx + w / 2, cy + 0.6);
    ctx.stroke();
    return;
  }
  ctx.lineWidth = EYE_STROKE;
  eggPath(ctx, cx, cy, w, h * (1 - blink * 0.85), blunt);
  ctx.stroke();
}

/** A limb from `root` through two segments, joints rounded; returns the end point. */
function limbPoints(root: { x: number; y: number }, [a, b]: Limb, upper: number, lower: number) {
  const da = dir(a);
  const db = dir(b);
  const knee = { x: root.x + da.x * upper, y: root.y + da.y * upper };
  const end = { x: knee.x + db.x * lower, y: knee.y + db.y * lower };
  return { knee, end, db };
}

/** Draws an arm; with forearmOnly just the forearm (redrawn over the head when raised). */
function drawArm(ctx: CanvasRenderingContext2D, from: { x: number; y: number }, root: { x: number; y: number }, limb: Limb, forearmOnly = false) {
  const { knee, end } = limbPoints(root, limb, ARM.upper, ARM.lower);
  ctx.lineWidth = ARM.w;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  if (forearmOnly) {
    ctx.moveTo(knee.x, knee.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
    return end;
  }
  // Grows out of the shoulder in a curve (a rounded corner at the shoulder joint).
  ctx.moveTo(from.x, from.y);
  ctx.arcTo(root.x, root.y, knee.x, knee.y, 3.5);
  // The sharper the bend, the further along the arm the rounding starts (radius * tan(bend / 2)):
  // on an arm folded nearly flat that ran far past the hand, so there the radius shrinks.
  const bend = Math.abs(Math.tan(rad(limb[1] - limb[0]) / 2));
  ctx.arcTo(knee.x, knee.y, end.x, end.y, bend > 0 ? Math.min(ELBOW.radius, ELBOW.reach / bend) : ELBOW.radius);
  ctx.lineTo(end.x, end.y);
  ctx.stroke();
  return end;
}

function drawLeg(ctx: CanvasRenderingContext2D, hip: { x: number; y: number }, limb: Limb) {
  const { knee, end, db } = limbPoints(hip, limb, LEG.upper, LEG.lower);
  // Butt end a little short of the sole, then a slightly rounded foot (less round than hands).
  const foot = 1.6;
  const tip = { x: end.x - db.x * foot, y: end.y - db.y * foot };
  ctx.lineWidth = LEG.w;
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(hip.x, hip.y - 4);
  ctx.lineTo(hip.x, hip.y);
  ctx.arcTo(knee.x, knee.y, tip.x, tip.y, 2.2);
  ctx.lineTo(tip.x, tip.y);
  ctx.stroke();
  ctx.save();
  ctx.translate(tip.x, tip.y);
  ctx.rotate(-rad(limb[1]));
  ctx.beginPath();
  ctx.roundRect(-LEG.w / 2, -0.5, LEG.w, foot + 0.5, [0, 0, 1, 1]);
  ctx.fill();
  ctx.restore();
}

function drawBody(ctx: CanvasRenderingContext2D, p: Pose) {
  const l = p.bx - p.bw / 2;
  const r = p.bx + p.bw / 2;
  const hipY = p.bb - 1;
  // Legs first, from inside the body.
  drawLeg(ctx, { x: p.hipL, y: hipY }, p.legL);
  drawLeg(ctx, { x: p.hipR, y: hipY }, p.legR);

  // Body with a rounded arch between the legs where they part.
  const inL = p.hipL + LEG.w / 2;
  const inR = p.hipR - LEG.w / 2;
  ctx.beginPath();
  ctx.moveTo(l, p.bt);
  ctx.lineTo(r, p.bt);
  ctx.lineTo(r, p.bb);
  if (inR - inL > 2) {
    const mid = (inL + inR) / 2;
    const rise = Math.min(3.1, (inR - inL) * 0.37);
    ctx.lineTo(inR, p.bb);
    ctx.bezierCurveTo(inR, p.bb - rise * 0.75, mid + (inR - mid) * 0.6, p.bb - rise, mid, p.bb - rise);
    ctx.bezierCurveTo(mid - (mid - inL) * 0.6, p.bb - rise, inL, p.bb - rise * 0.75, inL, p.bb);
  }
  ctx.lineTo(l, p.bb);
  ctx.closePath();
  ctx.fill();
}

// Clear space kept between an eye's ring and the head's outline, so the two never merge.
const EYE_GAP = 2.2;
// Least space between the two eyes' rings.
const EYES_APART = 1.8;

/** Moves an eye towards the head's centre until its ring keeps EYE_GAP from the outline. */
function fitEye(p: Pose, cx: number, cy: number, w: number, h: number): [number, number] {
  const m = HEAD.stroke / 2 + EYE_STROKE / 2 + EYE_GAP;
  const rx = HEAD.rx - m;
  const ry = HEAD.ry - m;
  const worst = (x: number, y: number) => {
    let max = 0;
    for (let i = 0; i < 32; i++) {
      const t = (i / 32) * Math.PI * 2;
      const ex = x + (w / 2) * Math.cos(t) - p.hx;
      const ey = y + (h / 2) * Math.sin(t) - p.hy;
      max = Math.max(max, (ex / rx) ** 2 + (ey / ry) ** 2);
    }
    return max;
  };
  for (let i = 0; i < 80 && worst(cx, cy) > 1; i++) {
    const dx = p.hx - cx;
    const dy = p.hy - cy;
    const d = Math.hypot(dx, dy) || 1;
    cx += (dx / d) * 0.15;
    cy += (dy / d) * 0.15;
  }
  return [cx, cy];
}

function drawHead(ctx: CanvasRenderingContext2D, p: Pose) {
  const g = ctx.createRadialGradient(
    p.hx - HEAD.rx + p.shade * HEAD.rx * 2,
    p.hy - HEAD.ry + 0.36 * HEAD.ry * 2,
    0,
    p.hx - HEAD.rx + p.shade * HEAD.rx * 2,
    p.hy - HEAD.ry + 0.36 * HEAD.ry * 2,
    0.68 * HEAD.rx * 2,
  );
  g.addColorStop(0.6, '#fff');
  g.addColorStop(1, '#d4d4d4');
  ctx.beginPath();
  ctx.ellipse(p.hx, p.hy, HEAD.rx, HEAD.ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = HEAD.stroke;
  ctx.strokeStyle = '#000';
  ctx.stroke();
  ctx.fillStyle = '#000';

  const [rx, ry] = fitEye(p, p.eRx, p.ey - 0.2 + p.tilt, p.eRw, p.eRh);
  // Keep the eyes apart too: if the right one had to move in, the left one makes room.
  const eLx = Math.min(p.eLx, rx - p.eRw / 2 - EYES_APART - p.eLw / 2);
  const [lx, ly] = fitEye(p, eLx, p.ey + 0.2, p.eLw, p.eLh);
  drawEye(ctx, lx, ly, p.eLw, p.eLh, -1, p.blink);
  drawEye(ctx, rx, ry, p.eRw, p.eRh, 1, p.blink);
}

/**
 * Draws one pose with its frame's top-left corner at (0, 0), in frame units. ink: colour of the
 * body and limbs (white to show on black).
 */
export function drawPose(ctx: CanvasRenderingContext2D, p: Pose, ink = '#000') {
  ctx.fillStyle = ink;
  ctx.strokeStyle = ink;
  drawBody(ctx, p);
  const l = p.bx - p.bw / 2;
  const r = p.bx + p.bw / 2;
  // Shoulders inside the body edge (side view) start the arm there; outside it (front view)
  // the arm curves out of the body's top corner.
  const out = (sx: number, edge: number, inward: number) =>
    (edge - sx) * inward > 1 ? { x: edge + inward * 1.6, y: p.sy - 1.6 } : { x: sx, y: p.sy - 3.5 };
  const arms = [
    [out(p.sLx, l, 1), { x: p.sLx, y: p.sy }, p.armL],
    [out(p.sRx, r, -1), { x: p.sRx, y: p.sy }, p.armR],
  ] as const;
  // Arms under the head, then raised forearms again over it, so hands show in front of it.
  const ends = arms.map(([from, root, limb]) => drawArm(ctx, from, root, limb));
  drawHead(ctx, p);
  ctx.strokeStyle = ink;
  arms.forEach(([from, root, limb], i) => {
    if (ends[i].y < p.sy - 4) drawArm(ctx, from, root, limb, true);
  });
}

// ---- Texture and animations -------------------------------------------------------------

export const BOY_TEXTURE = 'boy';
export const animKey = (clip: ClipName) => `boy-${clip}`;

/** Draws every frame into the 'boy' texture and registers the clips (once per game). */
export function createBoyAnimations(scene: Phaser.Scene) {
  if (scene.textures.exists(BOY_TEXTURE)) return;
  const all = clips();
  const fw = (FRAME.w + PAD * 2) * TEX_SCALE;
  const fh = (FRAME.h + PAD * 2) * TEX_SCALE;
  const total = Object.values(all).reduce((n, c) => n + c.frames.length, 0);
  const cols = 16;
  const rows = Math.ceil(total / cols);
  const tex = scene.textures.createCanvas(BOY_TEXTURE, fw * cols, fh * rows)!;
  const ctx = tex.getContext();

  let i = 0;
  for (const [name, clip] of Object.entries(all) as [ClipName, ClipSpec][]) {
    const frames = clip.frames.map((f, j) => {
      const x = (i % cols) * fw;
      const y = Math.floor(i / cols) * fh;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(TEX_SCALE, TEX_SCALE);
      ctx.translate(PAD, PAD);
      drawPose(ctx, f.pose);
      ctx.restore();
      const frame = `${name}-${j}`;
      tex.add(frame, 0, x, y, fw, fh);
      i++;
      return { key: BOY_TEXTURE, frame, duration: f.ms };
    });
    scene.anims.create({ key: animKey(name), frames, frameRate: 60, repeat: clip.loop ? -1 : 0 });
  }
  tex.refresh();
}

// ---- Loose parts (death) ----------------------------------------------------------------

export const PARTS_TEXTURE = 'boy-parts';
export type PartName = 'head' | 'body' | 'armL' | 'armR' | 'legL' | 'legR';

/** Each part's centre in the standing frame, and its size (frame units). */
export const PARTS: Record<PartName, { x: number; y: number; w: number; h: number }> = {
  head: { x: FRONT.hx, y: FRONT.hy, w: HEAD.rx * 2 + HEAD.stroke, h: HEAD.ry * 2 + HEAD.stroke },
  body: { x: FRONT.bx, y: (FRONT.bt + FRONT.bb) / 2, w: FRONT.bw, h: FRONT.bb - FRONT.bt },
  armL: { x: FRONT.sLx, y: FRONT.sy + (ARM.upper + ARM.lower) / 2, w: ARM.w, h: ARM.upper + ARM.lower + ARM.w },
  armR: { x: FRONT.sRx, y: FRONT.sy + (ARM.upper + ARM.lower) / 2, w: ARM.w, h: ARM.upper + ARM.lower + ARM.w },
  legL: { x: FRONT.hipL, y: FRONT.bb - 1 + (LEG.upper + LEG.lower) / 2, w: LEG.w, h: LEG.upper + LEG.lower },
  legR: { x: FRONT.hipR, y: FRONT.bb - 1 + (LEG.upper + LEG.lower) / 2, w: LEG.w, h: LEG.upper + LEG.lower },
};
const PART_CELL = 52;

/** Draws the parts into the 'boy-parts' texture, each centred in its own frame (once per game). */
export function createBoyParts(scene: Phaser.Scene) {
  if (scene.textures.exists(PARTS_TEXTURE)) return;
  const names = Object.keys(PARTS) as PartName[];
  const cell = PART_CELL * TEX_SCALE;
  const tex = scene.textures.createCanvas(PARTS_TEXTURE, cell * names.length, cell)!;
  const ctx = tex.getContext();
  names.forEach((name, i) => {
    const part = PARTS[name];
    ctx.save();
    ctx.translate(i * cell, 0);
    ctx.scale(TEX_SCALE, TEX_SCALE);
    // Shift so the part's centre lands in the middle of its cell.
    ctx.translate(PART_CELL / 2 - part.x, PART_CELL / 2 - part.y);
    ctx.fillStyle = '#000';
    ctx.strokeStyle = '#000';
    if (name === 'head') drawHead(ctx, FRONT);
    else if (name === 'body') {
      ctx.beginPath();
      ctx.roundRect(part.x - part.w / 2, part.y - part.h / 2, part.w, part.h, [0, 0, 2, 2]);
      ctx.fill();
    } else if (name.startsWith('arm')) {
      const root = { x: part.x, y: FRONT.sy };
      drawArm(ctx, root, root, [0, 0]);
    } else {
      drawLeg(ctx, { x: part.x, y: FRONT.bb - 1 }, [0, 0]);
    }
    ctx.restore();
    tex.add(name, 0, i * cell, 0, cell, cell);
  });
  tex.refresh();
}
