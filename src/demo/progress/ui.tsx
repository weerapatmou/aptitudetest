import { ALL_TESTS, type TestId } from '../home/catalog';

export const testDef = (id: TestId) => ALL_TESTS.find((t) => t.id === id);

export function daysAgo(d: number | null): string {
  if (d === null) return 'ยังไม่เคยฝึก';
  if (d <= 0) return 'วันนี้';
  if (d === 1) return 'เมื่อวาน';
  return `${d} วันก่อน`;
}

export function SectionTitle({ title, meta }: { title: string; meta?: string }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-4">
      <h2 className="font-display text-xl font-medium text-text">{title}</h2>
      {meta && <span className="text-sm text-text-dim">{meta}</span>}
    </div>
  );
}
