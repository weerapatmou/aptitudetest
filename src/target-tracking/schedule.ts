// Seeded question timeline for Target Tracking: onsets, answer windows and the
// working-memory ramp. Fixed in advance, so a seed replays the same run.

import { makeRng } from '@/rotation-puzzle/generate/rng';
import { estimateMs } from '@/dot-walking-test/speech';
import { makeKindItem, type VerbalItem, type VerbalKind, type VerbalLang } from '@/shared/verbal';
import { GRADE_SEC, QUESTION_PHASES } from './difficulty';

export type QuestionEvent = {
  id: number;
  /** Question starts (spoken) at t. */
  t: number;
  /** Spoken question is expected to end here (estimate). */
  spokenUntil: number;
  /** The answer is revealed here unless the user reveals it earlier. */
  answerUntil: number;
  /** ✓/✗ closes here. */
  gradeUntil: number;
  phase: number;
  item: VerbalItem;
};

/** Which third of the run a time falls in (0, 1, 2). */
export const phaseAt = (tMs: number, durationMs: number) => Math.min(2, Math.floor((3 * tMs) / durationMs));

export function buildQuestions(seed: number, durationMs: number, lang: VerbalLang, today: number): QuestionEvent[] {
  const rng = makeRng(seed ^ 0x7e57ab1e);
  const out: QuestionEvent[] = [];
  const seen = new Set<string>();
  let lastKind: VerbalKind | null = null;
  let t = rng.range(6, 9) * 1000;
  for (let i = 0; ; i++) {
    const ph = phaseAt(t, durationMs);
    const spec = QUESTION_PHASES[ph]!;
    // Next kind: from this phase's list, not the same kind twice in a row, no repeated question.
    let item: VerbalItem | null = null;
    for (let a = 0; a < 40 && !item; a++) {
      const kinds = spec.kinds.filter((k) => k !== lastKind);
      const r = makeRng(seed ^ Math.imul(i * 64 + a + 1, 0x9e3779b1));
      const cand = makeKindItem(r, r.pick(kinds), spec.load, today);
      if (!seen.has(cand.key)) item = cand;
    }
    if (!item) throw new Error(`target-tracking: no fresh question at ${i}`);
    const spokenUntil = t + estimateMs(item.speech[lang]);
    const answerUntil = spokenUntil + spec.answerSec * 1000;
    const gradeUntil = answerUntil + GRADE_SEC * 1000;
    if (gradeUntil > durationMs - 500) break;
    seen.add(item.key);
    lastKind = item.kind;
    out.push({ id: out.length, t, spokenUntil, answerUntil, gradeUntil, phase: ph, item });
    t = Math.max(t + rng.range(spec.gap[0], spec.gap[1]) * 1000, gradeUntil + 1500);
  }
  return out;
}

/** The question whose window [t, gradeUntil] contains time t, if any. */
export function questionAt(qs: QuestionEvent[], tMs: number): QuestionEvent | null {
  for (const q of qs) if (tMs >= q.t && tMs <= q.gradeUntil) return q;
  return null;
}
