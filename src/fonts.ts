/*
 * The game's font is Rubik Distressed. It has no Arabic, Hindi, Thai, Chinese, Japanese, Korean and
 * lacks some Vietnamese letters; those come from the other fonts, in their heaviest weight to
 * match its thick letters. Their files hold only the characters of our translations: run
 * `node tools/fonts.mjs` after changing those.
 */
const FONTS: Record<string, string> = {
  RubikDistressed: 'assets/fonts/RubikDistressed.ttf',
  Rubik: 'assets/fonts/Rubik.woff2', // Arabic
  NotoSans: 'assets/fonts/NotoSans.woff2', // Hindi, Vietnamese
  NotoSansThai: 'assets/fonts/NotoSansThai.woff2', // Thai
  NotoSansSC: 'assets/fonts/NotoSansSC.woff2', // Chinese, simplified
  NotoSansTC: 'assets/fonts/NotoSansTC.woff2', // Chinese, traditional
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
  'zh-Hant': 'NotoSansTC',
  th: 'NotoSansThai',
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

const loading = new Map<string, Promise<unknown>>();

/** Loads a font (once); resolves when it is in, or has failed. */
function load(name: string) {
  let done = loading.get(name);
  if (!done) {
    const face = new FontFace(name, `url(${FONTS[name]})`, { weight: '100 900' });
    document.fonts.add(face);
    done = face.load().catch((e) => console.warn(`Font ${name} failed`, e));
    loading.set(name, done);
  }
  return done;
}

/** The game's main font: the splash's logo is written in it. */
export const loadMainFont = () => load('RubikDistressed');

/** The letters of this language that the main font lacks, if any. */
export const loadLanguageFont = async (lang: string) => {
  if (FALLBACKS[lang]) await load(FALLBACKS[lang]);
};

/** Every font, for the list of languages. */
export const loadAllFonts = () => Promise.all(Object.keys(FONTS).map(load));
