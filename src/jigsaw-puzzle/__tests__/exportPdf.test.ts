import { describe, it, expect, vi } from 'vitest';

const printed: string[] = [];
vi.mock('../../shared/exportPdf', async (orig) => ({
  ...(await orig<typeof import('../../shared/exportPdf')>()),
  openPrintWindow: (html: string) => { printed.push(html); },
}));

import { exportJigsawPdf } from '../exportPdf';
import { generateJigsawSheet } from '../generate';

describe('exportJigsawPdf', () => {
  it('prints every question with 4 options and an answer key', () => {
    const sheet = generateJigsawSheet({ count: 3, difficulty: 'mixed' }, 2024);
    exportJigsawPdf(sheet);
    expect(printed.length).toBe(1);
    const html = printed[0]!;
    expect(html.match(/class="question"/g)?.length).toBe(3);
    expect(html.match(/class="option"/g)?.length).toBe(12);
    expect(html).toContain('ANSWER KEY');
  });
});
