// Independent checks of a finished item, on the verification raster:
// exactly one option is pixel-identical to the model, every distractor
// differs by at least the level's floor and inside its bands, distractors
// differ from each other, and no simple feature singles out the answer.

import type { Pro1Level } from '@/pro1';
import { LEVELS } from './difficulty';
import { readable } from './glyph/model';
import { PX_PER_U2, components, diffCount, enclosedHoles, inkOf, maskBox, rasterize, sameRaster, type Raster } from './glyph/raster';
import type { Item } from './types';

export type Check = { ok: true } | { ok: false; reason: string };
const fail = (reason: string): Check => ({ ok: false, reason });

/** Simple features a test-wise candidate could compare across the five options. */
export function features(r: Raster): Record<'ink' | 'parts' | 'holes' | 'width' | 'height', number> {
  const b = maskBox(r) ?? [0, 0, 0, 0];
  return {
    ink: Math.round(inkOf(r) / (PX_PER_U2 / 2)), // half square units
    parts: components(r),
    holes: enclosedHoles(r),
    width: Math.round((b[2] - b[0]) * 2),
    height: Math.round((b[3] - b[1]) * 2),
  };
}

/** The option closest (summed pixel distance) to all the others, or −1 on a tie. */
export function medoidOf(rs: Raster[]): number {
  const cost = rs.map(() => 0);
  for (let i = 0; i < rs.length; i++)
    for (let j = i + 1; j < rs.length; j++) {
      const d = diffCount(rs[i]!, rs[j]!);
      cost[i]! += d;
      cost[j]! += d;
    }
  const best = Math.min(...cost);
  const at = cost.flatMap((c, i) => (c === best ? [i] : []));
  return at.length === 1 ? at[0]! : -1;
}

/** Index of the classic odd one out — the only option whose value differs while all others agree — or −1. */
export function oddOneOut(values: number[]): number {
  for (let i = 0; i < values.length; i++) {
    const others = values.filter((_, j) => j !== i);
    if (others.every((v) => v === others[0]) && values[i] !== others[0]) return i;
  }
  return -1;
}

/**
 * `deep` also re-runs the readability gates on every option (the generator
 * already ran them while building, so it skips them here; tests do not).
 */
export function checkItem(item: Item, level: Pro1Level, deep = true): Check {
  const spec = LEVELS[level];
  if (item.options.length !== 5) return fail('not 5 options');
  if (item.answer < 0 || item.answer > 4) return fail('answer out of range');
  const model = rasterize(item.model);
  const ink = inkOf(model);
  if (ink !== item.inkPx) return fail('ink mismatch');
  const rs = item.options.map((o) => rasterize(o.glyph));
  const same = rs.map((r) => sameRaster(r, model));
  if (same.filter(Boolean).length !== 1) return fail(`${same.filter(Boolean).length} options identical to the model`);
  if (!same[item.answer]) return fail('the key is not the identical option');
  if (item.options[item.answer]!.change !== null) return fail('the key carries a change');

  const floorPx = spec.floorU2 * PX_PER_U2;
  const bands = item.focal ? spec.focalBands : spec.bands;
  const lo = Math.min(...bands.map((b) => b[0]));
  const hi = Math.max(...bands.map((b) => b[1]));
  const kinds = new Set<string>();
  for (let i = 0; i < 5; i++) {
    if (i === item.answer) continue;
    const ch = item.options[i]!.change;
    if (!ch) return fail(`option ${i} has no change record`);
    const d = diffCount(model, rs[i]!);
    if (d !== ch.diffPx) return fail(`option ${i}: recorded diff ${ch.diffPx} ≠ ${d}`);
    if (d < floorPx) return fail(`option ${i}: change below floor`);
    const share = d / ink;
    if (share < lo - 1e-9 || share > hi + 1e-9) return fail(`option ${i}: change ${share.toFixed(3)} outside the level's bands`);
    if (deep && !readable(item.options[i]!.glyph, rs[i])) return fail(`option ${i}: unreadable`);
    kinds.add(ch.kind);
  }
  const changes = item.options.flatMap((o) => (o.change ? [o.change] : []));
  if (item.focal) {
    if (new Set(changes.map((c) => c.target)).size !== 1 || changes[0]!.target < 0) return fail('focal item: changes on more than one element');
    for (const k of kinds) if (changes.filter((c) => c.kind === k).length > 2) return fail('focal item: a kind used 3 times');
    if (medoidOf(rs) === item.answer) return fail('focal item: the key is the options\' medoid');
  } else if (kinds.size !== 4) return fail('change kinds repeat');
  for (let i = 0; i < 5; i++)
    for (let j = i + 1; j < 5; j++) if (diffCount(rs[i]!, rs[j]!) < floorPx) return fail(`options ${i} and ${j} too alike`);

  const fs = rs.map(features);
  for (const k of Object.keys(fs[0]!) as (keyof (typeof fs)[0])[])
    if (oddOneOut(fs.map((f) => f[k])) === item.answer) return fail(`answer is the odd one out on ${k}`);
  return { ok: true };
}
