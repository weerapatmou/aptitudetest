// Thin wrapper over the Web Speech API's SpeechRecognition (Chrome/Edge/Safari).
// Feature-detected; callers fall back to self-grading when unsupported.

/* Minimal typings — SpeechRecognition isn't in lib.dom for all TS versions. */
type RecAlternative = { transcript: string };
type RecResult = { isFinal: boolean; length: number; [i: number]: RecAlternative };
type RecEvent = { resultIndex: number; results: { length: number; [i: number]: RecResult } };
type RecErrorEvent = { error: string };
type Rec = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: RecEvent) => void) | null;
  onerror: ((e: RecErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type RecCtor = new () => Rec;

function getCtor(): RecCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export type Listener = {
  /** Full transcript so far (final + interim). */
  onText: (text: string) => void;
  /** Recognition stopped (by stop(), silence, or error). */
  onEnd: (finalText: string) => void;
  onError?: (code: string) => void;
};

export type Recognizer = {
  supported: boolean;
  start: (lang: 'en-US' | 'th-TH', l: Listener) => void;
  stop: () => void;
  abort: () => void;
};

export function createRecognizer(): Recognizer {
  const Ctor = getCtor();
  let rec: Rec | null = null;

  const teardown = () => {
    if (!rec) return;
    rec.onresult = null;
    rec.onerror = null;
    rec.onend = null;
    rec = null;
  };

  return {
    supported: !!Ctor,

    start: (lang, l) => {
      if (!Ctor) {
        l.onError?.('unsupported');
        l.onEnd('');
        return;
      }
      if (rec) {
        try {
          rec.abort();
        } catch {
          /* ignore */
        }
        teardown();
      }
      const r = new Ctor();
      rec = r;
      r.lang = lang;
      r.continuous = true;
      r.interimResults = true;
      r.maxAlternatives = 1;

      let finalText = '';
      let latest = '';
      r.onresult = (e) => {
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const res = e.results[i]!;
          const t = res[0]?.transcript ?? '';
          if (res.isFinal) finalText += ' ' + t;
          else interim += ' ' + t;
        }
        latest = (finalText + ' ' + interim).replace(/\s+/g, ' ').trim();
        l.onText(latest);
      };
      r.onerror = (e) => {
        l.onError?.(e.error);
      };
      r.onend = () => {
        if (rec !== r) return;
        teardown();
        l.onEnd(latest);
      };
      try {
        r.start();
      } catch {
        teardown();
        l.onError?.('start-failed');
        l.onEnd('');
      }
    },

    stop: () => {
      try {
        rec?.stop();
      } catch {
        /* ignore */
      }
    },

    abort: () => {
      const r = rec;
      teardown();
      try {
        r?.abort();
      } catch {
        /* ignore */
      }
    },
  };
}
