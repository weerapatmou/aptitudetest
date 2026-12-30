import { SyncEngine, type Remote } from '../engine';
import { META_KEY, OWNER_KEY, isSynced, sectionOf, type Section } from '../keys';
import type { Entry } from '../merge';

/** A minimal localStorage, one per simulated device. */
class MemStorage implements Storage {
  private m = new Map<string, string>();
  get length() {
    return this.m.size;
  }
  key(i: number) {
    return [...this.m.keys()][i] ?? null;
  }
  getItem(k: string) {
    return this.m.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.m.set(k, String(v));
  }
  removeItem(k: string) {
    this.m.delete(k);
  }
  clear() {
    this.m.clear();
  }
}

/** The account's cloud copy, shared by every device. */
class FakeCloud {
  sections: Partial<Record<Section, Record<string, Entry>>> = {};
  fail = false;
  pushes = 0;
  remote(): Remote {
    return {
      pull: async () => {
        if (this.fail) throw new Error('offline');
        return Object.assign({}, ...Object.values(this.sections)) as Record<string, Entry>;
      },
      push: async (sec, entries) => {
        if (this.fail) throw new Error('offline');
        this.pushes++;
        this.sections[sec] = { ...this.sections[sec], ...entries };
      },
      wipe: async () => {
        this.sections = {};
      },
    };
  }
  value(key: string) {
    return this.sections[sectionOf(key)]?.[key]?.v;
  }
}

let clock = 1_000;
const now = () => clock;

function device(cloud: FakeCloud, seed: Record<string, unknown> = {}) {
  const storage = new MemStorage();
  for (const [k, v] of Object.entries(seed)) storage.setItem(k, JSON.stringify(v));
  const engine = new SyncEngine(storage, cloud.remote(), undefined, now);
  /** A page writing to localStorage, as ./install routes it. */
  const write = (k: string, v: unknown) => {
    const before = storage.getItem(k);
    if (v === undefined) storage.removeItem(k);
    else storage.setItem(k, JSON.stringify(v));
    clock += 10;
    engine.noteWrite(k, before, storage.getItem(k));
  };
  const read = (k: string) => {
    const raw = storage.getItem(k);
    return raw === null ? null : (JSON.parse(raw) as unknown);
  };
  return { storage, engine, write, read };
}

const rec = (runs: number) => ({ box: 1, runs, best: 90, due: '2027-01-01' });
const lessons = (ids: string[]) => ({ lessons: Object.fromEntries(ids.map((id) => [id, rec(1)])), lastId: ids[ids.length - 1] });

beforeEach(() => {
  vi.useFakeTimers();
  clock = 1_000;
});
afterEach(() => vi.useRealTimers());

