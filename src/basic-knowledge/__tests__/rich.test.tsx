import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { Inline } from '../Rich';

const html = (text: string) => render(<Inline text={text} />).container.innerHTML;

describe('inline lesson markup', () => {
  it('renders a formula inside bold text', () => {
    const out = html('**uses `ΔU = Q − W` throughout**');
    expect(out).toContain('<strong');
    // The formula is typeset (bk-math) inside the bold run.
    const math = render(<Inline text="**uses `ΔU = Q − W` throughout**" />).container.querySelector('strong .bk-math');
    expect(math?.textContent).toBe('ΔU = Q − W');
    expect(out).not.toContain('`');
  });

  it('renders *emphasis* but leaves multiplication alone', () => {
    expect(html('work done *on* the system')).toContain('<em>on</em>');
    expect(html('2 * 3 * 4 and a*b*c')).toBe('2 * 3 * 4 and a*b*c');
    expect(html('`a*b*c`')).not.toContain('<em>');
  });
});
