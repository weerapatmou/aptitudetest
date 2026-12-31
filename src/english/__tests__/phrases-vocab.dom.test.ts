import fs from 'node:fs';
import path from 'node:path';
import { resolve, type Entry } from '@/shared/sync/merge';
import { allSituations, buildDrill, GROUP_ORDER, loadPhrases } from '../phrases';
import { plain } from '../Rich';
import { resolveEn } from '../route';
import { itemStatus, loadBook, PHRASES_KEY, review, VOCAB_KEY } from '../store';
import { DESIGN_IDS, MOODS, PLACES } from '../types';
import { execFileSync } from 'node:child_process';
import { blanked, distractors, loadCatalog, loadVocab, markedForm } from '../vocab';
import { matchWords } from '../useRecorder';
import { CardArt, parseScene, sceneLine, sceneProblems } from '../vocab/art';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const day = (s: string) => new Date(`${s}T10:00:00`);
const SLUG = /^[a-z0-9-]{1,40}$/;
const marks = (s: string) => (s.match(/\[[^\]]+\]/g) ?? []).length;
const root = path.join(__dirname, '..', '..', '..');

beforeEach(() => window.localStorage.clear());

describe('phrases content', async () => {
  const groups = await loadPhrases();
  const list = allSituations(groups);

  it('has every group file, in order', () => {
    expect(groups.map((g) => g.id)).toEqual([...GROUP_ORDER]);
    const files = fs.readdirSync(path.join(__dirname, '..', 'phrases')).filter((f) => f.endsWith('.json'));
    expect(files.map((f) => f.replace('.json', '')).sort()).toEqual([...GROUP_ORDER].sort());
  });

  it('situation ids are unique and URL-safe', () => {
    const ids = list.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    ids.forEach((id) => expect(id).toMatch(SLUG));
    expect(list.length).toBeGreaterThanOrEqual(20);
  });

  for (const s of list) {
    it(`${s.id}: scene, cast and chunks are well formed`, () => {
      expect(PLACES).toContain(s.place);
      Object.values(s.cast).forEach((d) => expect(DESIGN_IDS).toContain(d));
      s.scene.forEach((ln) => {
        expect(Object.keys(s.cast)).toContain(ln.who);
        expect(plain(ln.en).trim()).not.toBe('');
        expect(ln.th).toBeTruthy();
      });
      (s.moods ?? []).forEach((m) => expect(MOODS).toContain(m));
      expect(s.chunks.length).toBeGreaterThanOrEqual(5);
      s.chunks.forEach((c) => {
        expect(marks(c.en), c.en).toBe(1);
        expect(c.th).toBeTruthy();
        if (c.avoid) expect(plain(c.avoid).toLowerCase()).not.toBe(plain(c.en).toLowerCase());
        if (c.avoid) expect(marks(c.avoid)).toBe(0);
      });
    });
  }

  it('the drill asks every chunk, with the right answer among unique options', () => {
    for (const s of list) {
      const qs = buildDrill(s);
      expect(qs).toHaveLength(s.chunks.length);
      qs.forEach((q) => {
        expect(q.options.length).toBeGreaterThanOrEqual(2);
        expect(new Set(q.options.map((o) => o.toLowerCase())).size).toBe(q.options.length);
        expect(q.answer).toBeGreaterThanOrEqual(0);
        // options are plain text: no underline giving the answer away
        q.options.forEach((o) => expect(marks(o)).toBe(0));
        if (q.kind === 'say' && q.chunk.avoid) expect(q.options).toContain(plain(q.chunk.avoid));
        if (q.kind === 'reply') expect(q.options[q.answer]).toBe(plain(q.chunk.back!));
      });
    }
  });
});

