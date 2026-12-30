import { resolve, type Entry } from '../merge';

const e = (v: unknown, t: number): Entry => ({ v: v === null ? null : JSON.stringify(v), t });
const merged = (key: string, local: Entry, remote: Entry, synced?: number) => {
  const r = resolve(key, local, remote, synced);
  if (r.take === 'merged') return JSON.parse(r.v) as unknown;
  return r.take === 'local' ? JSON.parse(local.v!) : JSON.parse(remote.v!);
};

describe('resolve: who changed since the last sync', () => {
  it('takes the cloud copy when only the cloud changed', () => {
    expect(resolve('home:goal', e(30, 100), e(50, 200), 100)).toEqual({ take: 'remote' });
  });

  it('keeps this browser\u2019s copy when only it changed', () => {
    expect(resolve('home:goal', e(50, 300), e(30, 100), 100)).toEqual({ take: 'local' });
  });

  it('takes whichever side exists when the other has nothing', () => {
    expect(resolve('home:goal', undefined, e(30, 1), undefined)).toEqual({ take: 'remote' });
    expect(resolve('home:goal', e(30, 1), undefined, undefined)).toEqual({ take: 'local' });
  });

  it('a deletion on the other device is not undone by a union', () => {
    // Shadow sentence removed on the phone (cloud), this browser untouched since the last sync.
    const r = resolve('gg.shadow.v1', e({ a: '2026-12-01', b: '2026-12-02' }, 100), e({ a: '2026-12-01' }, 200), 100);
    expect(r).toEqual({ take: 'remote' });
  });

  it('a removed key travels as a tombstone', () => {
    expect(resolve('interview:form', { v: null, t: 300 }, e({ name: 'x' }, 100), 100)).toEqual({ take: 'local' });
    expect(resolve('interview:form', e({ name: 'x' }, 100), { v: null, t: 300 }, 100)).toEqual({ take: 'remote' });
  });

  it('without a rule, the later edit wins a conflict and the cloud wins a tie', () => {
    expect(resolve('jigsaw:settings', e({ level: 'hard' }, 500), e({ level: 'easy' }, 400), 100)).toEqual({ take: 'local' });
    expect(resolve('jigsaw:settings', e({ level: 'hard' }, 0), e({ level: 'easy' }, 0), undefined)).toEqual({ take: 'remote' });
  });
});

describe('combining real conflicts', () => {
  it('English: lessons from both devices (computer at lesson 5, phone at lesson 2)', () => {
    const rec = (runs: number, due: string) => ({ box: 1, runs, best: 90, due });
    const computer = { lessons: { 's1-01': rec(2, '2027-01-05'), 's1-02': rec(1, '2027-01-01'), 's1-03': rec(1, '2027-01-01'), 's1-04': rec(1, '2027-01-01'), 's1-05': rec(1, '2027-01-02') }, lastId: 's1-05' };
    const phone = { lessons: { 's1-01': rec(1, '2027-01-01'), 's1-02': rec(3, '2027-01-09') }, lastId: 's1-02' };
    const out = merged('gg.progress.v1', e(phone, 0), e(computer, 0)) as typeof computer;
    expect(Object.keys(out.lessons).sort()).toEqual(['s1-01', 's1-02', 's1-03', 's1-04', 's1-05']);
    expect(out.lessons['s1-01'].runs).toBe(2); // computer practised it more
    expect(out.lessons['s1-02'].runs).toBe(3); // phone practised it more
  });

  it('English: lastId comes from the side edited last', () => {
    const out = merged('gg.progress.v1', e({ lessons: {}, lastId: 'a' }, 900), e({ lessons: {}, lastId: 'b' }, 100), 50) as { lastId: string };
    expect(out.lastId).toBe('a');
  });

  it('English Daily Mix: history from both, streak of the side that played last', () => {
    const a = { last: '2026-12-29', streak: 4, history: [{ d: '2026-12-28', score: 70 }, { d: '2026-12-29', score: 80 }] };
    const b = { last: '2026-12-27', streak: 9, history: [{ d: '2026-12-27', score: 60 }, { d: '2026-12-28', score: 70 }] };
    const out = merged('gg.daily.v1', e(a, 1), e(b, 2), undefined) as typeof a;
    expect(out.streak).toBe(4);
    expect(out.history.map((h) => h.d)).toEqual(['2026-12-27', '2026-12-28', '2026-12-29']);
  });

  it('Basic Knowledge: done and checks unioned, best exam score kept', () => {
    const a = { done: ['x'], checks: { 'x#1': true }, exams: { p1: { best: 8, last: 5, total: 10, at: 200 } } };
    const b = { done: ['y'], checks: { 'y#1': false }, exams: { p1: { best: 6, last: 6, total: 10, at: 100 }, p2: { best: 3, last: 3, total: 5, at: 50 } }, last: 'y' };
    const out = merged('bk:progress', e(a, 0), e(b, 0)) as { done: string[]; checks: object; exams: Record<string, { best: number; last: number }>; last: string };
    expect(out.done.sort()).toEqual(['x', 'y']);
    expect(Object.keys(out.checks).sort()).toEqual(['x#1', 'y#1']);
    expect(out.exams.p1).toMatchObject({ best: 8, last: 5 });
    expect(out.exams.p2).toBeDefined();
    expect(out.last).toBe('y');
  });

  it('scores: the side with more items, unless the later edit was a reset', () => {
    expect(merged('rotation:score', e({ correct: 5, total: 10 }, 0), e({ correct: 30, total: 40 }, 0))).toEqual({ correct: 30, total: 40 });
    expect(merged('rotation:score', e({ correct: 0, total: 0 }, 900), e({ correct: 30, total: 40 }, 800), 100)).toEqual({ correct: 0, total: 0 });
    expect(merged('dotWalk:pages', e({ correct: 9, total: 12 }, 0), e({ correct: 1, total: 2 }, 0))).toEqual({ correct: 9, total: 12 });
  });

  it('practice days and visited modules: union', () => {
    expect(merged('home:days', e(['2026-12-01', '2026-12-03'], 0), e(['2026-12-02'], 0))).toEqual(['2026-12-01', '2026-12-02', '2026-12-03']);
    expect((merged('home:visited', e(['rotation'], 0), e(['jigsaw-puzzle'], 0)) as string[]).sort()).toEqual(['jigsaw-puzzle', 'rotation']);
  });

  it('today\u2019s answered count: the later day, or the larger count', () => {
    expect(merged('progress:daily', e({ date: '2026-12-30', count: 4 }, 0), e({ date: '2026-12-29', count: 90 }, 0))).toEqual({ date: '2026-12-30', count: 4 });
    expect(merged('progress:daily', e({ date: '2026-12-30', count: 4 }, 0), e({ date: '2026-12-30', count: 9 }, 0))).toEqual({ date: '2026-12-30', count: 9 });
  });

  it('interview answers: the newest answer per question', () => {
    const a = { q1: { text: 'phone q1', updated: 50 }, q2: { text: 'phone q2', updated: 300 } };
    const b = { q1: { text: 'pc q1', updated: 200 }, q3: { text: 'pc q3', updated: 10 } };
    expect(merged('interview:answers', e(a, 0), e(b, 0))).toEqual({
      q1: { text: 'pc q1', updated: 200 },
      q2: { text: 'phone q2', updated: 300 },
      q3: { text: 'pc q3', updated: 10 },
    });
  });

  it('falls back to last-edit-wins when a value isn\u2019t the expected shape', () => {
    expect(resolve('bk:progress', { v: 'not json', t: 500 }, e({ done: [] }, 400), 100)).toEqual({ take: 'local' });
  });
});
