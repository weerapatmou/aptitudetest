// Math Problem: one problem at a time, answered on an on-screen keypad.
//   normal:            a × b        (two 2-digit numbers)
//   normal + "+/−":    a × b ± c    (c up to 3 digits; mostly minus)
//   EZ:                (a ± b) × c  (3-digit a, b; c a round multiplier 20–110)
// No fixed count: the counter shows how many have been answered.

import type { Rng } from '@/rotation-puzzle/generate/rng';

export type Options = { plusMinus: boolean; ez: boolean };
export type Problem = { text: string; spoken: { en: string; th: string }; answer: number };

const OP_EN: Record<string, string> = { '×': 'times', '+': 'plus', '−': 'minus', then: ', then' };
const OP_TH: Record<string, string> = { '×': 'คูณ', '+': 'บวก', '−': 'ลบ', then: 'แล้ว' };

function say(tokens: (number | string)[]): { en: string; th: string } {
  return {
    en: tokens.map((t) => (typeof t === 'number' ? String(t) : OP_EN[t] ?? t)).join(' '),
    th: tokens.map((t) => (typeof t === 'number' ? String(t) : OP_TH[t] ?? t)).join(' '),
  };
}

export function makeProblem(rng: Rng, o: Options): Problem {
  if (o.ez) {
    const minus = rng.bool();
    let a = rng.int(100, 600);
    let b = rng.int(100, 500);
    if (minus && a <= b) [a, b] = [b + 1, a];
    const c = rng.int(2, 12) * 10;
    const inner = minus ? a - b : a + b;
    const op = minus ? '−' : '+';
    return { text: `(${a} ${op} ${b}) × ${c}`, spoken: say([a, op, b, 'then', '×', c]), answer: inner * c };
  }
  const a = rng.int(10, 100);
  const b = rng.int(10, 100);
  if (!o.plusMinus) return { text: `${a} × ${b}`, spoken: say([a, '×', b]), answer: a * b };
  const plus = rng.next() < 0.2;
  const c = rng.int(10, 1000);
  if (!plus && c > a * b) return { text: `${a} × ${b} + ${c}`, spoken: say([a, '×', b, '+', c]), answer: a * b + c };
  const op = plus ? '+' : '−';
  return { text: `${a} × ${b} ${op} ${c}`, spoken: say([a, '×', b, op, c]), answer: plus ? a * b + c : a * b - c };
}
