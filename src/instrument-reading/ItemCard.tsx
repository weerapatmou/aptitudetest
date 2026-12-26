import { memo } from 'react';
import clsx from 'clsx';
import type { Dim, InstrumentKind, Item } from './types';
import { AircraftPicture } from './AircraftPicture';
import { Altimeter, AttitudeIndicator, HeadingIndicator, VerticalSpeed } from './Gauges';
import { OPTION_LABELS } from './generate';
import { describePicture, panelReadings, reasons } from './generate/explain';

const GAUGE_LABEL: Record<InstrumentKind, string> = {
  ai: 'ขอบฟ้าเทียม · Attitude',
  hi: 'เข็มทิศ · Heading',
  alt: 'ความสูง · Altitude',
  vsi: 'ไต่/ร่อน · VSI',
};

const DIMS: Dim[] = ['bank', 'pitch', 'heading'];
const CHIP: Record<Dim, string> = { bank: 'เอียง', pitch: 'หัว', heading: 'ทิศ' };

export const ItemCard = memo(function ItemCard({
  item,
  answer,
  revealed,
  onPick,
}: {
  item: Item;
  /** Picked option index, or null (blank). */
  answer: number | null;
  /** Show the review (practice: after picking; exam: after submit). */
  revealed: boolean;
  onPick: (optionIdx: number) => void;
}) {
  const showVsi = item.instruments.includes('vsi');
  const readings = panelReadings(item.panel, showVsi);
  const correct = item.options[item.correctIndex]!;
  const verdict = !revealed ? null : answer === null ? 'blank' : answer === item.correctIndex ? 'right' : 'wrong';

  return (
    <section
      className={clsx(
        'rounded-2xl border bg-bg-card p-3 md:p-5',
        verdict === 'right' ? 'border-correct/50' : verdict === 'wrong' ? 'border-wrong/50' : 'border-border',
      )}
      aria-label={`ข้อ ${item.number}`}
    >
      <div className="flex items-baseline gap-2 mb-3">
        <span className="font-display text-lg text-text">ข้อ {item.number}</span>
        <span className="text-xs text-text-dim">เลือกภาพที่ตรงกับเครื่องวัด</span>
        {verdict && (
          <span
            className={clsx(
              'ml-auto text-xs font-semibold',
              verdict === 'right' ? 'text-correct' : verdict === 'wrong' ? 'text-wrong' : 'text-text-dim',
            )}
          >
            {verdict === 'right' ? 'ถูก ✓' : verdict === 'wrong' ? 'ผิด ✗' : 'เว้นว่าง'}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <div
          className={clsx(
            'grid gap-2 md:gap-4 mx-auto w-full',
            item.instruments.length === 2
              ? 'grid-cols-2 max-w-[340px] md:max-w-[380px]'
              : 'grid-cols-2 max-w-[340px] md:grid-cols-4 md:max-w-[760px]',
          )}
        >
          {item.instruments.map((k) => (
            <figure key={k} className="min-w-0">
              {k === 'ai' && <AttitudeIndicator bank={item.panel.bank} pitch={item.panel.pitch} />}
              {k === 'hi' && <HeadingIndicator heading={item.panel.heading} />}
              {k === 'alt' && <Altimeter altitude={item.panel.altitude} />}
              {k === 'vsi' && <VerticalSpeed fpm={item.panel.vsi} />}
              <figcaption className="mt-1 text-center text-[10.5px] leading-tight text-text-dim">{GAUGE_LABEL[k]}</figcaption>
              {revealed && (
                <div className="text-center text-[11px] leading-tight text-accent font-semibold mt-0.5">{readings[k]}</div>
              )}
            </figure>
          ))}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3 min-w-0">
          {item.options.map((o, i) => {
            const isAnswer = i === item.correctIndex;
            const picked = answer === i;
            const diffs = item.diffs[i]!;
            return (
              <button
                key={i}
                type="button"
                onClick={() => onPick(i)}
                disabled={revealed}
                aria-pressed={picked}
                aria-label={`ตัวเลือก ${OPTION_LABELS[i]}`}
                className={clsx(
                  'relative rounded-xl overflow-hidden border-2 text-left transition flex flex-col',
                  revealed
                    ? isAnswer
                      ? 'border-correct'
                      : picked
                        ? 'border-wrong'
                        : 'border-border opacity-80'
                    : picked
                      ? 'border-accent ring-2 ring-accent/30'
                      : 'border-border hover:border-accent/60',
                )}
              >
                <AircraftPicture picture={o} elev={item.camElev} ghost={revealed && picked && !isAnswer ? correct : null} />
                <span
                  className={clsx(
                    'absolute top-1 left-1 min-w-6 h-6 px-1.5 rounded-md text-xs font-semibold grid place-items-center',
                    picked ? 'bg-accent text-bg' : 'bg-bg-card/90 text-text border border-border',
                    revealed && isAnswer && 'bg-correct text-bg border-correct',
                    revealed && picked && !isAnswer && 'bg-wrong text-bg border-wrong',
                  )}
                >
                  {OPTION_LABELS[i]}
                </span>
                {revealed && (
                  <span className="flex gap-1 justify-center py-1 bg-bg-card border-t border-border">
                    {DIMS.map((d) => {
                      const bad = diffs.includes(d);
                      return (
                        <span
                          key={d}
                          className={clsx(
                            'px-1.5 py-px rounded text-[10px] font-semibold leading-tight',
                            bad ? 'bg-wrong text-bg' : 'bg-correct/90 text-bg',
                          )}
                        >
                          {CHIP[d]} {bad ? '✗' : '✓'}
                        </span>
                      );
                    })}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {revealed && (
        <ul className="mt-3 space-y-1 text-xs leading-relaxed">
          {item.options.map((o, i) => {
            const isAnswer = i === item.correctIndex;
            const picked = answer === i;
            return (
              <li
                key={i}
                className={clsx(
                  'rounded-md px-2 py-1',
                  isAnswer ? 'bg-correct/10 text-text' : picked ? 'bg-wrong/10 text-text' : 'text-text-dim',
                )}
              >
                <span className={clsx('font-semibold mr-1', isAnswer ? 'text-correct' : picked ? 'text-wrong' : 'text-text-dim')}>
                  {OPTION_LABELS[i]}
                  {picked ? ' (คุณเลือก)' : ''}
                </span>
                {isAnswer
                  ? `ตรงกับเครื่องวัดทุกอย่าง — ${describePicture(o)}`
                  : reasons(o, item.diffs[i]!, item.panel, showVsi).join(' · ')}
              </li>
            );
          })}
          {answer !== null && answer !== item.correctIndex && (
            <li className="text-[11px] text-text-dim px-2">
              เส้นประสีเขียวบนภาพที่คุณเลือก = ปีก ลำตัว และครีบหาง ตามที่เครื่องวัดแสดง
            </li>
          )}
        </ul>
      )}
    </section>
  );
});
