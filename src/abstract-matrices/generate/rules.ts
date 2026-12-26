// The rule checker. Given the 3 rows (or columns) of one attribute, which
// rules explain them? The generator only builds constant / progression /
// distribute3 / add / sub / union / xor, but the checker also knows subRev,
// and, diff — so an item is rejected if one of those would explain the rows
// and point at another answer.

import type { AttrKey, Rule, RuleKind } from '../types';
import { domainValues, ringShift, type Domain } from './attributes';

export type Lines = number[][]; // 3 lines × 3 values

const ORDINAL_KINDS: RuleKind[] = ['constant', 'progression', 'distribute3'];
const NUMBER_KINDS: RuleKind[] = ['constant', 'progression', 'distribute3', 'add', 'sub', 'subRev'];
const SET_KINDS: RuleKind[] = ['constant', 'progression', 'distribute3', 'union', 'xor', 'and', 'diff'];

/** Every rule the checker considers for an attribute. */
export function catalogue(key: AttrKey, domain: Domain): RuleKind[] {
  if (domain.kind === 'set') return SET_KINDS;
  if (key === 'number') return NUMBER_KINDS;
  return ORDINAL_KINDS;
}

/** Rules a column may follow (arithmetic and logic are row-wise only). */
export const COLUMN_KINDS: RuleKind[] = ['constant', 'progression', 'distribute3'];

function stepOf(a: number, b: number, domain: Domain): number {
  if (domain.kind === 'ordinal' && domain.mod) return (((b - a) % domain.mod) + domain.mod) % domain.mod;
  return b - a;
}

function sameOrder(a: number[], b: number[]): boolean {
  return a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
}

/** Does `kind` explain all lines? Returns the rule (with its step) or null. */
export function fits(kind: RuleKind, lines: Lines, domain: Domain): Rule | null {
  switch (kind) {
    case 'constant':
      return lines.every((l) => l[0] === l[1] && l[1] === l[2]) ? { kind } : null;
    case 'progression': {
      if (domain.kind === 'set') {
        if (!lines.some((l) => l[0] !== l[1])) return null;
        for (let k = 1; k < domain.ring.length; k++) {
          if (lines.every((l) => ringShift(l[0]!, k, domain.ring) === l[1] && ringShift(l[1]!, k, domain.ring) === l[2]))
            return { kind, step: k };
        }
        return null;
      }
      const d = stepOf(lines[0]![0]!, lines[0]![1]!, domain);
      if (d === 0) return null;
      return lines.every((l) => stepOf(l[0]!, l[1]!, domain) === d && stepOf(l[1]!, l[2]!, domain) === d)
        ? { kind, step: domain.mod && d > domain.mod / 2 ? d - domain.mod : d }
        : null;
    }
    case 'distribute3': {
      const s = new Set(lines[0]);
      if (s.size !== 3) return null;
      for (const l of lines) if (!l.every((v) => s.has(v)) || new Set(l).size !== 3) return null;
      for (let i = 0; i < lines.length; i++)
        for (let j = i + 1; j < lines.length; j++) if (sameOrder(lines[i]!, lines[j]!)) return null;
      return { kind };
    }
    case 'add':
      return lines.every((l) => l[2] === l[0]! + l[1]!) ? { kind } : null;
    case 'sub':
      return lines.every((l) => l[2] === l[0]! - l[1]!) ? { kind } : null;
    case 'subRev':
      return lines.every((l) => l[2] === l[1]! - l[0]!) ? { kind } : null;
    case 'union':
      return lines.every((l) => l[2] === (l[0]! | l[1]!)) ? { kind } : null;
    case 'xor':
      return lines.every((l) => l[2] === (l[0]! ^ l[1]!)) ? { kind } : null;
    case 'and':
      return lines.every((l) => l[2] === (l[0]! & l[1]!)) ? { kind } : null;
    case 'diff':
      return lines.every((l) => l[2] === (l[0]! & ~l[1]!)) ? { kind } : null;
  }
}

export function rowsOf(values: number[]): Lines {
  return [values.slice(0, 3), values.slice(3, 6), values.slice(6, 9)];
}

export function colsOf(values: number[]): Lines {
  return [0, 1, 2].map((c) => [values[c]!, values[c + 3]!, values[c + 6]!]);
}

/** First rule of `kinds` that explains the lines, or null. */
export function explain(kinds: RuleKind[], lines: Lines, domain: Domain): Rule | null {
  for (const k of kinds) {
    const r = fits(k, lines, domain);
    if (r) return r;
  }
  return null;
}

/**
 * Every value the missing (bottom-right) cell could take so that some rule of
 * the catalogue explains all three rows. `values` holds the 9 cells
 * row-major; cell 8 is ignored.
 */
export function predict(key: AttrKey, domain: Domain, values: number[]): Set<number> {
  const kinds = catalogue(key, domain);
  const out = new Set<number>();
  const probe = values.slice();
  for (const x of domainValues(domain)) {
    probe[8] = x;
    if (explain(kinds, rowsOf(probe), domain)) out.add(x);
  }
  return out;
}
