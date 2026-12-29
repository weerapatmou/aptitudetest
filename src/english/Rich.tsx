import clsx from 'clsx';
import { Fragment, type ReactNode } from 'react';

/**
 * Lesson text markup: `[x]` marks the key form, `**x**` is bold (bold may hold
 * marks). React escapes the text, so no HTML from the data is ever injected.
 */
function marks(s: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\[([^\]]+)\]/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index));
    out.push(<mark key={`${keyBase}-${m.index}`}>{m[1]}</mark>);
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}

export function richNodes(text: string | undefined): ReactNode[] {
  if (!text) return [];
  return text.split(/\*\*([^*]+)\*\*/g).map((part, i) =>
    i % 2 ? <b key={`b${i}`} className="font-semibold">{marks(part, `b${i}`)}</b> : <Fragment key={`t${i}`}>{marks(part, `t${i}`)}</Fragment>,
  );
}

/**
 * `en` = an English example sentence: body font at reading size, key forms get
 * the hand-drawn accent underline (drawn in once `drawn` is true).
 * Otherwise (Thai notes, narration) marks are accent-coloured text.
 */
export function Rich({ text, en, drawn = true, className, as: Tag = 'span' }: { text?: string; en?: boolean; drawn?: boolean; className?: string; as?: 'span' | 'p' | 'div' }) {
  return <Tag className={clsx(en ? 'gg-en' : 'gg-text', en && drawn && 'gg-drawn', className)}>{richNodes(text)}</Tag>;
}

/** Text without markup, for speech and labels. */
export const plain = (s: string | undefined) => String(s ?? '').replace(/[[\]]/g, '').replace(/\*\*/g, '');

export const hasThai = (s: string) => /[\u0E00-\u0E7F]/.test(s);
