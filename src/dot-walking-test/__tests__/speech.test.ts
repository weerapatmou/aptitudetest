// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createSpeech, watchdogMs } from '../speech';

type FakeUtt = { text: string; onend?: () => void; onerror?: () => void };

function installFakeSynth({ firesEnd }: { firesEnd: boolean }) {
  const spoken: FakeUtt[] = [];
  const synth = {
    speak: vi.fn((u: FakeUtt) => {
      spoken.push(u);
      if (firesEnd) setTimeout(() => u.onend?.(), 300);
    }),
    cancel: vi.fn(),
    resume: vi.fn(),
    getVoices: () => [],
    addEventListener: vi.fn(),
  };
  vi.stubGlobal('speechSynthesis', synth);
  vi.stubGlobal(
    'SpeechSynthesisUtterance',
    class {
      text: string;
      constructor(t: string) {
        this.text = t;
      }
    },
  );
  return { synth, spoken };
}

describe('speech watchdog', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('resolves (and cancels) when Chrome never fires onend', () => {
    const { synth } = installFakeSynth({ firesEnd: false });
    const sp = createSpeech(() => false, () => 1);
    expect(sp.supported).toBe(true);
    const onEnd = vi.fn();
    const parts = [{ text: 'four seven two nine', lang: 'en' as const }];
    sp.speakParts(parts, onEnd);
    const cancelsBefore = synth.cancel.mock.calls.length;
    vi.advanceTimersByTime(watchdogMs(parts, 1) - 1);
    expect(onEnd).not.toHaveBeenCalled();
    vi.advanceTimersByTime(2);
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(synth.cancel.mock.calls.length).toBe(cancelsBefore + 1);
    vi.advanceTimersByTime(60_000);
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it('watchdog ≈ 2× the spoken-length estimate, scaled by rate', () => {
    const long = [{ text: 'x'.repeat(100), lang: 'en' as const }];
    expect(watchdogMs(long, 1)).toBe(13000);
    expect(watchdogMs(long, 0.5)).toBe(26000);
    expect(watchdogMs([{ text: '4', lang: 'en' }], 1)).toBe(2500); // floor for single items
  });

  it('normal onend fires once; the watchdog does not fire again', () => {
    installFakeSynth({ firesEnd: true });
    const sp = createSpeech(() => false, () => 1);
    const onEnd = vi.fn();
    sp.speakParts([{ text: 'seven', lang: 'en' }], onEnd);
    vi.advanceTimersByTime(300);
    expect(onEnd).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(60_000);
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it('a stale watchdog does not cancel newer speech', () => {
    const { synth } = installFakeSynth({ firesEnd: false });
    const sp = createSpeech(() => false, () => 1);
    const first = vi.fn();
    sp.speakParts([{ text: 'one', lang: 'en' }], first);
    vi.advanceTimersByTime(1000);
    sp.speakParts([{ text: 'x'.repeat(200), lang: 'en' }], vi.fn()); // long, newer
    const cancels = synth.cancel.mock.calls.length;
    vi.advanceTimersByTime(2000); // first watchdog fires
    expect(first).toHaveBeenCalledTimes(1);
    expect(synth.cancel.mock.calls.length).toBe(cancels); // newer speech untouched
  });

  it('muted: silent, paced timer, audible() is false', () => {
    const { synth } = installFakeSynth({ firesEnd: true });
    const sp = createSpeech(() => true, () => 1);
    expect(sp.audible()).toBe(false);
    const onEnd = vi.fn();
    sp.speakParts([{ text: 'seven', lang: 'en' }], onEnd);
    expect(synth.speak).not.toHaveBeenCalled();
    vi.advanceTimersByTime(700);
    expect(onEnd).toHaveBeenCalledTimes(1);
  });
});
