import { describe, expect, it, vi } from 'vitest';

const printed: string[] = [];
vi.mock('@/shared/exportPdf', async (orig) => ({
  ...(await orig<typeof import('@/shared/exportPdf')>()),
  openPrintWindow: (html: string) => {
    printed.push(html);
  },
}));
import { generateSession } from '../generate';
import { exportJigsawPdf, figureSvg, panelSvg } from '../exportPdf';
import { LETTERS } from '../types';

describe('PDF export', () => {
  it('prints every item (pieces + A–E) with the answer key and the reasons', () => {
    const items = generateSession('easy', 31, 4);
    exportJigsawPdf(items, 'easy', 31);
    expect(printed).toHaveLength(1);
    const html = printed[0]!;
    expect(html.match(/class="q-label"/g)).toHaveLength(4);
    // one pieces panel + five figures per item
    expect(html.match(/<svg/g)).toHaveLength(4 * 6);
    for (const it of items) expect(html).toContain(`= ${LETTERS[it.answer]}</b>`);
    expect(html).toContain('ANSWER KEY');
  });
  it('panel and figure SVGs are self-contained (no CSS variables)', () => {
    const [it] = generateSession('normal', 8, 1);
    for (const s of [panelSvg(it!), ...it!.options.map((_, i) => figureSvg(it!, i))]) {
      expect(s.startsWith('<svg')).toBe(true);
      expect(s).not.toContain('var(--');
    }
  });
});