describe('SyncEngine across two devices', () => {
  it('computer at English lesson 5, phone at lesson 2: both end up with lessons 1\u20135', async () => {
    const cloud = new FakeCloud();
    const pc = device(cloud, { 'gg.progress.v1': lessons(['s1-01', 's1-02', 's1-03', 's1-04', 's1-05']) });
    const phone = device(cloud, { 'gg.progress.v1': lessons(['s1-01', 's1-02', 's1-06']) });

    pc.engine.claim('u1');
    await pc.engine.pull();
    await pc.engine.push();

    phone.engine.claim('u1');
    const changed = await phone.engine.pull();
    expect(changed).toContain('gg.progress.v1');
    const phoneIds = Object.keys((phone.read('gg.progress.v1') as { lessons: object }).lessons).sort();
    expect(phoneIds).toEqual(['s1-01', 's1-02', 's1-03', 's1-04', 's1-05', 's1-06']);

    await phone.engine.push();
    await pc.engine.pull();
    expect(Object.keys((pc.read('gg.progress.v1') as { lessons: object }).lessons)).toContain('s1-06');
  });

  it('a lesson done on one device shows up on the other after a pull', async () => {
    const cloud = new FakeCloud();
    const pc = device(cloud);
    const phone = device(cloud);
    pc.engine.claim('u1');
    phone.engine.claim('u1');
    await pc.engine.pull();
    await phone.engine.pull();

    pc.write('bk:progress', { done: ['tang/physics/incline'], checks: {}, exams: {} });
    await vi.advanceTimersByTimeAsync(2000); // debounced push
    expect(cloud.value('bk:progress')).toContain('incline');

    await phone.engine.pull();
    expect(phone.read('bk:progress')).toMatchObject({ done: ['tang/physics/incline'] });
  });

  it('a deletion on one device stays deleted on the other', async () => {
    const cloud = new FakeCloud();
    const pc = device(cloud, { 'gg.shadow.v1': { a: '2026-12-01', b: '2026-12-02' } });
    pc.engine.claim('u1');
    await pc.engine.pull();
    await pc.engine.push();
    const phone = device(cloud);
    phone.engine.claim('u1');
    await phone.engine.pull();

    phone.write('gg.shadow.v1', { a: '2026-12-01' });
    await phone.engine.push();
    await pc.engine.pull();
    expect(pc.read('gg.shadow.v1')).toEqual({ a: '2026-12-01' });

    phone.write('interview:form', undefined); // removed key
    phone.write('home:goal', 40);
    await phone.engine.push();
    pc.write('interview:form', { name: 'x' });
    await pc.engine.push(); // pc's later edit wins over the earlier removal
    await phone.engine.pull();
    expect(phone.read('interview:form')).toEqual({ name: 'x' });
  });

  it('device-only keys never leave the browser', async () => {
    const cloud = new FakeCloud();
    const pc = device(cloud);
    pc.engine.claim('u1');
    await pc.engine.pull();
    for (const k of ['puzzle:active', 'site:unlock', 'jigsaw:lastSeed', 'matching:sigHistory', 'pro1sim:run:v2']) pc.write(k, 'x');
    pc.write('jigsaw:settings', { level: 'hard' });
    await pc.engine.push();
    const stored = Object.values(cloud.sections).flatMap((s) => Object.keys(s ?? {}));
    expect(stored).toEqual(['jigsaw:settings']);
    expect(isSynced(META_KEY)).toBe(false);
  });

  it('writing the same value again is not an edit', async () => {
    const cloud = new FakeCloud();
    const pc = device(cloud);
    pc.engine.claim('u1');
    await pc.engine.pull();
    pc.write('home:goal', 30);
    await pc.engine.push();
    const pushes = cloud.pushes;
    pc.write('home:goal', 30);
    await vi.advanceTimersByTimeAsync(5000);
    expect(cloud.pushes).toBe(pushes);
    expect(pc.engine.hasPending()).toBe(false);
  });

  it('another account signing in on this browser starts from its own data', async () => {
    const cloud = new FakeCloud();
    const shared = device(cloud, { 'gg.progress.v1': lessons(['s1-01']) });
    shared.engine.claim('alice');
    await shared.engine.pull();
    await shared.engine.push();

    const bobCloud = new FakeCloud();
    const bob = new SyncEngine(shared.storage, bobCloud.remote(), undefined, now);
    bob.claim('bob');
    expect(shared.storage.getItem('gg.progress.v1')).toBeNull();
    expect(shared.storage.getItem(OWNER_KEY)).toBe('bob');
    await bob.pull();
    await bob.push();
    expect(bobCloud.sections).toEqual({});
  });

  it('sign-out pushes what is pending, then clears the browser', async () => {
    const cloud = new FakeCloud();
    const pc = device(cloud);
    pc.engine.claim('u1');
    await pc.engine.pull();
    pc.storage.setItem('puzzle:active', 'rotation');
    pc.write('interview:answers', { q1: { text: 'mine', updated: 1 } });
    await pc.engine.signOut();
    expect(cloud.value('interview:answers')).toContain('mine');
    expect(pc.storage.getItem('interview:answers')).toBeNull();
    expect(pc.storage.getItem(META_KEY)).toBeNull();
    expect(pc.storage.getItem('puzzle:active')).toBe('rotation'); // device-only, harmless
  });

  it('offline: edits stay pending and go up once the cloud is back', async () => {
    const cloud = new FakeCloud();
    const pc = device(cloud);
    pc.engine.claim('u1');
    await pc.engine.pull();
    cloud.fail = true;
    pc.write('rotation:score', { correct: 3, total: 4 });
    await pc.engine.push();
    expect(pc.engine.status).toBe('offline');
    expect(pc.engine.hasPending()).toBe(true);
    cloud.fail = false;
    await vi.advanceTimersByTimeAsync(30_000);
    expect(cloud.value('rotation:score')).toBe(JSON.stringify({ correct: 3, total: 4 }));
    expect(pc.engine.status).toBe('idle');
  });

  it('wipe deletes the cloud copy and the browser copy', async () => {
    const cloud = new FakeCloud();
    const pc = device(cloud);
    pc.engine.claim('u1');
    await pc.engine.pull();
    pc.write('home:goal', 50);
    await pc.engine.push();
    await pc.engine.wipe();
    expect(cloud.sections).toEqual({});
    expect(pc.storage.getItem('home:goal')).toBeNull();
  });
});

describe('keys', () => {
  it('sorts keys into sections', () => {
    expect(sectionOf('gg.progress.v1')).toBe('english');
    expect(sectionOf('bk:progress')).toBe('bk');
    expect(sectionOf('interview:answers')).toBe('interview');
    expect(sectionOf('rotation:score')).toBe('scores');
    expect(sectionOf('dotWalk:pages')).toBe('scores');
    expect(sectionOf('home:days')).toBe('scores');
    expect(sectionOf('jigsaw:settings')).toBe('settings');
  });
});
