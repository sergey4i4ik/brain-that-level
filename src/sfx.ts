import Phaser from 'phaser';

// Sounds made in code on Phaser's own AudioContext (so they share its unlock on the first tap
// and its master volume) instead of loading MP3s.

let ctx: AudioContext | undefined;
let out: GainNode | undefined;
let noise: AudioBuffer | undefined;

export function initSfx(game: Phaser.Game) {
  const sound = game.sound as Phaser.Sound.WebAudioSoundManager;
  if (!('context' in sound)) return; // no Web Audio (HTML5 audio fallback): stay silent
  ctx = sound.context;
  out = ctx.createGain();
  out.connect((sound as unknown as { destination?: AudioNode }).destination ?? ctx.destination);
}

/** How loud all of these are, 0 to 1. */
export function setSfxGain(gain: number) {
  if (out) out.gain.value = gain;
}

function ready() {
  if (!ctx || !out) return false;
  if (document.hidden) return false;
  if (ctx.state === 'suspended') void ctx.resume();
  return true;
}

/** A short buffer of white noise, made once. */
function whiteNoise(c: AudioContext) {
  if (noise) return noise;
  noise = c.createBuffer(1, Math.round(c.sampleRate * 0.1), c.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return noise;
}

/** Gain that jumps up in `attack` s and dies away exponentially over `decay` s. */
function envelope(c: AudioContext, t: number, peak: number, attack: number, decay: number) {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  return g;
}

/** Filtered noise burst: the snap of a switch. */
function snap(c: AudioContext, t: number, freq: number, q: number, peak: number, decay: number) {
  const src = c.createBufferSource();
  src.buffer = whiteNoise(c);
  const filter = c.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = q;
  const g = envelope(c, t, peak, 0.001, decay);
  src.connect(filter).connect(g).connect(out!);
  src.start(t);
  src.stop(t + 0.001 + decay + 0.01);
}

/** A tone sliding from f0 to f1. */
function blip(c: AudioContext, t: number, type: OscillatorType, f0: number, f1: number, peak: number, decay: number) {
  const osc = c.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(f0, t);
  osc.frequency.exponentialRampToValueAtTime(f1, t + decay);
  const g = envelope(c, t, peak, 0.002, decay);
  osc.connect(g).connect(out!);
  osc.start(t);
  osc.stop(t + decay + 0.01);
}

/** The UI click (menu buttons, pause, play): a short dry snap of filtered noise, like a switch. */
export function synthClick() {
  if (!ready()) return;
  const c = ctx!;
  snap(c, c.currentTime + 0.005, 5500, 2, 0.98, 0.008);
}

/** The floor button / lever sound: one crisp mechanical snap with a short wooden ring. */
export function synthButton() {
  if (!ready()) return;
  const c = ctx!;
  const t = c.currentTime + 0.005;
  snap(c, t, 3500, 2.5, 1.8, 0.012);
  blip(c, t, 'triangle', 900, 600, 0.25, 0.04);
}

/** Looping noise through a filter, its gain following `points` ([time from t, level], ...). */
function noiseBed(c: AudioContext, t: number, type: BiquadFilterType, freq: number | [number, number], q: number, points: [number, number][]) {
  const src = c.createBufferSource();
  src.buffer = whiteNoise(c);
  src.loop = true;
  const filter = c.createBiquadFilter();
  filter.type = type;
  filter.Q.value = q;
  const end = points[points.length - 1][0];
  if (Array.isArray(freq)) {
    filter.frequency.setValueAtTime(freq[0], t);
    filter.frequency.exponentialRampToValueAtTime(freq[1], t + end);
  } else {
    filter.frequency.value = freq;
  }
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  for (const [dt, v] of points) g.gain.linearRampToValueAtTime(v, t + dt);
  src.connect(filter).connect(g).connect(out!);
  src.start(t);
  src.stop(t + end + 0.02);
  return g;
}

/**
 * The door opening (it slides up in 1 s, Door OPEN_MS): a pneumatic door, one sharp "pssh" of
 * air, a quick whoosh rising 400 -> 1600 Hz, and a clunk as it stops (~0.7 s in all).
 */
export function synthDoor() {
  if (!ready()) return;
  const c = ctx!;
  const t = c.currentTime + 0.005;
  noiseBed(c, t, 'highpass', [6000, 2000], 0.7, [[0.015, 0.4], [0.35, 0.0001]]);
  noiseBed(c, t + 0.05, 'bandpass', [400, 1600], 1, [[0.25, 0.4], [0.6, 0.0001]]);
  blip(c, t + 0.62, 'sine', 120, 60, 0.5, 0.12);
  snap(c, t + 0.62, 900, 2, 0.6, 0.04);
}

let driveCurve: Float32Array<ArrayBuffer> | undefined;

/** Soft clipping (tanh): adds the overtones that let a deep boom come through phone speakers. */
function drive(c: AudioContext, amount: number) {
  if (!driveCurve) {
    driveCurve = new Float32Array(1024);
    for (let i = 0; i < driveCurve.length; i++) {
      const x = (i / (driveCurve.length - 1)) * 2 - 1;
      driveCurve[i] = Math.tanh(x * 3) / Math.tanh(3);
    }
  }
  const pre = c.createGain();
  pre.gain.value = amount;
  const shaper = c.createWaveShaper();
  shaper.curve = driveCurve;
  shaper.oversample = '2x';
  pre.connect(shaper);
  return { input: pre, output: shaper };
}

/** A sine falling from f0 to f1 over `dur`, its level dying away, into `dest`. */
function sub(c: AudioContext, t: number, dest: AudioNode, f0: number, f1: number, peak: number, dur: number) {
  const osc = c.createOscillator();
  osc.frequency.setValueAtTime(f0, t);
  osc.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = envelope(c, t, peak, 0.004, dur);
  osc.connect(g).connect(dest);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

/** Noise through a lowpass whose cutoff falls from f0 to f1, dying away over `dur`, into `dest`. */
function rumble(c: AudioContext, t: number, dest: AudioNode, f0: number, f1: number, peak: number, dur: number) {
  const src = c.createBufferSource();
  src.buffer = whiteNoise(c);
  src.loop = true;
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(f0, t);
  lp.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = envelope(c, t, peak, 0.005, dur);
  src.connect(lp).connect(g).connect(dest);
  src.start(t);
  src.stop(t + dur + 0.02);
}

/**
 * The boy dying: a deep boom (like die.mp3, an overdriven hit near 60 Hz), a sine falling
 * 110 -> 40 Hz and a rumble of noise sinking with it, dying away in about a second.
 */
export function synthDie() {
  if (!ready()) return;
  const c = ctx!;
  const t = c.currentTime + 0.005;
  const d = drive(c, 2.5);
  const level = c.createGain();
  level.gain.value = 0.7;
  d.output.connect(level).connect(out!);
  sub(c, t, d.input, 110, 40, 1, 0.9);
  rumble(c, t, d.input, 900, 120, 0.9, 1);
}

// Footsteps (walking.mp3: a dull tap every ~330 ms, 400-1300 Hz, gone in ~10 ms, a faint low
// thump under it). Scheduled ahead on the audio clock while he walks, each step a little
// different so it does not sound like a metronome.
const STEP = { every: 0.33, jitter: 0.02, peak: 0.8 };
const LOOKAHEAD = 0.06;
let stepTimer: ReturnType<typeof setInterval> | undefined;
let nextStep = 0;
/** Queued step sounds and when they end, so stopping can cut those still to come. */
let scheduled: { node: AudioScheduledSourceNode; end: number }[] = [];

function footstep(c: AudioContext, t: number) {
  const k = 0.85 + Math.random() * 0.3;
  const src = c.createBufferSource();
  src.buffer = whiteNoise(c);
  const filter = c.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 700 + Math.random() * 250;
  filter.Q.value = 1;
  // walking.mp3 has little above 1.3 kHz.
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 1300;
  lp.Q.value = 0.5;
  const g = envelope(c, t, STEP.peak * k, 0.0005, 0.035);
  src.connect(filter).connect(lp).connect(g).connect(out!);
  src.start(t, Math.random() * 0.05);
  src.stop(t + 0.05);
  // A faint crisp tick on top (the sole on the ground).
  const tick = c.createBufferSource();
  tick.buffer = whiteNoise(c);
  const hp = c.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 3000;
  const tg = envelope(c, t, 0.08 * k, 0.0005, 0.006);
  tick.connect(hp).connect(tg).connect(out!);
  tick.start(t, Math.random() * 0.05);
  tick.stop(t + 0.02);
  scheduled.push({ node: tick, end: t + 0.02 });
  const osc = c.createOscillator();
  osc.frequency.setValueAtTime(115, t);
  osc.frequency.exponentialRampToValueAtTime(80, t + 0.045);
  const og = envelope(c, t, 0.025 * k, 0.002, 0.045);
  osc.connect(og).connect(out!);
  osc.start(t);
  osc.stop(t + 0.05);
  scheduled.push({ node: src, end: t + 0.05 }, { node: osc, end: t + 0.05 });
}

/** Steps on (from ~0.09 s, as walking.mp3 starts) or off at once. */
export function synthWalking(on: boolean) {
  if (!on) {
    clearInterval(stepTimer);
    stepTimer = undefined;
    // Steps already queued for later than now are cut.
    for (const s of scheduled) if (s.end > (ctx?.currentTime ?? 0)) s.node.stop();
    scheduled = [];
    return;
  }
  if (stepTimer || !ready()) return;
  const c = ctx!;
  nextStep = c.currentTime + 0.09;
  const tick = () => {
    scheduled = scheduled.filter((s) => s.end > c.currentTime);
    while (nextStep < c.currentTime + LOOKAHEAD) {
      footstep(c, nextStep);
      nextStep += STEP.every + (Math.random() * 2 - 1) * STEP.jitter;
    }
  };
  tick();
  stepTimer = setInterval(tick, 20);
}

/** Adds an LFO of `rate` Hz and `cents` depth to an oscillator's pitch, from t to t + dur. */
function vibrato(c: AudioContext, t: number, osc: OscillatorNode, rate: number, cents: number, dur: number) {
  const lfo = c.createOscillator();
  lfo.frequency.value = rate;
  const depth = c.createGain();
  depth.gain.setValueAtTime(0, t);
  depth.gain.linearRampToValueAtTime(cents, t + dur * 0.3);
  lfo.connect(depth).connect(osc.detune);
  lfo.start(t);
  lfo.stop(t + dur + 0.02);
}

/** A gain swelling to `peak` at `at` s, then fading out by `dur`, into out. */
function swell(c: AudioContext, t: number, peak: number, at: number, dur: number) {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + at);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  g.connect(out!);
  return g;
}

/**
 * The boy going through a teleport (he fades out in 0.3 s and in again in 0.3 s): a sci-fi beam,
 * a whoosh rising 400 -> 3000 Hz glittering with high tones, over a tone rising 300 -> 1200 Hz.
 */
export function synthTeleport() {
  if (!ready()) return;
  const c = ctx!;
  const t = c.currentTime + 0.005;
  const dur = 0.8;
  noiseBed(c, t, 'bandpass', [400, 3000], 2, [[0.3, 1.1], [dur - 0.15, 0.6], [dur, 0.0001]]);
  for (let i = 0; i < 14; i++) {
    const at = t + Math.random() * (dur - 0.15);
    blip(c, at, 'sine', 2500 + Math.random() * 3500, 3500 + Math.random() * 3500, 0.12, 0.12);
  }
  const osc = c.createOscillator();
  osc.frequency.setValueAtTime(300, t);
  osc.frequency.exponentialRampToValueAtTime(1200, t + dur);
  vibrato(c, t, osc, 12, 40, dur);
  osc.connect(swell(c, t, 0.25, 0.35, dur));
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

/** A struck bell: sine partials [Hz, level, decay s], each dying away on its own. */
function bell(c: AudioContext, t: number, partials: [number, number, number][], attack = 0.002) {
  for (const [f, level, decay] of partials) {
    const osc = c.createOscillator();
    osc.frequency.value = f;
    const g = envelope(c, t, level, attack, decay);
    osc.connect(g).connect(out!);
    osc.start(t);
    osc.stop(t + attack + decay + 0.02);
  }
}

/** Picking up a key: a small, quiet, soft bell (1760 Hz with its overtones) ringing out in ~0.8 s. */
export function synthKey() {
  if (!ready()) return;
  const c = ctx!;
  bell(c, c.currentTime + 0.005, [
    [1760, 0.055, 0.8],
    [4400, 0.025, 0.45],
    [7100, 0.007, 0.2],
  ], 0.004);
}

/**
 * A swish (a whip, a broom), shaped on finish.mp3's: out of near silence it grows louder for
 * 0.39 s, dull at first (~400 Hz) and brightening fast towards the end (up to `top` Hz); then,
 * rather than stopping, it keeps hissing bright for another 0.3 s as it dies down.
 */
function swish(c: AudioContext, t: number, top: number, peak: number) {
  const src = c.createBufferSource();
  src.buffer = whiteNoise(c);
  src.loop = true;
  const bp = c.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.value = 0.9;
  bp.frequency.setValueAtTime(400, t);
  bp.frequency.linearRampToValueAtTime(500, t + 0.15);
  bp.frequency.exponentialRampToValueAtTime(900, t + 0.23);
  bp.frequency.exponentialRampToValueAtTime(top, t + 0.39);
  bp.frequency.exponentialRampToValueAtTime(top * 0.3, t + 0.7);
  const g = c.createGain();
  g.gain.setValueAtTime(peak * 0.012, t);
  g.gain.exponentialRampToValueAtTime(peak * 0.25, t + 0.2);
  g.gain.exponentialRampToValueAtTime(peak, t + 0.39);
  g.gain.exponentialRampToValueAtTime(peak * 0.2, t + 0.5);
  g.gain.exponentialRampToValueAtTime(peak * 0.03, t + 0.7);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
  src.connect(bp).connect(g).connect(out!);
  src.start(t);
  src.stop(t + 0.82);
}

/**
 * Going through the door to the next level, shaped on finish.mp3: a deep throbbing "whoom"
 * (50-150 Hz) swelling in 0.25 s and rumbling away by ~2 s, with a swish over it like a whip or a
 * broom, growing louder and brighter (~400 Hz -> 7.5 kHz) for 0.39 s, then hissing on as it dies
 * down. The deep part is overdriven, so it also comes through phone speakers.
 */
export function synthFinish() {
  if (!ready()) return;
  const c = ctx!;
  const t = c.currentTime + 0.005;
  const len = 2.1;
  const d = drive(c, 2.2);
  const level = c.createGain();
  level.gain.value = 0.14;
  // Throb: the level pulses about 5 times a second.
  const throb = c.createGain();
  throb.gain.value = 0.75;
  const lfo = c.createOscillator();
  lfo.frequency.value = 5;
  const lfoDepth = c.createGain();
  lfoDepth.gain.value = 0.25;
  lfo.connect(lfoDepth).connect(throb.gain);
  lfo.start(t);
  lfo.stop(t + len + 0.05);
  // Shape (finish.mp3's): swell out of near silence over 0.25 s (~20 dB in 0.2 s), rumble on
  // a little lower to ~1.4 s, then die away by ~2 s.
  const shape = c.createGain();
  shape.gain.setValueAtTime(0.03, t);
  shape.gain.exponentialRampToValueAtTime(1, t + 0.25);
  shape.gain.linearRampToValueAtTime(0.7, t + 0.6);
  shape.gain.linearRampToValueAtTime(0.4, t + 1);
  shape.gain.linearRampToValueAtTime(0.25, t + 1.4);
  shape.gain.linearRampToValueAtTime(0.1, t + 1.8);
  shape.gain.exponentialRampToValueAtTime(0.0001, t + len);
  shape.connect(throb).connect(d.input);
  // Keep the overdrive's overtones low (up to ~500 Hz, enough for phone speakers): above that
  // finish.mp3 is quiet until the swish.
  const tame = c.createBiquadFilter();
  tame.type = 'lowpass';
  tame.frequency.value = 500;
  d.output.connect(tame).connect(level).connect(out!);
  const osc = c.createOscillator();
  osc.frequency.setValueAtTime(75, t);
  osc.frequency.exponentialRampToValueAtTime(65, t + len);
  osc.connect(shape);
  osc.start(t);
  osc.stop(t + len + 0.05);
  const src = c.createBufferSource();
  src.buffer = whiteNoise(c);
  src.loop = true;
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 300;
  const ng = c.createGain();
  ng.gain.value = 0.9;
  src.connect(lp).connect(ng).connect(shape);
  src.start(t);
  src.stop(t + len + 0.05);
  // The swish.
  swish(c, t, 7500, 0.4);
}

/**
 * The special key changing something (a box picked up or put down, the other boy taken over): a
 * light switch's click, built on a recording of one: a knock with the plastic body ringing
 * briefly at ~720 and ~540 Hz and a soft crackle at ~2.5 and ~5.3 kHz. Switching off (putting
 * down) is pitched a little lower.
 */
export function synthSpecial(up: boolean) {
  if (!ready()) return;
  const c = ctx!;
  const t = c.currentTime + 0.005;
  const k = up ? 1 : 0.88;
  bell(c, t, [
    [720 * k, 0.32, 0.006],
    [540 * k, 0.22, 0.008],
  ], 0.0005);
  // (Exponential to silence: a ramp of 0.015 s is a ~1.5 ms time constant.)
  snap(c, t, 2500 * k, 2.2, 0.385, 0.015);
  snap(c, t, 5300 * k, 1.5, 0.28, 0.0125);
  snap(c, t, 9000 * k, 1.5, 0.105, 0.0075);
}

/**
 * The boy jumping: a little spring, a soft triangle tone sliding up 220 → 600 Hz (like sfxr's jump
 * preset) and wobbling fast, 0.4 s. It plays often, so it stays light.
 */
export function synthJump() {
  if (!ready()) return;
  const c = ctx!;
  const t = c.currentTime + 0.005;
  const dur = 0.4;
  const level = 0.19;
  const osc = c.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(220, t);
  osc.frequency.exponentialRampToValueAtTime(600, t + dur * 0.73);
  vibrato(c, t, osc, 28, 90, dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(level, t + 0.008);
  g.gain.setValueAtTime(level, t + dur * 0.36);
  g.gain.linearRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(out!);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

/** Catching a rope: hands clapping onto it and the fibres creaking, soft and low. */
export function synthRope() {
  if (!ready()) return;
  const c = ctx!;
  const t = c.currentTime + 0.005;
  snap(c, t, 420, 1.2, 0.5, 0.05);
  snap(c, t + 0.012, 1100, 1.6, 0.25, 0.03);
  for (const [i, f] of [610, 560, 640, 520].entries()) snap(c, t + 0.09 + i * 0.035, f, 6, 0.16, 0.022);
}

/** A seesaw's end coming down on the floor: a dull wooden knock. */
export function synthThud() {
  if (!ready()) return;
  const c = ctx!;
  const t = c.currentTime + 0.005;
  blip(c, t, 'sine', 170, 70, 0.5, 0.11);
  snap(c, t, 380, 1.4, 0.7, 0.05);
  snap(c, t + 0.004, 950, 2, 0.25, 0.025);
}

/** A bomb's fuse ticking: a small dry click. */
export function synthTick() {
  if (!ready()) return;
  const c = ctx!;
  snap(c, c.currentTime + 0.005, 2400, 4, 0.7, 0.014);
}

/** A bomb: a short overdriven blast sinking to a rumble, with a crack on top. */
export function synthBoom() {
  if (!ready()) return;
  const c = ctx!;
  const t = c.currentTime + 0.005;
  const d = drive(c, 3);
  const level = c.createGain();
  level.gain.value = 0.6;
  d.output.connect(level).connect(out!);
  sub(c, t, d.input, 150, 38, 1, 0.55);
  rumble(c, t, d.input, 2600, 110, 1, 0.8);
  snap(c, t, 1500, 0.8, 0.9, 0.05);
}

let windLoop: { gain: GainNode } | undefined;

/** Wind from a fan: soft low noise that swells and dies away with the level (0 to 1). */
export function synthWind(level: number) {
  if (!windLoop) {
    if (level === 0 || !ready()) return;
    const c = ctx!;
    const src = loopNoise(c);
    const band = c.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 420;
    band.Q.value = 0.6;
    const gain = c.createGain();
    gain.gain.value = 0;
    src.connect(band).connect(gain).connect(out!);
    src.start();
    windLoop = { gain };
  }
  windLoop.gain.gain.setTargetAtTime(level * 0.22, ctx!.currentTime, 0.12);
}

// The magnet moving (the original game had no sound for it): a loop while it glides along its
// track (trolley: wheels on a rail) or pays out / winds in its rope (belt: rollers ticking by).
export type MagnetSound = 'belt' | 'trolley';
let magnetLoop: { gain: GainNode; stop: (t: number) => void; timer?: ReturnType<typeof setInterval> } | undefined;

function loopNoise(c: AudioContext) {
  const src = c.createBufferSource();
  src.buffer = whiteNoise(c);
  src.loop = true;
  return src;
}

/** Ticks (filtered noise snaps) every `every` s into `dest`, scheduled a little ahead. */
function ticker(c: AudioContext, dest: AudioNode, every: number, freq: number, q: number, peak: number, decay: number, accent = 1) {
  let next = c.currentTime + 0.03;
  let n = 0;
  const tick = () => {
    while (next < c.currentTime + 0.1) {
      const src = c.createBufferSource();
      src.buffer = whiteNoise(c);
      const f = c.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = freq * (0.92 + Math.random() * 0.16);
      f.Q.value = q;
      const g = envelope(c, next, peak * (n % 2 === 0 ? accent : 1), 0.001, decay);
      src.connect(f).connect(g).connect(dest);
      src.start(next);
      src.stop(next + decay + 0.02);
      next += every;
      n++;
    }
  };
  tick();
  return setInterval(tick, 25);
}

export function synthMagnet(on: boolean, kind: MagnetSound) {
  if (!on) {
    if (!magnetLoop || !ctx) return;
    const t = ctx.currentTime;
    const { gain, stop, timer } = magnetLoop;
    clearInterval(timer);
    gain.gain.cancelScheduledValues(t);
    gain.gain.setValueAtTime(gain.gain.value, t);
    gain.gain.linearRampToValueAtTime(0.0001, t + 0.06);
    stop(t + 0.08);
    magnetLoop = undefined;
    return;
  }
  if (magnetLoop || !ready()) return;
  const c = ctx!;
  const t = c.currentTime + 0.005;
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(1, t + 0.05);
  gain.connect(out!);
  const sources: AudioScheduledSourceNode[] = [];
  let timer: ReturnType<typeof setInterval> | undefined;
  if (kind === 'belt') {
    // A conveyor belt: a soft rolling rush with the rollers ticking by.
    const n = loopNoise(c);
    sources.push(n);
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 700;
    bp.Q.value = 0.8;
    const ng = c.createGain();
    ng.gain.value = 0.09;
    n.connect(bp).connect(ng).connect(gain);
    timer = ticker(c, gain, 0.085, 1800, 4, 0.22, 0.02, 1.4);
  } else {
    // A trolley on a rail: a low rumble with the wheels clacking over the joints.
    const n = loopNoise(c);
    sources.push(n);
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 350;
    const ng = c.createGain();
    ng.gain.value = 0.35;
    n.connect(lp).connect(ng).connect(gain);
    timer = ticker(c, gain, 0.16, 900, 2.5, 0.35, 0.04, 1.6);
  }
  for (const s of sources) s.start(t);
  magnetLoop = {
    gain,
    timer,
    stop: (at) => {
      for (const s of sources) s.stop(at);
      setTimeout(() => gain.disconnect(), 200);
    },
  };
}
