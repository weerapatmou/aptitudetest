// Keeps this browser's localStorage and the signed-in account's cloud copy in
// step. localStorage stays the source every page reads; the cloud is a copy
// that other devices pull from. No Firebase here: the cloud is the `Remote`
// interface (Firestore in ./firestoreRemote, an in-memory fake in tests).

import { META_KEY, OWNER_KEY, SECTIONS, isSynced, sectionOf, type Section } from './keys';
import { resolve, type Entry } from './merge';

export type Remote = {
  /** Every stored key in every section, keys already decoded. */
  pull(): Promise<Record<string, Entry>>;
  /** Write these keys into one section, leaving its other keys as they are. */
  push(section: Section, entries: Record<string, Entry>): Promise<void>;
  /** Delete everything stored for the account. */
  wipe(): Promise<void>;
};

/** Per key: `t` = last edit here, `s` = the cloud's `t` when the two last agreed. */
type Meta = Record<string, { t: number; s?: number }>;

export type SyncStatus = 'idle' | 'syncing' | 'offline';

export const PUSH_DELAY_MS = 2000;
const RETRY_MS = 30_000;

export class SyncEngine {
  private meta: Meta;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private queue: Promise<unknown> = Promise.resolve();
  private lastT = 0;
  private statusListeners = new Set<(s: SyncStatus) => void>();
  status: SyncStatus = 'idle';

  constructor(
    private readonly storage: Storage,
    private readonly remote: Remote,
    /** The storage methods without the write tracking that ./install adds. */
    private readonly raw: { set: (k: string, v: string) => void; remove: (k: string) => void } = {
      set: (k, v) => storage.setItem(k, v),
      remove: (k) => storage.removeItem(k),
    },
    private readonly now: () => number = Date.now,
  ) {
    this.meta = this.readMeta();
  }

  /**
   * Prepare this browser for `uid`. Data left by a different account is
   * cleared first, so it never merges into the wrong account. Data from
   * before sync existed (no owner yet) is kept and merged into this account.
   */
  claim(uid: string) {
    const owner = this.storage.getItem(OWNER_KEY);
    if (owner && owner !== uid) this.clearLocal();
    this.raw.set(OWNER_KEY, uid);
  }

  /** Record that a page wrote `key`. Called by ./install for every localStorage write. */
  noteWrite(key: string, before: string | null, after: string | null) {
    if (!isSynced(key) || before === after) return;
    this.meta = this.readMeta(); // another tab may have changed it
    const m = this.meta[key];
    this.meta[key] = { t: this.stamp(), ...(m?.s === undefined ? {} : { s: m.s }) };
    this.saveMeta();
    this.schedulePush();
  }

  /** Fetch the cloud copy and fold it into localStorage. Resolves to the keys whose value changed here. */
  pull(): Promise<string[]> {
    return this.enqueue(async () => {
      this.setStatus('syncing');
      let remote: Record<string, Entry>;
      try {
        remote = await this.remote.pull();
      } catch (e) {
        this.setStatus('offline');
        throw e;
      }
      const changed = this.fold(remote);
      this.setStatus('idle');
      if (this.dirtyKeys().length) this.schedulePush(0);
      return changed;
    });
  }

  /** Send every key edited since the last sync. */
  push(): Promise<void> {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    return this.enqueue(async () => {
      this.meta = this.readMeta();
      const dirty = this.dirtyKeys();
      if (!dirty.length) return;
      this.setStatus('syncing');
      const bySection = new Map<Section, Record<string, Entry>>();
      for (const key of dirty) {
        const sec = sectionOf(key);
        const group = bySection.get(sec) ?? {};
        group[key] = { v: this.storage.getItem(key), t: this.meta[key]!.t };
        bySection.set(sec, group);
      }
      try {
        for (const sec of SECTIONS) {
          const group = bySection.get(sec);
          if (!group) continue;
          await this.remote.push(sec, group);
          // Mark as synced only what wasn't edited again while we waited.
          this.meta = this.readMeta();
          for (const [key, e] of Object.entries(group)) if (this.meta[key]?.t === e.t) this.meta[key] = { t: e.t, s: e.t };
          this.saveMeta();
        }
        this.setStatus('idle');
      } catch {
        this.setStatus('offline');
        this.schedulePush(RETRY_MS);
      }
    });
  }

