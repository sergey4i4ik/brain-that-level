// Chance that matters in a level: where keys turn up, which guns shoot. It all follows from one
// number, new at every start, so a recorded run (replay.ts) meets the same places again.
// Things that are only looked at (sparks, splinters) go on using Math.random.

let state = 0;

export const newSeed = () => Math.floor(Math.random() * 2 ** 32);

export function seedRandom(seed: number) {
  state = seed >>> 0;
}

/** Like Math.random, but repeatable from the seed (mulberry32). */
export function random() {
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
}

/**
 * The same things in a random order. Not sort() with a random comparison: Chrome's optimizer
 * changes the order that gives once the page has run for a while, and a recording goes wrong.
 */
export function shuffled<T>(things: readonly T[]) {
  const out = [...things];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
