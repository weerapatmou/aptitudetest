import { Fragment, type ReactNode } from 'react';
import { MathText, proseNodes } from './math';

// Tiny inline markup for lesson text: **bold** (may hold `formulas`),
// `formula` (typeset by ./math: v_av, x^2), *emphasis*, blank line = new paragraph, and lines starting with
// "- " become a bullet list.

// *emphasis* only when the asterisks hug a word on both sides and are not part
// of ** or next to letters/digits, so "2 * 3" and "a*b" stay as they are.
const TOKENS = /(\*\*[^*]+\*\*|`[^`]+`|(?<![*\w])\*(?=[^\s*`])[^*\n`]+?(?<=[^\s*`])\*(?![*\w]))/g;

function inline(s: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = new RegExp(TOKENS);
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(...proseNodes(s.slice(last, m.index), `${keyBase}-p${i}`));
    const tok = m[0];
    const key = `${keyBase}-${i++}`;
    if (tok.startsWith('**'))
      out.push(
        <strong key={key} className="font-semibold text-text">
          {inline(tok.slice(2, -2), key)}
        </strong>,
      );
    else if (tok.startsWith('*')) out.push(<em key={key}>{tok.slice(1, -1)}</em>);
    else
      out.push(
        <MathText key={key} text={tok.slice(1, -1)} className="rounded bg-bg-card-hover px-1.5 py-0.5 text-text whitespace-nowrap" />,
      );
    last = m.index + tok.length;
  }
  if (last < s.length) out.push(...proseNodes(s.slice(last), `${keyBase}-pe`));
  return out;
}

/** Inline only (no paragraphs): for questions, choices and short labels. */
export function Inline({ text }: { text: string }) {
  return <>{inline(text, 'i')}</>;
}

const isBullet = (l: string) => l.trim().startsWith('- ');

/** Consecutive lines grouped by whether they are bullets. */
function runs(lines: string[]): { bullet: boolean; lines: string[] }[] {
  const out: { bullet: boolean; lines: string[] }[] = [];
  for (const l of lines) {
    const bullet = isBullet(l);
    const last = out[out.length - 1];
    if (last && last.bullet === bullet) last.lines.push(l);
    else out.push({ bullet, lines: [l] });
  }
  return out;
}

/** Paragraphs, bullets and inline markup. */
export function Rich({ text, className }: { text: string; className?: string }) {
  const paras = text.split(/\n\s*\n/);
  return (
    <div className={className}>
      {paras.flatMap((p, pi) =>
        // A paragraph may mix plain lines and "- " bullets (e.g. an intro line
        // followed by a list): split it into runs and render each run.
        runs(p.split('\n')).map((run, ri) => {
          const key = `${pi}-${ri}`;
          if (run.bullet)
            return (
              <ul key={key} className="list-disc pl-5 space-y-1 my-2">
                {run.lines.map((l, li) => (
                  <li key={li}>{inline(l.trim().slice(2), `${key}-${li}`)}</li>
                ))}
              </ul>
            );
          return (
            <p key={key} className="my-2 first:mt-0 last:mb-0">
              {run.lines.map((l, li) => (
                <Fragment key={li}>
                  {li > 0 && <br />}
                  {inline(l, `${key}-${li}`)}
                </Fragment>
              ))}
            </p>
          );
        }),
      )}
    </div>
  );
}
