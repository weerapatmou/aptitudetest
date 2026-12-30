// Routes every localStorage write in the app through the sync engine, so the
// ~15 modules that save progress need no change. Installed once, from
// AuthGate after sign-in; never in tests.

import type { SyncEngine } from './engine';

const proto = typeof Storage === 'undefined' ? null : Storage.prototype;
const origSet = proto?.setItem;
const origRemove = proto?.removeItem;
const origClear = proto?.clear;

let engine: SyncEngine | null = null;

/** Storage methods that skip tracking: what the engine itself uses to write pulled values. */
export const rawStorage = {
  set: (k: string, v: string) => origSet!.call(window.localStorage, k, v),
  remove: (k: string) => origRemove!.call(window.localStorage, k),
};

let patched = false;

export function installSync(e: SyncEngine) {
  engine = e;
  if (patched || !proto || !origSet || !origRemove || !origClear) return;
  patched = true;
  proto.setItem = function (this: Storage, key: string, value: string) {
    const track = engine && this === window.localStorage;
    const before = track ? this.getItem(key) : null;
    origSet.call(this, key, value);
    if (track) engine!.noteWrite(key, before, this.getItem(key));
  };
  proto.removeItem = function (this: Storage, key: string) {
    const track = engine && this === window.localStorage;
    const before = track ? this.getItem(key) : null;
    origRemove.call(this, key);
    if (track) engine!.noteWrite(key, before, null);
  };
  proto.clear = function (this: Storage) {
    if (!engine || this !== window.localStorage) return origClear.call(this);
    const keys: string[] = [];
    for (let i = 0; i < this.length; i++) keys.push(this.key(i)!);
    for (const k of keys) proto.removeItem.call(this, k);
  };
}

/** Stop tracking (on sign-out). The patched methods stay but pass straight through. */
export function uninstallSync() {
  engine = null;
}
