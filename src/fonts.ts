/*
 * The game's font is Rubik Distressed. It has no Arabic, Hindi, Chinese, Japanese, Korean and
 * lacks some Vietnamese letters; those come from the other fonts, in their heaviest weight to
 * match its thick letters. Their files hold only the characters of our translations: run
 * `node tools/fonts.mjs` after changing those.
 */
const FONTS: Record<string, string> = {
  RubikDistressed: 'assets/fonts/RubikDistressed.ttf',
  Rubik: 'assets/fonts/Rubik.woff2', // Arabic
  NotoSans: 'assets/fonts/NotoSans.woff2', // Hindi, Vietnamese
  NotoSansSC: 'assets/fonts/NotoSansSC.woff2', // Chinese
  NotoSansJP: 'assets/fonts/NotoSansJP.woff2', // Japanese
  BlackHanSans: 'assets/fonts/BlackHanSans.woff2', // Korean
};
const FALLBACKS: Record<string, string> = {
  ar: 'Rubik',
  hi: 'NotoSans',
  vi: 'NotoSans',
  ko: 'BlackHanSans',
  ja: 'NotoSansJP',
  zh: 'NotoSansSC',
};

/** Every text asks for this weight; the fonts of one weight declare it too, so that they are not smeared. */
export const FONT_WEIGHT = 900;

/**
 * Font family for a language. Its own fallback goes first: Chinese and Japanese share
 * characters, and a word must not mix two fonts.
 */
export function fontFor(lang: string): string {
  const own = FALLBACKS[lang];
  const rest = Object.keys(FONTS).filter((n) => n !== 'RubikDistressed' && n !== own);
  return ['RubikDistressed', ...(own ? [own] : []), ...rest].map((n) => `'${n}'`).join(', ') + ', sans-serif';
}

/** Load the fonts the language needs; the rest load in the background. */
export async function loadFonts(lang: string): Promise<void> {
  const load = (name: string) => {
    const face = new FontFace(name, `url(${FONTS[name]})`, { weight: '100 900' });
    document.fonts.add(face);
    return face.load().catch((e) => console.warn(`Font ${name} failed`, e));
  };
  const required = ['RubikDistressed', FALLBACKS[lang]];
  const loading = Object.keys(FONTS).map((n) => ({ n, done: load(n) }));
  await Promise.all(loading.filter((f) => required.includes(f.n)).map((f) => f.done));
}