describe('vocab content', async () => {
  const packs = await loadVocab();
  const cards = packs.flatMap((p) => p.cards);

  it('the pack files and catalog are built from the current source text', () => {
    const out = execFileSync(process.execPath, [path.join(root, 'scripts', 'vocab-build.mjs'), '--check'], { encoding: 'utf8' });
    expect(out).toMatch(/up to date/);
  });

  it('the catalog lists every pack once, in order, and knows where each card is', async () => {
    const catalog = await loadCatalog();
    const ids = catalog.sections.flatMap((s) => s.packs.map((p) => p.id));
    expect(packs.map((p) => p.id)).toEqual(ids);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of packs) for (const c of p.cards) expect(catalog.where[c.id], c.id).toBe(p.id);
    expect(Object.keys(catalog.where)).toHaveLength(cards.length);
  });

  it('card ids are unique and URL/file-safe', () => {
    const ids = cards.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    ids.forEach((id) => expect(id).toMatch(SLUG));
  });

  it('every card has one marked word, a meaning, partners, a prompt and picture search words', () => {
    for (const c of cards) {
      expect(marks(c.en), c.id).toBe(1);
      expect(blanked(c.en)).toContain('_____');
      expect(markedForm(c.en)).not.toBe('');
      for (const k of ['word', 'pos', 'def', 'th', 'you', 'emoji'] as const) expect(c[k], `${c.id}.${k}`).toBeTruthy();
      expect(c.col.length, c.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('a chosen picture exists on disk and says where it came from', () => {
    for (const c of cards.filter((x) => x.img)) {
      expect(c.img).toMatch(/^vocab\/[a-z0-9-]+\.(png|webp|jpg)$/);
      expect(fs.existsSync(path.join(root, 'public', c.img!)), c.img).toBe(true);
      expect(['irasutoya', 'ai']).toContain(c.by);
    }
  });

  it('every card has a drawing that uses known parts and points, and renders', () => {
    for (const c of cards) {
      expect(c.art, c.id).toBeTruthy();
      const scene = parseScene(c.art!);
      expect(sceneProblems(scene), c.id).toEqual([]);
      expect(parseScene(sceneLine(scene)), c.id).toEqual(scene);
      const svg = renderToStaticMarkup(createElement(CardArt, { art: c.art!, bg: c.bg }));
      expect(svg, c.id).toMatch(/^<svg viewBox="0 0 200 200"/);
      expect(svg, c.id).not.toContain('NaN');
    }
  });

  it('a scene line reads figures, items, points, scale, turn, text and background', () => {
    const s = parseScene('f3:happy:hold@l~6!,m1:sleep@10/20/0.5 | #ffffff ^bed@138/170*1.25 pillow@hC*0.9 cup@hR1/4/-2*-0.5~10 t:Hi_there@50/26');
    expect(s.f).toEqual([
      { d: 'f3', m: 'happy', a: 'hold', at: 'l', r: 6, flip: true },
      { d: 'm1', f: 'sleep', at: [10, 20, 0.5] },
    ]);
    expect(s.bg).toBe('#ffffff');
    expect(s.b).toEqual([['bed', [138, 170], 1.25]]);
    expect(s.i).toEqual([['pillow', 'hC', 0.9], ['cup', ['hR1', 4, -2], -0.5, 10], ['t:Hi there', [50, 26]]]);
    expect(() => parseScene('f1:flying | cup@1/2')).toThrow();
    expect(() => parseScene('f1 | cup@')).toThrow();
  });

  it('distractors never repeat the answer or each other', () => {
    for (const p of packs)
      for (const c of p.cards) {
        const d = distractors(c, p.cards, cards, 3);
        expect(d).toHaveLength(3);
        const forms = [c, ...d].map((x) => markedForm(x.en).toLowerCase());
        expect(new Set(forms).size).toBe(4);
      }
  });
});

describe('routes for phrases and vocab', () => {
  it('resolves ids by shape and falls back to the list', () => {
    expect(resolveEn('phrases')).toEqual({ view: 'phrases' });
    expect(resolveEn('phrases/survival')).toEqual({ view: 'phrases', id: 'survival' });
    expect(resolveEn('phrases/Bad Id!')).toEqual({ view: 'phrases' });
    expect(resolveEn('vocab')).toEqual({ view: 'vocab' });
    expect(resolveEn('vocab/airport')).toEqual({ view: 'vocab', pack: 'airport' });
    expect(resolveEn('vocab/review')).toEqual({ view: 'vocab', pack: 'review' });
  });
});

describe('review books (phrases, vocab)', () => {
  it('a score of 80%+ moves a situation up the same 1/3/7 boxes as lessons', () => {
    expect(review(PHRASES_KEY, 'survival', 100, day('2026-01-01')).due).toBe('2026-01-02');
    expect(review(PHRASES_KEY, 'survival', 85, day('2026-01-02')).due).toBe('2026-01-05');
    const r = review(PHRASES_KEY, 'survival', 50, day('2026-01-05'));
    expect(r.box).toBe(1);
    expect(r.due).toBe('2026-01-06');
    expect(loadBook(PHRASES_KEY).lastId).toBe('survival');
  });

  it('flash-card grades: good moves up, almost keeps the box for tomorrow, forgot restarts', () => {
    review(VOCAB_KEY, 'spill', 'good', day('2026-01-01'));
    const up = review(VOCAB_KEY, 'spill', 'good', day('2026-01-02'));
    expect(up.box).toBe(2);
    expect(up.due).toBe('2026-01-05');
    const almost = review(VOCAB_KEY, 'spill', 'almost', day('2026-01-05'));
    expect(almost.box).toBe(2);
    expect(almost.due).toBe('2026-01-06');
    const again = review(VOCAB_KEY, 'spill', 'again', day('2026-01-06'));
    expect(again.box).toBe(1);
    expect(again.due).toBe('2026-01-07');
    expect(itemStatus(loadBook(VOCAB_KEY), 'spill', day('2026-01-06'))).toBe('done');
    expect(itemStatus(loadBook(VOCAB_KEY), 'spill', day('2026-01-07'))).toBe('due');
    expect(itemStatus(loadBook(VOCAB_KEY), 'drop')).toBe('new');
  });

  it('the books keep apart from lesson progress', () => {
    review(VOCAB_KEY, 'spill', 'good');
    expect(window.localStorage.getItem('gg.progress.v1')).toBeNull();
    expect(loadBook(PHRASES_KEY).items).toEqual({});
  });
});

describe('sync merge for the review books', () => {
  const e = (v: unknown, t: number): Entry => ({ v: JSON.stringify(v), t });
  it('keeps items from both devices and the more-reviewed copy of a shared one', () => {
    const local = { items: { spill: { box: 2, runs: 2, due: '2026-01-05' }, drop: { box: 1, runs: 1, due: '2026-01-02' } }, lastId: 'drop' };
    const remote = { items: { spill: { box: 3, runs: 3, due: '2026-01-12' }, grab: { box: 1, runs: 1, due: '2026-01-03' } }, lastId: 'grab' };
    for (const key of ['gg.vocab.v1', 'gg.phrases.v1']) {
      const r = resolve(key, e(local, 300), e(remote, 200), 100);
      expect(r.take).toBe('merged');
      const v = JSON.parse((r as { v: string }).v);
      expect(Object.keys(v.items).sort()).toEqual(['drop', 'grab', 'spill']);
      expect(v.items.spill.runs).toBe(3);
      expect(v.lastId).toBe('drop');
      expect(v.lessons).toBeUndefined();
    }
  });
});

describe('word check', () => {
  it('marks each target word as heard or missed', () => {
    expect(matchWords('Sorry, I [didn’t catch] that.', "sorry I didn't catch it")).toEqual([
      { w: 'sorry', hit: true },
      { w: 'i', hit: true },
      { w: "didn't", hit: true },
      { w: 'catch', hit: true },
      { w: 'that', hit: false },
    ]);
  });
});
