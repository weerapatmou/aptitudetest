// Row and sheet invariants. The generator rejects anything with an issue; the
// tests run the same checks over many seeds.

import type { Pro1Level } from '@/pro1';
import { LEVELS, MAX_ERRORS, MAX_RUN } from './difficulty';
import { applyEdits, gapBetween } from './edits';
import { osaDistance } from './osa';
import { anatomy, answerQuotas, lookalikesOf, positions } from './rules';
import { nameOf, type Edit, type Field, type Item, type Sheet } from './types';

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
      if (gapBetween(e, edits[j]!) < 2) issues.push(`${field}: edits ${i}/${j} closer than 2 characters`);
    if (e.type === 'swap' && (e.from.length !== 2 || e.from[0] === e.from[1] || e.to !== e.from[1]! + e.from[0]!))
      issues.push(`${field}: bad swap`);
    if (e.type === 'sub' && (e.from === e.to || e.to.length !== 1)) issues.push(`${field}: bad sub`);
    if (e.type === 'sub' && !!e.lookalike !== lookalikesOf(e.from, field, true).includes(e.to))
      issues.push(`${field}: look-alike flag`);
    if (e.type === 'del' && !!e.repeat !== (original[e.pos - 1] === e.from || original[e.pos + 1] === e.from))
      issues.push(`${field}: repeat flag`);
    if (spec.lookalikeP === 0 && e.lookalike) issues.push(`${field}: look-alike at a level without them`);
    if (field === 'number' && e.to === 'O' && level !== 'hard') issues.push(`${field}: 0 → O below hard`);
    // Placement follows the level's rule.
    if (!positions(a, e.type, spec).includes(e.pos)) issues.push(`${field}: edit ${i} placed outside the level's rule`);
  });
}

export function checkItem(item: Item, level: Pro1Level): string[] {
  const spec = LEVELS[level];
  const issues: string[] = [];
  const { left, right, edits } = item;
  if (item.answer !== edits.length) issues.push('answer ≠ edits');
  if (item.answer < 0 || item.answer > MAX_ERRORS) issues.push('answer out of range');
  if (!/^[A-Z][a-z]+$/.test(left.surname) || !/^[A-Z][a-z]+$/.test(left.first)) issues.push('name not plain letters');
  if (!/^[1-9][0-9]+$/.test(left.number)) issues.push('number not digits');
  if (!inLen(left.surname, spec.surnameLen) || !inLen(left.first, spec.firstLen)) issues.push('name length');
  if (!inLen(left.number, spec.numberLen)) issues.push('number length');
  if (left.surname === left.first) issues.push('surname = first name');
  // Copies stay well-formed: letters only in names (digits never), digits (and the hard 0 → O) in numbers.
  const m = /^([A-Za-z]+), ([A-Za-z]+)$/.exec(right.name);
  if (!m) issues.push('copy name malformed');
  if (!/^[0-9O]+$/.test(right.number)) issues.push('copy number malformed');
  const nameEdits = edits.filter((e) => e.field === 'name');
  const numEdits = edits.filter((e) => e.field === 'number');
  checkField(issues, 'name', nameOf(left), right.name, nameEdits, level);
  checkField(issues, 'number', left.number, right.number, numEdits, level);
  // Whole row as read: both fields together still count exactly `answer`.
  const whole = osaDistance(`${nameOf(left)} ${left.number}`, `${right.name} ${right.number}`);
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
  const answers = sheet.items.map((it) => it.answer);
  const quota = answerQuotas(sheet.level, n);
  const counts = [0, 1, 2, 3, 4].map((v) => answers.filter((a) => a === v).length);
  if (counts.some((c, v) => c !== quota[v])) issues.push(`answer counts ${counts.join(',')} ≠ quota ${quota.join(',')}`);
  if (longestRun(answers) > MAX_RUN) issues.push('answer run too long');
  const surnames = sheet.items.map((it) => it.left.surname);
  if (new Set(surnames).size !== surnames.length) issues.push('surname repeated');
  sheet.items.forEach((it, i) => {
    for (const s of checkItem(it, sheet.level)) issues.push(`row ${i + 1}: ${s}`);
  });
  return issues;
}
