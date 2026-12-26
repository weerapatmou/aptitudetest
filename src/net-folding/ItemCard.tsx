import { useMemo, useState } from 'react';
import clsx from 'clsx';
import { itemLayout, NET_OPTION_BOX, OPTION_BOX, STEM_NET_BOX, STEM_VIEW_BOX } from './layout';
import { FoldPlayer, NetSvg, SolidSvg } from './render';
import { reasonText, trueCounterpart } from './review';
import type { NetItem } from './types';

const LETTERS = ['A', 'B', 'C', 'D'];
const RED = '#dc2626';
const GREEN = '#16a34a';

export function ItemCard({
  item,
  index,
  answer,
  revealed,
  canCheck,
  onPick,
  onCheck,
}: {
  item: NetItem;
  index: number;
  answer: number | null;
  revealed: boolean;
  canCheck: boolean;
  onPick: (k: number) => void;
  onCheck: () => void;
}) {
  const lay = useMemo(() => itemLayout(item), [item]);
  const forward = item.direction === 'forward';
  return (
    <section className="rounded-2xl border border-border bg-bg-card p-4 md:p-5" data-item={index}>
      <div className="flex items-baseline gap-2 mb-3">
        <span className="font-mono text-accent font-semibold">{index + 1}.</span>
        <h3 className="text-[15px] text-text">
          {forward ? 'พับแบบคลี่นี้แล้วจะได้กล่องแบบใด' : 'กล่องนี้พับมาจากแบบคลี่ใด'}
          {item.kind !== 'cube' && (
            <span className="ml-2 text-xs text-text-dim">({item.kind === 'box' ? 'กล่อง 1×1×2' : 'ปริซึมสามเหลี่ยม'})</span>
          )}
        </h3>
        {revealed && (
          <span className={clsx('ml-auto font-mono text-sm', answer === item.correctIndex ? 'text-correct' : 'text-wrong')}>
            {answer === null ? 'ไม่ได้ตอบ' : answer === item.correctIndex ? '✓ ถูก' : '✗ ผิด'}
          </span>
        )}
      </div>

      <div className={clsx('flex flex-col gap-4', forward ? 'lg:flex-row lg:items-center' : 'lg:flex-row lg:items-start')}>
        <div className="flex justify-center shrink-0 rounded-xl bg-bg border border-border/60 p-2">
          {item.direction === 'forward' ? (
            <NetSvg net={item.net} px={lay.stemScale} w={STEM_NET_BOX.w} h={STEM_NET_BOX.h} title="แบบคลี่" />
          ) : (
            <SolidSvg view={item.stem} px={lay.stemScale} w={STEM_VIEW_BOX} h={STEM_VIEW_BOX} title="กล่องโจทย์" />
          )}
        </div>
        <div className={clsx('grid gap-2 flex-1', forward ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-1 sm:grid-cols-2')}>
          {item.options.map((_, k) => {
            const picked = answer === k;
            const isAns = k === item.correctIndex;
            const e = item.errors[k];
            const hl = revealed && e && e.glyphs.length ? { glyphs: e.glyphs, color: RED } : undefined;
            return (
              <button
                key={k}
                onClick={() => onPick(k)}
                aria-pressed={picked}
                aria-label={`ตัวเลือก ${LETTERS[k]}`}
                className={clsx(
                  'relative flex items-center justify-center rounded-xl border-2 bg-bg transition p-1',
                  revealed
                    ? isAns
                      ? 'border-correct bg-correct/5'
                      : picked
                        ? 'border-wrong bg-wrong/5'
                        : 'border-border'
                    : picked
                      ? 'border-accent bg-accent/5'
                      : 'border-border hover:border-accent/50',
                )}
              >
                <span
                  className={clsx(
                    'absolute top-1.5 left-1.5 w-6 h-6 rounded-full inline-flex items-center justify-center font-mono text-[11px] font-semibold',
                    picked ? 'bg-accent text-bg' : 'bg-bg-card border border-border text-text-dim',
                  )}
                >
                  {LETTERS[k]}
                </span>
                {item.direction === 'forward' ? (
                  <SolidSvg view={item.options[k]!} px={lay.optionScale} w={OPTION_BOX} h={OPTION_BOX} highlight={hl} />
                ) : (
                  <NetSvg net={item.options[k]!} px={lay.optionScale} w={NET_OPTION_BOX.w} h={NET_OPTION_BOX.h} highlight={hl} />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {!revealed && canCheck && (
        <div className="mt-3 flex justify-end">
          <button
            onClick={onCheck}
            disabled={answer === null}
            className="px-4 py-2 rounded-lg border border-accent/40 text-accent hover:bg-accent/10 font-mono text-xs disabled:opacity-40"
          >
            ตรวจข้อนี้
          </button>
        </div>
      )}
      {revealed && <Review item={item} answer={answer} px={lay.stemScale} />}
    </section>
  );
}

function Review({ item, answer, px }: { item: NetItem; answer: number | null; px: number }) {
  const firstWrong = answer !== null && answer !== item.correctIndex ? answer : item.errors.findIndex((e) => e !== null);
  const [sel, setSel] = useState(firstWrong);
  const net = item.direction === 'forward' ? item.net : item.options[item.correctIndex]!;
  const e = item.errors[sel];
  const counterpart =
    item.direction === 'forward' && e && e.type !== 'opposite' ? trueCounterpart(item, item.options[sel]!) : null;
  const optScale = itemLayout(item).optionScale;
  return (
    <div className="mt-4 rounded-xl border border-border bg-bg p-3 md:p-4">
      <div className="flex flex-col md:flex-row gap-4">
        <div className="shrink-0">
          <div className="font-mono text-[11px] text-text-dim mb-1">
            {item.direction === 'forward' ? 'พับแบบคลี่ทีละขั้น' : `พับแบบคลี่ที่ถูก (${LETTERS[item.correctIndex]})`}
          </div>
          <FoldPlayer
            net={net}
            px={Math.min(px, 56)}
            w={300}
            h={230}
            highlight={item.direction === 'forward' && e && e.glyphs.length ? { glyphs: e.glyphs, color: RED } : undefined}
          />
        </div>
        <div className="flex-1 min-w-0">
          <ul className="space-y-1.5">
            {item.options.map((_, k) => (
              <li key={k}>
                <button
                  onClick={() => item.errors[k] && setSel(k)}
                  className={clsx(
                    'w-full text-left rounded-lg border px-3 py-2 text-[13px] leading-snug',
                    k === item.correctIndex
                      ? 'border-correct/40 bg-correct/5 text-text'
                      : k === sel
                        ? 'border-wrong/50 bg-wrong/5 text-text'
                        : 'border-border bg-bg-card text-text-dim hover:text-text',
                  )}
                >
                  {reasonText(item, k)}
                  {k === answer && <span className="ml-1 font-mono text-[11px] text-accent">(คุณเลือก)</span>}
                </button>
              </li>
            ))}
          </ul>
          {item.direction === 'forward' && e && (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <figure className="text-center">
                <SolidSvg
                  view={item.options[sel]!}
                  px={optScale * 0.8}
                  w={OPTION_BOX * 0.8}
                  h={OPTION_BOX * 0.8}
                  highlight={e.glyphs.length ? { glyphs: e.glyphs, color: RED } : undefined}
                />
                <figcaption className="text-[11px] text-wrong font-mono">ตัวเลือก {LETTERS[sel]}</figcaption>
              </figure>
              {counterpart ? (
                <>
                  <span className="text-text-dim text-lg">→</span>
                  <figure className="text-center">
                    <SolidSvg
                      view={counterpart}
                      px={optScale * 0.8}
                      w={OPTION_BOX * 0.8}
                      h={OPTION_BOX * 0.8}
                      highlight={{ glyphs: e.glyphs.length ? e.glyphs : [], color: GREEN }}
                    />
                    <figcaption className="text-[11px] text-correct font-mono">ของจริงเมื่อพับ</figcaption>
                  </figure>
                </>
              ) : (
                <NetSvg
                  net={item.net}
                  px={Math.min(px, 30)}
                  w={170}
                  h={130}
                  highlight={{ glyphs: e.glyphs, color: RED }}
                  title="หน้าที่อยู่ตรงข้ามกันในแบบคลี่"
                />
              )}
            </div>
          )}
          {item.direction === 'reverse' && e && (
            <p className="mt-3 text-[12px] text-text-dim">
              วงสีแดงในแบบคลี่ {LETTERS[sel]} คือหน้าที่ทำให้พับแล้วไม่ตรงกับกล่องโจทย์
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
