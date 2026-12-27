// Row and sheet invariants. The generator rejects anything with an issue; the
// tests run the same checks over many seeds.

import type { Pro1Level } from '@/pro1';
import { LEVELS, MAX_RUN } from './difficulty';
import { applyEdits } from './edits';
import { osaDistance } from './osa';
import { anatomy, gapOk, letterBounds, lookalikesOf, positions } from './rules';
import { ROW_FORMAT, SCALES, choiceOf, lineOf, nameOf, type Edit, type Field, type Item, type Sheet } from './types';

const inLen = (s: string, [lo, hi]: [number, number]) => s.length >= lo && s.length <= hi;

function checkField(issues: string[], field: Field, original: string, copy: string, edits: Edit[], level: Pro1Level) {
  const spec = LEVELS[level];
  if (applyEdits(original, edits) !== copy) issues.push(`${field}: copy does not match its edits`);
  // The counting rule, proven: the least number of error units equals the errors applied.
  const d = osaDistance(original, copy);
  if (d !== edits.length) issues.push(`${field}: distance ${d} ≠ ${edits.length} edits`);
  if (edits.length > spec.maxPerField[field]) issues.push(`${field}: too many edits`);
  const a = anatomy(original, field);
  edits.forEach((e, i) => {
    // Each edit alone is exactly one error unit (a swap of equal letters would be 0).
    if (osaDistance(original, applyEdits(original, [e])) !== 1) issues.push(`${field}: edit ${i} is not one unit`);
    for (let j = i + 1; j < edits.length; j++)
      if (!gapOk(e, edits[j]!, spec)) issues.push(`${field}: edits ${i}/${j} closer than the level allows`);
    if (e.type === 'swap' && (e.from.length !== 2 || e.from[0] === e.from[1] || e.to !== e.from[1]! + e.from[0]!))
      issues.push(`${field}: bad swap`);
    if (e.type === 'sub' && (e.from === e.to || e.to.length !== 1)) issues.push(`${field}: bad sub`);
    if (e.type === 'sub' && !!e.lookalike !== lookalikesOf(e.from, field).includes(e.to)) issues.push(`${field}: look-alike flag`);
    if (e.type === 'del' && !!e.repeat !== (original[e.pos - 1] === e.from || original[e.pos + 1] === e.from))
      issues.push(`${field}: repeat flag`);
    if (spec.lookalikeP === 0 && e.lookalike) issues.push(`${field}: look-alike at a level without them`);
    if (field === 'number' && (e.type === 'del' || e.type === 'ins')) issues.push('number: only changed or swapped digits');
    // Placement follows the level's rule.
    if (!positions(a, e.type, spec).includes(e.pos)) issues.push(`${field}: edit ${i} placed outside the level's rule`);
  });
}

export function checkItem(item: Item, level: Pro1Level): string[] {
  const spec = LEVELS[level];
  const issues: string[] = [];
  const { left, right, edits } = item;
  if (item.answer !== edits.length) issues.push('answer ≠ edits');
  if (item.answer < 0 || item.answer > spec.maxErrors) issues.push('answer out of range');
  if (!ROW_FORMAT.test(lineOf(left))) issues.push('LINE A not FIRST LAST NN:NNNNNN');
  if (!inLen(left.first, spec.firstLen) || !inLen(left.last, spec.lastLen)) issues.push('name length');
  if (left.first === left.last) issues.push('first = last name');
  // LINE B stays well-formed: upper-case letters in the name, NN:NNNNNN in the number.
  if (!/^[A-Z]+ [A-Z]+$/.test(right.name)) issues.push('LINE B name malformed');
  if (!/^[0-9]{2}:[0-9]{6}$/.test(right.number)) issues.push('LINE B number malformed');
  const nameEdits = edits.filter((e) => e.field === 'name');
  const numEdits = edits.filter((e) => e.field === 'number');
  checkField(issues, 'name', nameOf(left), right.name, nameEdits, level);
  checkField(issues, 'number', left.number, right.number, numEdits, level);
  // Whole line as read: both fields together still count exactly `answer`.
  const whole = osaDistance(lineOf(left), `${right.name} ${right.number}`);
  if (whole !== item.answer) issues.push(`row distance ${whole} ≠ ${item.answer}`);
  return issues;
}

/** Longest run of one value. */
export function longestRun(xs: number[]): number {
  let best = 0;
  let run = 0;
  xs.forEach((x, i) => {
    run = i > 0 && xs[i - 1] === x ? run + 1 : 1;
    best = Math.max(best, run);
  });
  return best;
}

export function checkSheet(sheet: Sheet, n: number): string[] {
  const issues: string[] = [];
  if (sheet.items.length !== n) issues.push('row count');
  const letters = sheet.items.map((it) => choiceOf(it.answer, sheet.scale));
  const [lo, hi] = letterBounds(sheet.scale, n);
  const counts = SCALES[sheet.scale].letters.map((_, v) => letters.filter((a) => a === v).length);
  if (counts.some((c) => c < lo || c > hi)) issues.push(`letter counts ${counts.join(',')} not within ${lo}–${hi}`);
  if (longestRun(letters) > MAX_RUN) issues.push('answer run too long');
  const lasts = sheet.items.map((it) => it.left.last);
  if (new Set(lasts).size !== lasts.length) issues.push('surname repeated');
  sheet.items.forEach((it, i) => {
    for (const s of checkItem(it, sheet.level)) issues.push(`row ${i + 1}: ${s}`);
  });
  return issues;
}
