// Lenient pair input: "7S", "7s", "s7", "7 S", "7-s". If the keyboard is
// left in Thai (Kedmanee) mode, the keys are mapped back to the digits and
// letters printed on them, so "ึห" (the 7 and S keys) still reads as 7S.

import { GRID_N, LETTERS } from './types';

/** Kedmanee unshifted keys → the Latin key they sit on. */
const THAI_KEYS: Record<string, string> = {
  'ๅ': '1', '/': '2', '-': '3', 'ภ': '4', 'ถ': '5', 'ุ': '6', 'ึ': '7', 'ค': '8', 'ต': '9', 'จ': '0',
  'ๆ': 'Q', 'ไ': 'W', 'ำ': 'E', 'พ': 'R', 'ะ': 'T', 'ั': 'Y', 'ี': 'U', 'ร': 'I', 'น': 'O', 'ย': 'P',
  'ฟ': 'A', 'ห': 'S', 'ก': 'D', 'ด': 'F', 'เ': 'G', '้': 'H', '่': 'J', 'า': 'K', 'ส': 'L',
  'ผ': 'Z', 'ป': 'X', 'แ': 'C', 'อ': 'V', 'ิ': 'B', 'ื': 'N', 'ท': 'M',
};

export type Parsed = { ok: true; num: number; letter: string } | { ok: false; error: string };

export const FORMAT_HINT = 'พิมพ์เลข 1–25 คู่กับอักษร A–Y เช่น 7S';

export function parsePair(raw: string): Parsed {
  let s = raw.trim();
  if (!s) return { ok: false, error: FORMAT_HINT };
  if (/[\u0E00-\u0E7F]/.test(s)) s = [...s].map((c) => THAI_KEYS[c] ?? c).join('');
  s = s.toUpperCase().replace(/[\s\-_.,:;=/\\|+>→]/g, '');
  const m = /^(\d{1,2})([A-Z])$/.exec(s) ?? /^([A-Z])(\d{1,2})$/.exec(s);
  if (!m) return { ok: false, error: `อ่าน “${raw.trim()}” ไม่ออก — ${FORMAT_HINT}` };
  const [numStr, letter] = /\d/.test(m[1]!) ? [m[1]!, m[2]!] : [m[2]!, m[1]!];
  const num = Number(numStr);
  if (num < 1 || num > GRID_N) return { ok: false, error: `ไม่มีรูปเลข ${numStr} — กลุ่ม 1 มีเลข 1–25` };
  if (!LETTERS.includes(letter)) return { ok: false, error: `ไม่มีรูป ${letter} — กลุ่ม 2 มีอักษร A–Y` };
  return { ok: true, num, letter };
}

export const pairKey = (num: number, letter: string) => `${num}${letter}`;
