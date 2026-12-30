import type { SyncEngine } from '../engine';
import { installSync, rawStorage, uninstallSync } from '../install';

function fakeEngine() {
  const calls: [string, string | null, string | null][] = [];
  const engine = { noteWrite: (k: string, b: string | null, a: string | null) => calls.push([k, b, a]) } as unknown as SyncEngine;
  return { engine, calls };
}

afterEach(() => {
  uninstallSync();
  window.localStorage.clear();
});

describe('installSync', () => {
  it('reports every localStorage write, removal and clear with the value before and after', () => {
    const { engine, calls } = fakeEngine();
    installSync(engine);
    window.localStorage.setItem('home:goal', '30');
    window.localStorage.setItem('home:goal', '40');
    window.localStorage.removeItem('home:goal');
    window.localStorage.setItem('a', '1');
    window.localStorage.clear();
    expect(calls).toEqual([
      ['home:goal', null, '30'],
      ['home:goal', '30', '40'],
      ['home:goal', '40', null],
      ['a', null, '1'],
      ['a', '1', null],
    ]);
  });

  it('leaves sessionStorage and the engine\u2019s own raw writes alone', () => {
    const { engine, calls } = fakeEngine();
    installSync(engine);
    window.sessionStorage.setItem('puzzle:return', 'home');
    rawStorage.set('gg.lang', 'en');
    rawStorage.remove('gg.lang');
    expect(calls).toEqual([]);
  });

  it('passes writes straight through after sign-out', () => {
    const { engine, calls } = fakeEngine();
    installSync(engine);
    uninstallSync();
    window.localStorage.setItem('home:goal', '30');
    expect(window.localStorage.getItem('home:goal')).toBe('30');
    expect(calls).toEqual([]);
  });
});
