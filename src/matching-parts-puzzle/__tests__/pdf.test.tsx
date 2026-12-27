import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent, within } from '@testing-library/react';

const printed: string[] = [];
vi.mock('../../shared/exportPdf', async (orig) => ({
  ...(await orig<typeof import('../../shared/exportPdf')>()),
  openPrintWindow: (html: string) => {
    printed.push(html);
  },
}));

import { MatchingPartsPuzzle } from '..';
import { generateSession } from '../generate';

describe('Matching Parts — PDF export', () => {
  it('prints the reference, every pool piece and a pair answer key', () => {
    window.localStorage.clear();
    window.localStorage.setItem('matching:settings', JSON.stringify({ count: 2, difficulty: 'hard', testMode: 'practice' }));
    window.localStorage.setItem('matching:lastSeed', JSON.stringify(77));
    const { container } = render(<MatchingPartsPuzzle />);
    fireEvent.click(within(container).getByText('Replay'));
    fireEvent.click(within(container).getByText('PDF'));
    expect(printed).toHaveLength(1);
    const html = printed[0]!;
    expect(html.match(/class="question"/g)).toHaveLength(2);
    expect(html.match(/class="svg-box"/g)).toHaveLength(12); // 2 items × 6 pieces
    expect(html).toContain('ANSWER KEY');
    const items = generateSession({ count: 2, difficulty: 'hard' }, 77);
    for (const it of items) expect(html).toContain(`>${it.answer[0] + 1}+${it.answer[1] + 1}<`);
  });
});
