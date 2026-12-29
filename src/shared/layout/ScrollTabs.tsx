import clsx from 'clsx';
import { useEffect, useRef, useState } from 'react';

/**
 * Underlined tab strip that scrolls sideways on narrow screens. The edge with
 * more tabs past it fades, and the current tab is scrolled into view.
 */
export function ScrollTabs<T extends string>({
  tabs,
  current,
  onSelect,
  label,
  className,
}: {
  /** `hint` is extra context shown after the label from sm up. */
  tabs: { id: T; label: string; hint?: string }[];
  current: T;
  onSelect: (id: T) => void;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setEdges({ left: el.scrollLeft > 2, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 2 });
    update();
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      el.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  useEffect(() => {
    const el = ref.current?.querySelector<HTMLElement>('[aria-current="page"]');
    if (el && ref.current && typeof ref.current.scrollTo === 'function') {
      const box = ref.current;
      box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.offsetWidth / 2 });
    }
  }, [current]);

  return (
    <nav
      ref={ref}
      aria-label={label}
      className={clsx(
        'flex gap-1 overflow-x-auto -mb-px [scrollbar-width:none]',
        edges.left && edges.right ? 'scroll-fade-lr' : edges.right ? 'scroll-fade-r' : edges.left ? 'scroll-fade-l' : '',
        className,
      )}
    >
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onSelect(t.id)}
          aria-current={t.id === current ? 'page' : undefined}
          className={clsx(
            'shrink-0 px-3 py-2.5 text-sm border-b-2 transition-colors whitespace-nowrap',
            t.id === current ? 'border-accent text-text font-medium' : 'border-transparent text-text-dim hover:text-text',
          )}
        >
          {t.label}
          {t.hint && <span className="hidden sm:inline text-text-dim font-normal">{` · ${t.hint}`}</span>}
        </button>
      ))}
    </nav>
  );
}