  /** Push anything pending, then remove this account's data from the browser. */
  async signOut() {
    try {
      await this.push();
    } finally {
      this.clearLocal();
    }
  }

  /** Delete the account's cloud copy and this browser's copy. */
  async wipe() {
    await this.enqueue(() => this.remote.wipe());
    this.clearLocal();
  }

  hasPending() {
    this.meta = this.readMeta();
    return this.dirtyKeys().length > 0;
  }

  onStatus(f: (s: SyncStatus) => void) {
    this.statusListeners.add(f);
    return () => this.statusListeners.delete(f);
  }

  dispose() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }

  // ── internals ──────────────────────────────────────────────────────────

  private fold(remote: Record<string, Entry>): string[] {
    this.meta = this.readMeta();
    const keys = new Set<string>(Object.keys(remote).filter(isSynced));
    for (const k of this.localKeys()) keys.add(k);
    for (const k of Object.keys(this.meta)) keys.add(k);
    const changed: string[] = [];
    for (const key of keys) {
      const value = this.storage.getItem(key);
      const m = this.meta[key];
      const local: Entry | undefined = value !== null ? { v: value, t: m?.t ?? 0 } : m ? { v: null, t: m.t } : undefined;
      const r = remote[key];
      const res = resolve(key, local, r, m?.s);
      if (res.take === 'remote' && r) {
        if (r.v !== value) {
          this.write(key, r.v);
          changed.push(key);
        }
        this.meta[key] = { t: r.t, s: r.t };
      } else if (res.take === 'merged' && r) {
        this.write(key, res.v);
        changed.push(key);
        this.meta[key] = { t: this.stamp(), s: r.t };
      } else if (local) {
        // Keeping ours: it is pushed unless the cloud already has it.
        this.meta[key] = r && r.v === local.v ? { t: r.t, s: r.t } : { t: local.t, ...(m?.s === undefined ? {} : { s: m.s }) };
      }
    }
    this.saveMeta();
    return changed;
  }

  private write(key: string, v: string | null) {
    if (v === null) this.raw.remove(key);
    else this.raw.set(key, v);
  }

  private localKeys(): string[] {
    const out: string[] = [];
    for (let i = 0; i < this.storage.length; i++) {
      const k = this.storage.key(i);
      if (k !== null && isSynced(k)) out.push(k);
    }
    return out;
  }

  private dirtyKeys(): string[] {
    return Object.entries(this.meta)
      .filter(([, m]) => m.s === undefined || m.t > m.s)
      .map(([k]) => k);
  }

  private clearLocal() {
    this.dispose();
    for (const k of this.localKeys()) this.raw.remove(k);
    this.raw.remove(META_KEY);
    this.raw.remove(OWNER_KEY);
    this.meta = {};
  }

  private schedulePush(delay = PUSH_DELAY_MS) {
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.timer = null;
      void this.push();
    }, delay);
  }

  /** Strictly increasing edit times, so two writes in one millisecond still order. */
  private stamp() {
    this.lastT = Math.max(this.now(), this.lastT + 1);
    return this.lastT;
  }

  private enqueue<T>(job: () => Promise<T>): Promise<T> {
    const run = this.queue.then(job, job);
    this.queue = run.catch(() => undefined);
    return run;
  }

  private setStatus(s: SyncStatus) {
    if (this.status === s) return;
    this.status = s;
    this.statusListeners.forEach((f) => f(s));
  }

  private readMeta(): Meta {
    try {
      const raw = JSON.parse(this.storage.getItem(META_KEY) ?? '{}') as unknown;
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
      const out: Meta = {};
      for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
        const m = v as { t?: unknown; s?: unknown };
        if (m && typeof m.t === 'number') out[k] = typeof m.s === 'number' ? { t: m.t, s: m.s } : { t: m.t };
      }
      return out;
    } catch {
      return {};
    }
  }

  private saveMeta() {
    try {
      this.raw.set(META_KEY, JSON.stringify(this.meta));
    } catch {
      /* quota: edits still sync this session */
    }
  }
}
