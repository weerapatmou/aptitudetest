import { CATALOG, FILES, ORDER, STAGING, checkId } from '../content';
import { DESIGN_IDS, MOODS, PLACES, type Lang, type Lesson } from '../types';
import fs from 'node:fs';
import path from 'node:path';

// Same checks as the original site's _data/validate.js, run over the converted data.
const dir = path.join(__dirname, '..', 'content');
const load = (lang: Lang): Record<string, Lesson> => {
  const map: Record<string, Lesson> = {};
  for (const f of FILES) for (const l of JSON.parse(fs.readFileSync(path.join(dir, lang, `${f}.json`), 'utf8')) as Lesson[]) map[l.id] = l;
  return map;
};
const LESSONS = { th: load('th'), en: load('en') };
const norm = (s: string) => s.toLowerCase().replace(/[[\]]/g, '').replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim();
const EMOJI = /\p{Extended_Pictographic}/u;

describe('english content', () => {
  it('has 8 stages and 121 lessons plus a Native Check per stage', () => {
    expect(CATALOG).toHaveLength(8);
    expect(ORDER).toHaveLength(121 + 8);
    expect(ORDER).toContain(checkId(8));
  });

  for (const lang of ['th', 'en'] as const) {
    describe(lang, () => {
      const L = LESSONS[lang];

      it('has every catalog lesson and nothing extra', () => {
        expect(Object.keys(L).sort()).toEqual([...ORDER].sort());
      });

      it('lessons have every beat, valid diagrams and valid practice', () => {
        const problems: string[] = [];
        for (const id of ORDER) {
          const l = L[id];
          const check = l.kind === 'check';
          if (!l.title) problems.push(`${id} no title`);
          if (!check) {
            for (const k of ['core', 'scene', 'picture', 'contrast', 'notice', 'practice'] as const) if (!l[k]) problems.push(`${id} no ${k}`);
            const steps = l.picture?.steps.length ?? 0;
            for (const d of ([] as unknown[]).concat(l.picture?.diagram ?? []) as { type: string; rows?: unknown[]; items?: { at?: number }[]; groups?: { at?: number }[] }[]) {
              if (!['timeline', 'scale', 'morph', 'sets', 'cards'].includes(d.type)) problems.push(`${id} diagram ${d.type}`);
              if (d.type === 'morph' && d.rows?.length !== steps) problems.push(`${id} morph rows != steps`);
              for (const it of d.items ?? d.groups ?? []) if ((it.at ?? 0) >= steps) problems.push(`${id} item at >= steps`);
            }
          }
          (l.practice ?? []).forEach((q, i) => {
            if (q.type === 'build') {
              const a = norm(q.answer).split(' ').sort().join(' ');
              const w = norm(q.words.join(' ')).split(' ').sort().join(' ');
              if (a !== w) problems.push(`${id} build #${i + 1} words != answer`);
            } else if (!(q.answer >= 0 && q.answer < q.options.length)) problems.push(`${id} #${i + 1} answer out of range`);
          });
          if (check && (l.practice ?? []).length < 10) problems.push(`${id} check has < 10 items`);
        }
        expect(problems).toEqual([]);
      });

      it('has no emoji and balanced [marks]', () => {
        const text = JSON.stringify(L);
        expect(EMOJI.test(text)).toBe(false);
        const bad: string[] = [];
        const walk = (v: unknown, id: string) => {
          if (typeof v === 'string') {
            if ((v.match(/\[/g) ?? []).length !== (v.match(/\]/g) ?? []).length) bad.push(`${id}: ${v}`);
          } else if (Array.isArray(v)) v.forEach((x) => walk(x, id));
          else if (v && typeof v === 'object') Object.values(v).forEach((x) => walk(x, id));
        };
        for (const id of ORDER) walk(L[id], id);
        expect(bad).toEqual([]);
      });
    });
  }

  it('EN lessons hold no Thai text', () => {
    expect(/[\u0E00-\u0E7F]/.test(JSON.stringify(LESSONS.en))).toBe(false);
  });

  it('every scene has staging: known place, a mood per line, a cast member per speaker', () => {
    const problems: string[] = [];
    for (const id of ORDER) {
      const l = LESSONS.th[id];
      if (!l.scene) continue;
      const g = STAGING[id];
      if (!g) {
        problems.push(`${id} no staging`);
        continue;
      }
      if (!PLACES.includes(g.place)) problems.push(`${id} place ${g.place}`);
      if (g.moods.length !== l.scene.lines.length) problems.push(`${id} moods != lines`);
      g.moods.forEach((m) => !MOODS.includes(m) && problems.push(`${id} mood ${m}`));
      l.scene.lines.forEach((ln) => !DESIGN_IDS.includes(g.cast[ln.who]) && problems.push(`${id} cast ${ln.who}`));
    }
    expect(problems).toEqual([]);
  });

  it('catalog carries no book page numbers', () => {
    expect(JSON.stringify(CATALOG)).not.toContain('"book"');
  });
});
