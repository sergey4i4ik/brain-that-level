import { store } from './storage';

// Port of Translator.cs: translates.json is { key: { lang: text } }.
type Table = Record<string, Record<string, string>>;

let table: Table = {};
let langs: Record<string, string> = {};
let locale = 'en';

export function initI18n(translations: Table, languages: Record<string, string>) {
  table = translations;
  langs = languages;
  const saved = store.get('Locale');
  // Taiwan, Hong Kong and Macau write Chinese in the traditional characters.
  const sys = /^zh.*-(hant|tw|hk|mo)\b/i.test(navigator.language) && !/hans/i.test(navigator.language) ? 'zh-Hant' : navigator.language.slice(0, 2).toLowerCase();
  locale = saved ?? (sys in langs ? sys : 'en');
}

export function t(key: string): string {
  return table[key]?.[locale] ?? table[key]?.en ?? key;
}

export const getLocale = () => locale;
export const getLanguages = () => langs;

export function setLocale(lang: string) {
  locale = lang;
  store.set('Locale', lang);
}
