import type { ApproxQuestion } from './types';

type Props = {
  question: ApproxQuestion;
  questionNumber: number;
  totalQuestions: number;
};

export function QuestionCard({ question, questionNumber, totalQuestions }: Props) {
  return (
    <div className="rounded-2xl border-2 border-accent/40 bg-bg-card p-5 md:p-7">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="font-mono text-[11px] first-letter:uppercase text-text-dim">
          Question {questionNumber} <span className="text-text-dim/50">/ {totalQuestions}</span>
        </div>
        <div className="font-mono text-[11px] first-letter:uppercase text-accent">
          Estimate · {question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1)}
        </div>
      </div>

      <p className="text-lg md:text-xl text-text leading-relaxed">{question.problem.prompt}</p>

      <div className="mt-4 font-mono text-xs text-text-dim">
        Pick the closest value · answer in{' '}
        <span className="text-text font-semibold">{question.problem.unit}</span>
      </div>
    </div>
  );
}
