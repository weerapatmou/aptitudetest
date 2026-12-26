// Thin Web Speech API (speechSynthesis) wrapper for the examiner questions.
// No dependency; degrades to a timed no-op when speech synthesis is unavailable.

import type { SpeechPart } from './questions/generate';

export type SpeechEngine = {
  supported: boolean;
  /** Call from a user gesture (Start) to unlock TTS on iOS and warm the voice list. */
  prime: () => void;
  /**
   * Speak the parts in order; onEnd fires exactly once after the last one
   * finishes — or after a watchdog, because Chrome sometimes never fires onend.
   */
  speakParts: (parts: SpeechPart[], onEnd: () => void) => void;
  cancel: () => void;
  /** True when speech will actually be heard (supported and not muted). */
  audible: () => boolean;
};

function getSynth(): SpeechSynthesis | null {
  if (typeof window === 'undefined') return null;
  return window.speechSynthesis ?? null;
}

// Rough spoken-duration estimate (ms) for the no-TTS fallback so the loop keeps timing.
export function estimateMs(parts: SpeechPart[]): number {
  const chars = parts.reduce((n, p) => n + p.text.length, 0);
  return Math.max(700, chars * 65);
}

/** Longest we wait for a real utterance to report onend before moving on anyway. */
export function watchdogMs(parts: SpeechPart[], rate: number): number {
  return Math.max(2500, (2 * estimateMs(parts)) / rate);
}

const clampRate = (r: number) => Math.max(0.5, Math.min(1.5, r || 1));

export function createSpeech(isMuted: () => boolean, getRate: () => number = () => 1): SpeechEngine {
  const synth = getSynth();
  const supported = !!synth && typeof SpeechSynthesisUtterance !== 'undefined';
  let voices: SpeechSynthesisVoice[] = [];
  // Bumped by every speakParts/cancel: a stale watchdog must not cancel newer speech.
  let generation = 0;

  const loadVoices = () => {
    if (!synth) return;
    voices = synth.getVoices();
  };
  if (synth) {
    loadVoices();
    // Voices often load asynchronously.
    try {
      synth.addEventListener?.('voiceschanged', loadVoices);
    } catch {
      /* older browsers: onvoiceschanged only */
      synth.onvoiceschanged = loadVoices;
    }
  }

  const pickVoice = (lang: 'th' | 'en'): SpeechSynthesisVoice | undefined => {
    const prefix = lang === 'th' ? 'th' : 'en';
    return (
      voices.find((v) => v.lang?.toLowerCase().startsWith(prefix + '-')) ??
      voices.find((v) => v.lang?.toLowerCase().startsWith(prefix))
    );
  };

  return {
    supported,

    prime: () => {
      if (!synth) return;
      loadVoices();
      // A tiny near-silent utterance unlocks the queue on iOS Safari.
      try {
        const u = new SpeechSynthesisUtterance('');
        u.volume = 0;
        synth.speak(u);
        synth.resume();
      } catch {
        /* ignore */
      }
    },

    speakParts: (parts, onEnd) => {
      const rate = clampRate(getRate());
      let done = false;
      let watchdog: ReturnType<typeof setTimeout> | null = null;
      const finish = () => {
        if (done) return;
        done = true;
        if (watchdog !== null) clearTimeout(watchdog);
        onEnd();
      };
      // When muted or unsupported, stay silent but keep the loop paced naturally.
      if (!synth || !supported || isMuted() || parts.length === 0) {
        setTimeout(finish, estimateMs(parts) / rate);
        return;
      }
      const gen = ++generation;
      try {
        synth.cancel(); // drop anything still pending
      } catch {
        /* ignore */
      }
      // Watchdog: Chrome sometimes never fires onend/onerror — resolve anyway so the
      // caller never hangs, and silence the stuck queue if it is still ours.
      watchdog = setTimeout(() => {
        if (gen === generation) {
          try {
            synth.cancel();
          } catch {
            /* ignore */
          }
        }
        finish();
      }, watchdogMs(parts, rate));
      try {
        parts.forEach((part, i) => {
          const u = new SpeechSynthesisUtterance(part.text);
          u.lang = part.lang === 'th' ? 'th-TH' : 'en-US';
          const v = pickVoice(part.lang);
          if (v) u.voice = v;
          u.rate = rate;
          if (i === parts.length - 1) {
            u.onend = () => finish();
            u.onerror = () => finish();
          }
          synth.speak(u);
        });
        // iOS Safari sometimes pauses the queue; nudge it.
        synth.resume();
      } catch {
        finish();
      }
    },

    audible: () => supported && !isMuted(),

    cancel: () => {
      generation++;
      if (synth) {
        try {
          synth.cancel();
        } catch {
          /* ignore */
        }
      }
    },
  };
}
