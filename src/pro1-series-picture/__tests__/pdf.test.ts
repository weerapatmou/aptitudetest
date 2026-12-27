// Checks the printable sheet (PDF export) built from a generated session.
import { describe, expect, it } from 'vitest';
import { generateSession } from '../generate';
import { seriesSheetHtml } from '../exportPdf';
import { LETTERS } from '../types';

describe('Series Picture — PDF sheet', () => {
  it('prints every item (5 frames, 2 blank slots, 6 options) and an answer key for both slots', () => {
    const items = generateSession(31, 20, 'normal');
    const html = seriesSheetHtml(items, 'Series Picture — test');
    expect(html.match(/class="question"/g)).toHaveLength(20);
    // 5 frames + 6 options per item, each a standalone SVG.
    expect(html.match(/<svg /g)).toHaveLength(20 * 11);
    expect(html).toContain('ANSWER KEY (ภาพที่ 6, ภาพที่ 7)');
    for (const it of items) expect(html).toContain(`>${LETTERS[it.answer[0]]}${LETTERS[it.answer[1]]}<`);
    // Hatch pattern ids are unique per frame.
    const ids = [...html.matchAll(/<pattern id="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
