// Exam-mode scoring. SIAP-style written tests deduct for wrong answers and
// allow blanks; the classic correction-for-guessing ("formula score") is
//   right − wrong / (k − 1)
// where k is the number of options per item. Under pure random guessing the
// expected formula score of a guessed item is 0, so guessing blind neither
// helps nor hurts on average — but a wrong hunch costs more than a blank.

export type PracticeMode = 'practice' | 'exam';

export type ExamTally = {
  right: number;
  wrong: number;
  blank: number;
  /** Options per item. Use `Infinity` (or 0) for free-entry answers: no penalty. */
  k: number;
};

/** Penalty per wrong answer: 1/(k−1); 0 for free-entry (k ≤ 1 or not finite). */
export function wrongPenalty(k: number): number {
  return Number.isFinite(k) && k > 1 ? 1 / (k - 1) : 0;
}

/** right − wrong/(k−1), rounded to 2 decimals. Never below −total. */
export function formulaScore({ right, wrong, k }: ExamTally): number {
  const s = right - wrong * wrongPenalty(k);
  return Math.round(s * 100) / 100;
}

export type ExamSummary = ExamTally & {
  total: number;
  raw: number;
  formula: number;
  /** Points lost to wrong answers (formula − raw, ≤ 0). */
  penalty: number;
  /**
   * What answering the wrong ones cost versus leaving them blank: the wrong
   * answers' penalty. 0 when nothing was wrong.
   */
  guessCost: number;
  /** Formula score as % of the item count (can be negative). */
  pct: number;
};

export function summarizeExam(t: ExamTally): ExamSummary {
  const total = t.right + t.wrong + t.blank;
  const formula = formulaScore(t);
  const penalty = Math.round((formula - t.right) * 100) / 100;
  return {
    ...t,
    total,
    raw: t.right,
    formula,
    penalty,
    guessCost: -penalty,
    pct: total > 0 ? Math.round((formula / total) * 1000) / 10 : 0,
  };
}

/** Count right / wrong / blank from per-item answers (`null` = blank). */
export function tallyAnswers<T>(
  answers: ReadonlyArray<T | null | undefined>,
  isCorrect: (answer: T, index: number) => boolean,
  k: number,
): ExamTally {
  let right = 0;
  let wrong = 0;
  let blank = 0;
  answers.forEach((a, i) => {
    if (a === null || a === undefined) blank++;
    else if (isCorrect(a, i)) right++;
    else wrong++;
  });
  return { right, wrong, blank, k };
}

/** mm:ss */
export function fmtClock(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
