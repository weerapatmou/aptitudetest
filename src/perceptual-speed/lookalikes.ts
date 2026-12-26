import type { DecoyType } from './types';

const SUBS: Array<[string, string, DecoyType]> = [
  ['6', '9', 'sixNine'],
  ['9', '6', 'sixNine'],
  ['3', '8', 'threeEight'],
  ['8', '3', 'threeEight'],
  ['1', '7', 'oneSeven'],
  ['7', '1', 'oneSeven'],
];

/** Every look-alike of n in 1–99, with its kind (reversal wins over a swap). */
export function lookalikes(n: number): Array<{ number: number; type: DecoyType }> {
  const s = String(n);
  const out = new Map<number, DecoyType>();
  if (s.length === 2 && s[0] !== s[1] && s[1] !== '0') out.set(Number(s[1]! + s[0]!), 'reversal');
  for (let i = 0; i < s.length; i++) {
    for (const [from, to, type] of SUBS) {
      if (s[i] !== from) continue;
      const m = Number(s.slice(0, i) + to + s.slice(i + 1));
      if (m >= 1 && m <= 99 && m !== n && !out.has(m)) out.set(m, type);
    }
  }
  return [...out.entries()].map(([number, type]) => ({ number, type }));
}

