import clsx from 'clsx';
import type { MatrixItem } from './types';
import { OPTION_LABELS } from './types';
import { MatrixPanel, positionMarks } from './Panel';
import { ATTR_NAME, ATTR_SHORT, RULE_NAME, brokenLines, ruleText, rowWords, valueName } from './describe';
import { gridN, maskLayout } from './generate/attributes';

/** Panel size: one scale for the matrix and the options. */
const PANEL = 'w-[var(--mx)] h-[var(--mx)]';

export function ItemView({
  item,
  number,
  picked,
  reveal,
  onPick,
}: {
  item: MatrixItem;
  number: number;
  picked: number | null;
  reveal: boolean;
  onPick?: (i: number) => void;
}) {
  return (
    <div className="[--mx:96px] sm:[--mx:112px] lg:[--mx:124px]">
      <div className="flex flex-col lg:flex-row gap-5 lg:gap-8 items-center lg:items-start justify-center">
        <div className="rounded-2xl border border-border bg-bg-card p-3">
          <div className="font-mono text-[11px] text-text-dim mb-2">ข้อ {number} · หาภาพช่องขวาล่าง</div>
          <div className="grid grid-cols-3 gap-1.5">
            {item.grid.map((p, i) =>
              i === 8 && !reveal ? (
                <div
                  key={i}
                  className={clsx(PANEL, 'rounded-md border-2 border-dashed border-accent/50 bg-bg flex items-center justify-center')}
                >
                  <span className="font-display text-3xl text-accent">?</span>
                </div>
              ) : (
                <div
                  key={i}
                  className={clsx(
                    'rounded-md border bg-white',
                    i === 8 ? 'border-correct ring-2 ring-correct/40' : 'border-border-strong/70',
                  )}
                >
                  <MatrixPanel layout={item.layout} panel={p} className={PANEL} title={`row ${Math.floor(i / 3) + 1} col ${(i % 3) + 1}`} />
                </div>
              ),
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-bg-card p-3">
          <div className="font-mono text-[11px] text-text-dim mb-2">ตัวเลือก</div>
          <div className="grid grid-cols-3 gap-2">
            {item.options.map((o, i) => {
              const isAns = i === item.answerIndex;
              const isPick = picked === i;
              return (
                <button
                  key={i}
                  type="button"
                  disabled={reveal || !onPick}
                  onClick={() => onPick?.(i)}
                  aria-pressed={isPick}
                  aria-label={`Option ${OPTION_LABELS[i]}`}
                  className={clsx(
                    'relative rounded-lg border-2 bg-white transition text-left flex flex-col',
                    reveal
                      ? isAns
                        ? 'border-correct ring-2 ring-correct/30'
                        : isPick
                          ? 'border-wrong'
                          : 'border-border'
                      : isPick
                        ? 'border-accent ring-2 ring-accent/30'
                        : 'border-border hover:border-accent/60',
                  )}
                >
                  <span
                    className={clsx(
                      'block px-1.5 pt-0.5 font-mono text-[12px] font-semibold leading-4',
                      reveal && isAns ? 'text-correct' : isPick ? 'text-accent' : 'text-text-dim',
                    )}
                  >
                    {OPTION_LABELS[i]}
                  </span>
                  <MatrixPanel
                    layout={item.layout}
                    panel={o}
                    className={PANEL}
                    marks={reveal && !isAns ? positionMarks(item.layout, o, item.grid[8]!) : undefined}
                  />
                  {reveal && (
                    <div className="flex flex-wrap justify-center gap-0.5 px-0.5 pb-1 min-h-5 w-[var(--mx)]">
                      {isAns ? (
                        <span className="rounded bg-correct/10 text-correct text-[10px] px-1 leading-4">ถูกทุกกฎ</span>
                      ) : (
                        item.broken[i]!.map((k) => (
                          <span key={k} className="rounded bg-wrong/10 text-wrong text-[10px] px-1 leading-4">
                            {ATTR_SHORT[k]}
                          </span>
                        ))
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {reveal && <Review item={item} picked={picked} />}
    </div>
  );
}

function MiniMask({ item, mask }: { item: MatrixItem; mask: number }) {
  const n = gridN(item.layout);
  const pts = maskLayout(mask, n);
  return (
    <svg viewBox="0 0 30 30" className="inline-block w-6 h-6 align-middle">
      <rect x={0.5} y={0.5} width={29} height={29} fill="white" stroke="#b8cdeb" />
      {Array.from({ length: n - 1 }, (_, i) => (
        <g key={i} stroke="#dce7f7">
          <line x1={((i + 1) * 30) / n} y1={0} x2={((i + 1) * 30) / n} y2={30} />
          <line x1={0} y1={((i + 1) * 30) / n} x2={30} y2={((i + 1) * 30) / n} />
        </g>
      ))}
      {pts.map(([u, v], i) => (
        <circle key={i} cx={u * 30} cy={v * 30} r={10 / n + 1} fill="#0b1b3f" />
      ))}
    </svg>
  );
}

function Review({ item, picked }: { item: MatrixItem; picked: number | null }) {
  const ruled = item.attrs.filter((a) => a.ruled);
  const fixed = item.attrs.filter((a) => !a.ruled);
  const right = picked === item.answerIndex;
  return (
    <div className="mt-5 max-w-3xl mx-auto rounded-2xl border border-border bg-bg-card p-4 md:p-5 space-y-4">
      <div className={clsx('text-sm font-semibold', picked === null ? 'text-text-dim' : right ? 'text-correct' : 'text-wrong')}>
        {picked === null
          ? `เว้นว่าง — คำตอบคือ ${OPTION_LABELS[item.answerIndex]}`
          : right
            ? `ถูก — ${OPTION_LABELS[item.answerIndex]} ตรงทุกกฎ`
            : `ผิด — คุณเลือก ${OPTION_LABELS[picked]} คำตอบคือ ${OPTION_LABELS[item.answerIndex]}`}
      </div>

      <div>
        <div className="font-mono text-[11px] text-text-dim mb-2">กฎของแต่ละแถว</div>
        <div className="space-y-3">
          {ruled.map((a) => (
            <div key={a.key} className="rounded-lg border border-border bg-bg/40 p-3">
              <div className="text-sm text-text">
                <span className="font-semibold">{ATTR_NAME[a.key].th}</span>{' '}
                <span className="text-text-dim text-xs">({ATTR_NAME[a.key].en})</span>
                <span className="ml-2 rounded bg-accent/10 text-accent text-[11px] px-1.5 py-0.5 font-mono">{RULE_NAME[a.rule.kind]}</span>
              </div>
              <div className="text-xs text-text-dim mt-1">{ruleText(item, a)}</div>
              <div className="mt-2 grid gap-1 text-xs text-text">
                {[0, 1, 2].map((r) => (
                  <div key={r} className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-text-dim w-10 shrink-0">แถว {r + 1}</span>
                    {a.key === 'position' ? (
                      <span className="flex items-center gap-1">
                        {[0, 1, 2].map((c) => (
                          <span key={c} className="flex items-center gap-1">
                            {c > 0 && <span className="text-text-dim">{a.rule.kind === 'union' || a.rule.kind === 'xor' ? (c === 1 ? (a.rule.kind === 'xor' ? '⊕' : '∪') : '=') : '→'}</span>}
                            <MiniMask item={item} mask={item.grid[r * 3 + c]!.position!} />
                          </span>
                        ))}
                      </span>
                    ) : (
                      <span className={clsx(r === 2 && 'font-semibold')}>
                        {formatRow(a.key, a.rule.kind, rowWords(item, a.key, r))}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
          {fixed.length > 0 && (
            <div className="text-xs text-text-dim">
              เหมือนกันทุกช่อง (Constant):{' '}
              {fixed
                .map((a) => (a.key === 'position' ? ATTR_NAME[a.key].th : `${ATTR_NAME[a.key].th} ${valueName(item.layout, a.key, item.grid[0]![a.key]!)}`))
                .join(' · ')}
            </div>
          )}
        </div>
      </div>

      <div>
        <div className="font-mono text-[11px] text-text-dim mb-2">ตัวเลือกผิด ผิดกฎข้อไหน</div>
        <ul className="space-y-1 text-xs">
          {item.options.map((_, i) =>
            i === item.answerIndex ? null : (
              <li key={i} className={clsx('flex gap-2', picked === i ? 'text-wrong' : 'text-text')}>
                <span className="font-mono font-semibold w-4 shrink-0">{OPTION_LABELS[i]}</span>
                <span>{brokenLines(item, i).join(' · ')}</span>
              </li>
            ),
          )}
        </ul>
      </div>
    </div>
  );
}

function formatRow(key: string, kind: string, words: string[]): string {
  if (key === 'number' && (kind === 'add' || kind === 'sub')) {
    const n = words.map((w) => w.replace(' รูป', ''));
    return `${n[0]} ${kind === 'add' ? '+' : '−'} ${n[1]} = ${n[2]}`;
  }
  return words.join(' → ');
}
