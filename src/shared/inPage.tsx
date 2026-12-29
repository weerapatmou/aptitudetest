import type { MouseEvent, ReactNode } from 'react';

// The app routes on the URL hash (#/mode), so a plain <a href="#id"> would be
// read as a route and send the reader home. In-page jumps go through here and
// never touch the URL.

const reducedMotion = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Scrolls the element with this id into view. Returns false if it is not on the page. */
export function scrollToId(id: string): boolean {
  const el = typeof document !== 'undefined' ? document.getElementById(id) : null;
  if (!el) return false;
  el.scrollIntoView?.({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
  return true;
}

/** A link to a section on the same page. Looks and behaves like a link, keeps the route in the URL. */
export function InPageLink({
  to,
  children,
  className,
  onClick,
  ...rest
}: {
  to: string;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  'aria-current'?: 'location' | undefined;
  title?: string;
}) {
  return (
    <a
      href={`#${to}`}
      className={className}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        scrollToId(to);
        onClick?.();
      }}
      {...rest}
    >
      {children}
    </a>
  );
}

/** True for a hash that names a section on the page (#summary), not a route (#/mode). */
export const isAnchorHash = (hash: string) => /^#[^/]/.test(hash);
