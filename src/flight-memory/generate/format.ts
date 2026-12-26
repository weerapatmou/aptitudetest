import type { FactGroup, FactValue, Lang } from '../types';
import { AIRPORT_BY_ICAO, NAME_BY_KEY, SYMPTOMS, WARNINGS, WEATHER } from './data';

const pad2 = (n: number) => String(n).padStart(2, '0');

/** 1234567 → "1,234,567" (locale-independent). */
export function thousands(n: number): string {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function fmtTime(min: number): string {
  return `${pad2(Math.floor(min / 60))}:${pad2(min % 60)}`;
}

export function fmtWind(v: number): string {
  const dir = Math.floor(v / 100);
  const spd = v % 100;
  return `${String(dir).padStart(3, '0')}/${pad2(spd)}`;
}

const phrase = (pool: { key: string; th: string; en: string }[], key: string, lang: Lang) => {
  const p = pool.find((x) => x.key === key);
  if (!p) throw new Error(`unknown phrase ${key}`);
  return p[lang];
};

/** The value as written in the story and on the option (before the unit). */
export function formatCore(group: FactGroup, value: FactValue, lang: Lang): string {
  switch (group) {
    case 'time':
      return fmtTime(value as number);
    case 'fl':
      return `FL${value}`;
    case 'fuel':
      return thousands(value as number);
    case 'wind':
      return fmtWind(value as number);
    case 'persons':
    case 'minutes':
    case 'nm':
    case 'age':
    case 'qnh':
      return String(value);
    case 'icao':
      return String(value);
    case 'city': {
      const a = AIRPORT_BY_ICAO[value as string];
      if (!a) throw new Error(`unknown airport ${value}`);
      return a[lang];
    }
    case 'name': {
      const p = NAME_BY_KEY[value as string];
      if (!p) throw new Error(`unknown name ${value}`);
      return p[lang];
    }
    case 'symptom':
      return phrase(SYMPTOMS, value as string, lang);
    case 'wx':
      return phrase(WEATHER, value as string, lang);
    case 'warning':
      return phrase(WARNINGS, value as string, lang);
    case 'callsign':
    case 'reg':
    case 'acType':
    case 'gate':
    case 'seat':
    case 'fix':
      return String(value);
  }
}

/** Unit appended on the option button. */
export function unitSuffix(group: FactGroup, lang: Lang): string {
  switch (group) {
    case 'fuel':
      return ' kg';
    case 'wind':
      return ' kt';
    case 'qnh':
      return ' hPa';
    case 'nm':
      return ' NM';
    case 'persons':
      return lang === 'th' ? ' คน' : '';
    case 'minutes':
      return lang === 'th' ? ' นาที' : ' min';
    case 'age':
      return lang === 'th' ? ' ปี' : ' years';
    default:
      return '';
  }
}

export function optionLabel(group: FactGroup, value: FactValue, lang: Lang): string {
  return formatCore(group, value, lang) + unitSuffix(group, lang);
}

/**
 * Index of `core` in `sentence` as a whole token, or -1. Digits / letters
 * right next to it don't count ("6" is not in "16", "FL35" is not in "FL350").
 */
export function tokenIndex(sentence: string, core: string): number {
  const word = /[0-9A-Za-z]/;
  let from = 0;
  for (;;) {
    const i = sentence.indexOf(core, from);
    if (i < 0) return -1;
    const before = i > 0 ? sentence[i - 1]! : ' ';
    const after = i + core.length < sentence.length ? sentence[i + core.length]! : ' ';
    if (!word.test(before) && !word.test(after)) return i;
    from = i + 1;
  }
}

export function containsToken(sentence: string, core: string): boolean {
  return tokenIndex(sentence, core) >= 0;
}
