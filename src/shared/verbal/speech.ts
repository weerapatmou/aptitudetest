// TTS for bank items, through Dot Walking's speech engine (createSpeech).

import { useEffect, useRef } from 'react';
import { createSpeech, type SpeechEngine } from '@/dot-walking-test/speech';
import type { VerbalItem, VerbalLang } from './types';

export type VerbalSpeech = {
  engine: SpeechEngine;
  /** Speak the item's question; onEnd fires once (also when muted / unsupported, after a paced delay). */
  ask: (item: VerbalItem, lang: VerbalLang, onEnd?: () => void) => void;
  /** Speak the item's answer. */
  reveal: (item: VerbalItem, lang: VerbalLang, onEnd?: () => void) => void;
  cancel: () => void;
};

/**
 * One speech engine per component. `muted` and `rate` are read through refs so
 * toggling mute mid-session takes effect on the next utterance.
 */
export function useVerbalSpeech(muted: boolean, rate = 1): VerbalSpeech {
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const rateRef = useRef(rate);
  rateRef.current = rate;
  const ref = useRef<VerbalSpeech | null>(null);
  if (!ref.current) {
    const engine = createSpeech(
      () => mutedRef.current,
      () => rateRef.current,
    );
    ref.current = {
      engine,
      ask: (item, lang, onEnd) => engine.speakParts(item.speech[lang], onEnd ?? (() => {})),
      reveal: (item, lang, onEnd) => engine.speakParts(item.spokenAnswer[lang], onEnd ?? (() => {})),
      cancel: () => engine.cancel(),
    };
  }
  useEffect(() => {
    if (muted) ref.current?.cancel();
  }, [muted]);
  useEffect(() => () => ref.current?.cancel(), []);
  return ref.current;
}
