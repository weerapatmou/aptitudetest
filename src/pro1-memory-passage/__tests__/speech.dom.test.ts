import { afterEach, describe, expect, it, vi } from 'vitest';
import { createProctorSpeech, lineMs, proctorScript } from '../speech';

class FakeUtterance {
  text: string;
  lang = '';
  rate = 1;
  voice: unknown = null;
  onstart: (() => void) | null = null;
  onend: (() => void) | null = null;
  onerror: ((e: { error: string }) => void) | null = null;
  constructor(t: string) {
    this.text = t;
  }
}

function installSynth(behaviour: 'error' | 'instant' | 'none') {
  const synth = {
    speak: (u: FakeUtterance) => {
      if (behaviour === 'error') setTimeout(() => u.onerror?.({ error: 'synthesis-failed' }), 10);
      if (behaviour === 'instant') setTimeout(() => u.onend?.(), 1);
    },
    cancel: () => {},
    resume: () => {},
    getVoices: () => [],
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  (globalThis as Record<string, unknown>).SpeechSynthesisUtterance = FakeUtterance;
}

afterEach(() => {
  vi.useRealTimers();
  delete (window as unknown as Record<string, unknown>).speechSynthesis;
  delete (globalThis as Record<string, unknown>).SpeechSynthesisUtterance;
});

const lines = proctorScript({ approxItems: 10, approxMin: 5, questions: 20 }).map((l) => l.en);
const totalMs = lines.reduce((s, l) => s + lineMs(l), 0) / 0.95;

describe('proctor speech', () => {
  it('script is about a minute of talk and names the real counts', () => {
    expect(totalMs / 1000).toBeGreaterThan(45);
    expect(totalMs / 1000).toBeLessThan(75);
    expect(lines.join(' ')).toContain('ten approximation questions');
    expect(lines.join(' ')).toContain('twenty questions');
  });

  it.each(['error', 'instant', 'none'] as const)('captions still run through every line when speech %s', (b) => {
    vi.useFakeTimers();
    if (b !== 'none') installSynth(b);
    const onLine = vi.fn();
    const onEnd = vi.fn();
    createProctorSpeech(() => false).speak(lines, onLine, onEnd);
    vi.advanceTimersByTime(totalMs * 2 + 5000);
    expect(onLine.mock.calls.map((c) => c[0])).toEqual(expect.arrayContaining(lines.map((_, i) => i)));
    expect(onLine.mock.calls.at(-1)![0]).toBe(lines.length - 1);
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it('cancel stops captions and the end callback', () => {
    vi.useFakeTimers();
    const onEnd = vi.fn();
    const sp = createProctorSpeech(() => true);
    sp.speak(lines, () => {}, onEnd);
    sp.cancel();
    vi.advanceTimersByTime(totalMs * 2);
    expect(onEnd).not.toHaveBeenCalled();
  });
});
