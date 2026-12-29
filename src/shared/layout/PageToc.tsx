import clsx from 'clsx';
import { useEffect, useState } from 'react';
import { InPageLink } from '@/shared/inPage';
import { useActiveSection } from './useActiveSection';

export type TocItem = { id: string; label: string };
export type TocGroup = { label?: string; items: TocItem[] };

type Props = {
  groups: TocGroup[];
  /** Ids the reader has ticked as read; shows a tick and a count when given. */
  read?: string[];
};

const allItems = (groups: TocGroup[]) => groups.flatMap((g) => g.items);

/** Desktop contents: sticky, grouped, highlights the section being read. */
export function PageToc({ groups, read }: Props) {
  const items = allItems(groups);
  const active = useActiveSection(items.map((i) => i.id));
  const readable = read ? items.filter((i) => read.includes(i.id)).length : 0;

  return (
    <nav aria-label="สารบัญ" className="sticky top-[calc(var(--header-h,112px)+24px)] text-sm">
      <div className="text-xs text-text-dim mb-3">ในหน้านี้</div>
      <div className="space-y-5">
        {groups.map((g, gi) => (
          <div key={gi}>
            {g.label && <div className="text-xs font-medium text-text mb-1.5">{g.label}</div>}
            <ol className="space-y-0.5 border-l border-border">
              {g.items.map((t) => (
                <li key={t.id}>
                  <TocLink item={t} active={t.id === active} done={read?.includes(t.id)} />
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
      {read && (
        <div className="mt-5 text-xs text-text-dim tabular-nums">
          อ่านแล้ว {readable}/{items.length}
        </div>
      )}
    </nav>
  );
}

function TocLink({ item, active, done, onClick }: { item: TocItem; active: boolean; done?: boolean; onClick?: () => void }) {
  return (
    <InPageLink
      to={item.id}
      onClick={onClick}
      aria-current={active ? 'location' : undefined}
      className={clsx(
        '-ml-px flex items-start gap-2 border-l-2 py-1 pl-3 pr-1 leading-snug transition-colors',
        active ? 'border-accent text-text font-medium' : 'border-transparent text-text-dim hover:text-text hover:border-border-strong',
      )}
    >
      <span className="flex-1">{item.label}</span>
      {done && (
        <span className="text-correct" aria-label="อ่านแล้ว">
          ✓
        </span>
      )}
    </InPageLink>
  );
}

/**
 * Phone/tablet contents: a bar that sticks under the header and names the
 * section being read; tapping it opens the full list.
 */
export function MobileToc({ groups, read }: Props) {
  const items = allItems(groups);
  const active = useActiveSection(items.map((i) => i.id));
  const [open, setOpen] = useState(false);
  const current = items.find((i) => i.id === active) ?? items[0];
  const index = Math.max(0, items.findIndex((i) => i.id === current?.id));

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className="lg:hidden sticky top-[var(--header-h,112px)] z-10 -mx-4 md:-mx-8 px-4 md:px-8 bg-bg border-b border-border">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full h-[52px] flex items-center gap-3 text-left text-sm"
      >
        <span className="text-text-dim shrink-0">สารบัญ</span>
        <span className="text-text-dim tabular-nums shrink-0">
          {index + 1}/{items.length}
        </span>
        <span className="flex-1 min-w-0 truncate font-medium text-text">{current?.label}</span>
        <span className={clsx('text-text-dim transition-transform', open && 'rotate-180')} aria-hidden>
          ▾
        </span>
      </button>
      {open && (
        <nav aria-label="สารบัญ" className="max-h-[60vh] overflow-y-auto pb-3 text-sm">
          {groups.map((g, gi) => (
            <div key={gi} className="pt-2">
              {g.label && <div className="text-xs font-medium text-text px-1 pb-1">{g.label}</div>}
              <ol className="border-l border-border">
                {g.items.map((t) => (
                  <li key={t.id}>
                    <TocLink item={t} active={t.id === active} done={read?.includes(t.id)} onClick={() => setOpen(false)} />
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </nav>
      )}
    </div>
  );
}
