// The rule library used to prove an item has exactly one answer.
//
// The generator only builds `const`, `step` and `inter` rules. The checker
// knows more readings a test-taker might reasonably form from frames 1–5 of
// one attribute, and an item is rejected if any reading that fits frames 1–5
// predicts something else for frame 6 or 7:
//
//   const      nothing changes
//   step       the same change every frame (wraps on cyclic attributes)
//   cycle2/3/4 a block of 2, 3 or 4 frames repeats
//   grow       the change grows by a fixed amount each frame (45°, 90°, 135°…)
//   osc        back and forth between two extremes (a pendulum)
//   inter      odd frames and even frames each follow their own const/step
//
// Attributes are independent, so a rule set is one reading per attribute and
// the item is unique iff every attribute has exactly one predicted
// (frame 6, frame 7) pair.

import { add, diff, type Domain } from './attrs';

export type RuleName = 'const' | 'step' | 'cycle2' | 'cycle3' | 'cycle4' | 'grow' | 'osc' | 'inter';

export const RULE_LIBRARY: RuleName[] = ['const', 'step', 'cycle2', 'cycle3', 'cycle4', 'grow', 'osc', 'inter'];

export type Prediction = { rule: RuleName; v6: number; v7: number };

function allEqual(xs: number[]): boolean {
  return xs.every((x) => x === xs[0]);
}

function diffsOf(dom: Domain, v: number[]): number[] {
  const out: number[] = [];
  for (let i = 1; i < v.length; i++) out.push(diff(dom, v[i - 1]!, v[i]!));
  return out;
}

/** Smallest period of a block (its length if none shorter). */
function minPeriod(block: number[]): number {
  for (let p = 1; p < block.length; p++) {
    if (block.length % p !== 0) continue;
    let ok = true;
    for (let i = p; i < block.length && ok; i++) if (block[i] !== block[i - p]) ok = false;
    if (ok) return p;
  }
  return block.length;
}

/** Every prediction of every library rule that fits the five shown values. */
export function predictions(dom: Domain, v: number[]): Prediction[] {
  if (v.length !== 5) throw new Error('need frames 1–5');
  const out: Prediction[] = [];
  const push = (rule: RuleName, a: number | null, b: number | null) => {
    if (a === null || b === null) return;
    out.push({ rule, v6: a, v7: b });
  };
  const nominal = dom.type === 'nominal';

  // const
  if (allEqual(v)) push('const', v[0]!, v[0]!);

  const d = diffsOf(dom, v);

  // step
  if (!nominal && d[0] !== 0 && allEqual(d)) {
    const a = add(dom, v[4]!, d[0]!);
    push('step', a, a === null ? null : add(dom, a, d[0]!));
  }

  // cycleP: v[i] = v[i−P], minimal period P, not constant
  for (const P of [2, 3, 4] as const) {
    let ok = true;
    for (let i = P; i < 5 && ok; i++) if (v[i] !== v[i - P]) ok = false;
    const block = v.slice(0, P);
    if (ok && !allEqual(block) && minPeriod(block) === P) push(`cycle${P}`, v[5 - P]!, v[6 - P]!);
  }

  if (!nominal) {
    // grow: differences form an arithmetic progression with a non-zero increment
    const e = d[1]! - d[0]!;
    if (e !== 0 && d[2]! - d[1]! === e && d[3]! - d[2]! === e) {
      const a = add(dom, v[4]!, d[3]! + e);
      push('grow', a, a === null ? null : add(dom, a, d[3]! + 2 * e));
    }

    // osc: equal-size moves that reverse only at the extremes
    const s = Math.abs(d[0]!);
    if (s > 0 && d.every((x) => Math.abs(x) === s) && d.some((x, i) => i > 0 && Math.sign(x) !== Math.sign(d[i - 1]!))) {
      const u = [0];
      for (const x of d) u.push(u[u.length - 1]! + x);
      const lo = Math.min(...u);
      const hi = Math.max(...u);
      let turnsOk = true;
      const turnedAt = new Set<number>();
      for (let i = 1; i < 4; i++) {
        if (Math.sign(d[i]!) !== Math.sign(d[i - 1]!)) {
          if (u[i] !== lo && u[i] !== hi) turnsOk = false;
          turnedAt.add(u[i]!);
        }
      }
      if (turnsOk) {
        // Bounce at observed extremes; where an extreme was never a turning
        // point the series might also run on past it, so both are readings.
        const walk = (bounceUnseen: boolean): [number, number] => {
          let pos = u[4]!;
          let dir = Math.sign(d[3]!);
          const res: number[] = [];
          for (let k = 0; k < 2; k++) {
            let next = pos + dir * s;
            const beyond = next > hi || next < lo;
            const edge = next > hi ? hi : lo;
            if (beyond && (turnedAt.has(edge) || bounceUnseen)) {
              dir = -dir;
              next = pos + dir * s;
            }
            res.push(next);
            pos = next;
          }
          return [res[0]!, res[1]!];
        };
        for (const bounce of [true, false]) {
          const [a, b] = walk(bounce);
          push('osc', add(dom, v[0]!, a), add(dom, v[0]!, b));
        }
      }
    }
  }

  // inter: odd frames (1,3,5) const or step; even frames (2,4) const or step.
  {
    const odd = [v[0]!, v[2]!, v[4]!];
    const even = [v[1]!, v[3]!];
    if (nominal) {
      if (allEqual(odd) && allEqual(even)) push('inter', even[0]!, odd[0]!);
    } else {
      const do1 = diff(dom, odd[0]!, odd[1]!);
      const do2 = diff(dom, odd[1]!, odd[2]!);
      if (do1 === do2) {
        const de = diff(dom, even[0]!, even[1]!);
        push('inter', add(dom, even[1]!, de), add(dom, odd[2]!, do1));
      }
    }
  }
  return out;
}

/** Distinct predicted (frame 6, frame 7) pairs. */
export function predictedPairs(dom: Domain, v: number[]): Array<[number, number]> {
  const seen = new Map<string, [number, number]>();
  for (const p of predictions(dom, v)) seen.set(`${p.v6},${p.v7}`, [p.v6, p.v7]);
  return [...seen.values()];
}
