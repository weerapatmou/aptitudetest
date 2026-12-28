import { Fragment, type ReactNode } from 'react';

// Tiny inline markup for lesson text: **bold**, `formula`, blank line = new
// paragraph, and lines starting with "- " become a bullet list.

function inline(s: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith('**')) out.push(<strong key={`${keyBase}-${i++}`} className="font-semibold text-text">{tok.slice(2, -2)}</strong>);
    else
      out.push(
        <code key={`${keyBase}-${i++}`} className="rounded bg-bg-card-hover px-1.5 py-0.5 font-mono text-[0.95em] text-accent whitespace-nowrap">
          {tok.slice(1, -1)}
        </code>,
      );
    last = m.index + tok.length;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}

/** Inline only (no paragraphs): for questions, choices and short labels. */
export function Inline({ text }: { text: string }) {
  return <>{inline(text, 'i')}</>;
}

/** Paragraphs, bullets and inline markup. */
export function Rich({ text, className }: { text: string; className?: string }) {
  const paras = text.split(/\n\s*\n/);
  return (
    <div className={className}>
      {paras.map((p, pi) => {
        const lines = p.split('\n');
        if (lines.every((l) => l.trim().startsWith('- '))) {
          return (
            <ul key={pi} className="list-disc pl-5 space-y-1 my-2">
              {lines.map((l, li) => (
                <li key={li}>{inline(l.trim().slice(2), `${pi}-${li}`)}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={pi} className="my-2 first:mt-0 last:mb-0">
            {lines.map((l, li) => (
              <Fragment key={li}>
                {li > 0 && <br />}
                {inline(l, `${pi}-${li}`)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
