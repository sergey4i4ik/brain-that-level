/*
 * Builds the small fallback fonts in public/assets/fonts: only the characters our translations
 * use, only the heaviest weight. Run it after changing translates.json or languages.json:
 *   node tools/fonts.mjs
 * The full fonts are downloaded from Google Fonts once and kept in node_modules/.cache/fonts.
 * All of them are under the SIL Open Font License; their notices go to OFL.txt beside them.
 */
import fs from 'node:fs';
import subsetFont from 'subset-font';

const REPO = 'https://raw.githubusercontent.com/google/fonts/main/ofl/';
const OUT = 'public/assets/fonts/';
const CACHE = 'node_modules/.cache/fonts/';
const MAIN = { dir: 'rubikdistressed', name: 'Rubik Distressed' }; // used whole, not rebuilt
const FONTS = [
  { file: 'Rubik', name: 'Rubik', dir: 'rubik', source: 'Rubik[wght].ttf', langs: ['ar'], axes: { wght: 900 } },
  { file: 'NotoSans', name: 'Noto Sans', dir: 'notosans', source: 'NotoSans[wdth,wght].ttf', langs: ['hi', 'vi'], axes: { wght: 900, wdth: 100 } },
  { file: 'NotoSansThai', name: 'Noto Sans Thai', dir: 'notosansthai', source: 'NotoSansThai[wdth,wght].ttf', langs: ['th'], axes: { wght: 900, wdth: 100 } },
  { file: 'NotoSansTC', name: 'Noto Sans TC', dir: 'notosanstc', source: 'NotoSansTC[wght].ttf', langs: ['zh-Hant'], axes: { wght: 900 } },
  { file: 'NotoSansSC', name: 'Noto Sans SC', dir: 'notosanssc', source: 'NotoSansSC[wght].ttf', langs: ['zh'], axes: { wght: 900 } },
  { file: 'NotoSansJP', name: 'Noto Sans JP', dir: 'notosansjp', source: 'NotoSansJP[wght].ttf', langs: ['ja'], axes: { wght: 900 } },
  { file: 'BlackHanSans', name: 'Black Han Sans', dir: 'blackhansans', source: 'BlackHanSans-Regular.ttf', langs: ['ko'] },
];

const read = (f) => JSON.parse(fs.readFileSync(`public/assets/data/${f}.json`, 'utf8'));
const table = read('translates');
const names = read('languages');
const textOf = (lang) => names[lang] + Object.values(table).map((row) => row[lang] ?? '').join('');

async function get(path, file) {
  if (!fs.existsSync(CACHE + file)) {
    const res = await fetch(REPO + path.split('/').map(encodeURIComponent).join('/'));
    if (!res.ok) throw new Error(`${path}: ${res.status}`);
    fs.mkdirSync(CACHE, { recursive: true });
    fs.writeFileSync(CACHE + file, Buffer.from(await res.arrayBuffer()));
  }
  return fs.readFileSync(CACHE + file);
}

let licence = '';
let notices = 'The fonts in this folder are used under the SIL Open Font License, Version 1.1 (below).\n\n';
for (const f of [MAIN, ...FONTS]) {
  const text = (await get(`${f.dir}/OFL.txt`, `${f.dir}-OFL.txt`)).toString('utf8').replace(/^\uFEFF/, '').replace(/\r/g, '');
  notices += `${f.name}: ${text.split('\n')[0].trim()}\n`;
  licence ||= text.slice(text.indexOf('-----'));
}
fs.writeFileSync(`${OUT}OFL.txt`, `${notices}\n${licence}`);

for (const f of FONTS) {
  const text = [...new Set(f.langs.map(textOf).join(''))].join('');
  const small = await subsetFont(await get(`${f.dir}/${f.source}`, `${f.file}.ttf`), text, {
    targetFormat: 'woff2',
    variationAxes: f.axes,
  });
  fs.writeFileSync(`${OUT}${f.file}.woff2`, small);
  console.log(f.file, f.langs.join(), `${(small.length / 1024).toFixed(1)} KB`);
}
