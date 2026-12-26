import type { Arrangement, Choice, DistractorKind } from '../types';
import type { Rng } from './rng';
import { hiddenCubes } from './counting';

type Candidate = { value: number; kind: DistractorKind; rationale: string };

/**
 * Half-width of the band every wrong answer must fall in: ±35% of the answer,
 * but never narrower than ±3 so even a 6-cube stack can put three wrong
 * answers on one side of the correct one.
 */
export function distractorRadius(total: number): number {
  return Math.max(3, Math.round(total * 0.35));
}

function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

/** Meaningful miscounts — the errors a solver actually makes on this stack. */
function semanticCandidates(a: Arrangement): Candidate[] {
  const total = a.total;
  const hidden = hiddenCubes(a);
  const out: Candidate[] = [];
  if (hidden > 0) {
    out.push({
      value: total - hidden,
      kind: 'visible-only',
      rationale: `Counted only the cubes you can see — forgot the ${plural(hidden, 'hidden support cube')}`,
    });
  }
  const back = a.height[0]![0]!;
  if (back > 0) {
    out.push({
      value: total - back,
      kind: 'missed-back-column',
      rationale: `Skipped the back corner column (${plural(back, 'cube')})`,
    });
  }
  const front = a.height[a.cols - 1]![a.rows - 1]!;
  if (front > 0) {
    out.push({
      value: total + front,
      kind: 'double-counted-corner',
      rationale: `Counted the front corner column (${plural(front, 'cube')}) twice — it shows on both the left and right faces`,
    });
  }
  let maxH = 0;
  for (const col of a.height) for (const h of col) maxH = Math.max(maxH, h);
  let topLayer = 0;
  for (const col of a.height) for (const h of col) if (h === maxH) topLayer++;
  out.push({
    value: total + topLayer,
    kind: 'top-layer-twice',
    rationale: `Counted the top layer (${plural(topLayer, 'cube')}) twice`,
  });
  return out;
}

/**
 * Build 4 numeric choices (3 distractors + the correct total), shuffled.
 *
 * No shortcuts: every wrong answer lies within ±35% of the answer (see
 * `distractorRadius`), and the correct answer's rank among the four values is
 * drawn uniformly — smallest, 2nd, 3rd or largest equally often — so "pick the
 * biggest plausible number" never works. Meaningful miscounts (forgetting the
 * hidden cubes, double-counting the corner column…) are used whenever they fit
 * the chosen side; the rest are nearby miscounts.
 */
export function buildOptions(a: Arrangement, rng: Rng): Choice[] {
  const total = a.total;
  const r = distractorRadius(total);
  const lo = Math.max(1, total - r);
  const hi = total + r;
  const below = rng.int(0, 4); // how many wrong answers sit below the correct one
  const above = 3 - below;

  const semantic = rng.shuffle(semanticCandidates(a));
  const used = new Set<number>([total]);
  const picked: Candidate[] = [];

  const take = (want: number, side: -1 | 1) => {
    let got = 0;
    const inSide = (v: number) => (side < 0 ? v >= lo && v < total : v > total && v <= hi);
    for (const c of semantic) {
      if (got >= want) break;
      if (inSide(c.value) && !used.has(c.value)) {
        used.add(c.value);
        picked.push(c);
        got++;
      }
    }
    // Fill with nearby miscounts on the same side, favouring small slips
    // (random jitter keeps the exact spacing unpredictable).
    const pool: Array<{ v: number; key: number }> = [];
    for (let v = side < 0 ? lo : total + 1; side < 0 ? v < total : v <= hi; v++) {
      if (!used.has(v)) pool.push({ v, key: Math.abs(v - total) + rng.next() * r * 0.75 });
    }
    pool.sort((p, q) => p.key - q.key);
    for (const { v } of pool) {
      if (got >= want) break;
      used.add(v);
      const d = Math.abs(v - total);
      picked.push(
        d === 1
          ? { value: v, kind: 'off-by-one', rationale: 'Off by 1 — one cube missed or counted twice' }
          : {
              value: v,
              kind: 'near-miss',
              rationale: `Off by ${d} — lost track while counting; go column by column, back to front`,
            },
      );
      got++;
    }
    if (got < want) throw new Error('cube-counting: distractor band too narrow');
  };
  take(below, -1);
  take(above, 1);

  const choices: Choice[] = [
    {
      value: total,
      isCorrect: true,
      kind: 'correct',
      rationale: 'Includes all visible cubes plus the hidden support cubes underneath',
    },
    ...picked.map<Choice>((d) => ({
      value: d.value,
      isCorrect: false,
      kind: d.kind,
      rationale: d.rationale,
    })),
  ];

  return rng.shuffle(choices);
}
