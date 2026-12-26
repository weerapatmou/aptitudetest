import type { PracticeMode } from './scoring';

/**
 * Practice / Exam switch for a settings screen. Exam = strict timer, no
 * feedback until submit, blanks allowed, wrong answers cost 1/(k−1).
 */
export function ExamModeToggle({
  value,
  onChange,
  freeEntry = false,
}: {
  value: PracticeMode;
  onChange: (m: PracticeMode) => void;
  /** Free-entry answers: no penalty, so don't mention it. */
  freeEntry?: boolean;
}) {
  const opt = (m: PracticeMode, label: string) => (
    <button
      type="button"
      onClick={() => onChange(m)}
      aria-pressed={value === m}
      className={
        'flex-1 px-3 py-2 rounded-lg text-sm font-semibold transition border ' +
        (value === m ? 'bg-accent text-bg border-accent' : 'bg-bg-card text-text border-border hover:border-accent/50')
      }
    >
      {label}
    </button>
  );
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        {opt('practice', 'ฝึก (Practice)')}
        {opt('exam', 'จำลองสอบ (Exam)')}
      </div>
      <p className="text-xs text-text-dim leading-relaxed">
        {value === 'exam'
          ? freeEntry
            ? 'จับเวลาเข้ม ไม่เฉลยจนกว่าจะส่ง เว้นว่างได้'
            : 'จับเวลาเข้ม ไม่เฉลยจนกว่าจะส่ง เว้นว่างได้ — ตอบผิดหักคะแนน แบบข้อเขียนจริง ไม่แน่ใจเลยให้เว้นไว้'
          : 'ดูเฉลยและคำอธิบายได้ทันที เหมาะกับการทำความเข้าใจรูปแบบข้อสอบ'}
      </p>
    </div>
  );
}
