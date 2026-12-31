import { plain } from './Rich';
import { readAccent, type Accent } from './store';

/**
 * Browser text-to-speech, ported from the original site: an American English
 * voice for sentences, a male or female voice per scene character, and the
 * narration read in the page language. Everything is a no-op when the browser
 * has no speech synthesis.
 */
const synth = (): SpeechSynthesis | null => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null);
const voices = () => synth()?.getVoices() ?? [];

/** A spoken accent; `mix` rotates between whichever of the three are installed. */
export type Spoken = Exclude<Accent, 'mix'>;
export const ACCENTS: Spoken[] = ['us', 'gb', 'au'];
const TAG: Record<Spoken, RegExp> = { us: /^en[-_]US/i, gb: /^en[-_]GB/i, au: /^en[-_]AU/i };
// Preferred voices per accent, best first (Chrome's Google voices, Edge's natural voices, macOS).
const PREFER: Record<Spoken, string[]> = {
  us: ['Google US English', 'Microsoft Aria', 'Microsoft Jenny', 'Samantha', 'Microsoft Zira'],
  gb: ['Google UK English Female', 'Microsoft Sonia', 'Microsoft Libby', 'Google UK English Male', 'Microsoft Ryan', 'Daniel', 'Kate', 'Microsoft Hazel', 'Microsoft George'],
  au: ['Microsoft Natasha', 'Microsoft William', 'Karen', 'Catherine', 'Microsoft Catherine', 'Microsoft James'],
};

/** Is a voice for this accent installed? (False until the browser has loaded its voices.) */
export const hasAccent = (a: Spoken) => voices().some((v) => TAG[a].test(v.lang));

let mixTurn = 0;
/** The accent the next sentence uses: the chosen one, or the next installed one in `mix`. */
export function nextAccent(a: Accent = readAccent()): Spoken {
  if (a !== 'mix') return a;
  const have = ACCENTS.filter(hasAccent);
  if (!have.length) return 'us';
  return have[mixTurn++ % have.length];
}

export function pickVoice(accent: Spoken = 'us'): SpeechSynthesisVoice | null {
  const vs = voices();
  for (const n of PREFER[accent]) {
    const v = vs.find((x) => x.name.indexOf(n) === 0 && TAG[accent].test(x.lang));
    if (v) return v;
  }
  const own = vs.find((x) => TAG[accent].test(x.lang));
  if (own) return own;
  return accent === 'us' ? (vs.find((x) => /^en/i.test(x.lang)) ?? null) : pickVoice('us');
}

const FEM = /aria|jenny|zira|samantha|female|susan|hazel|libby|sonia|michelle|ava|allison|emma|google us english|google uk english female|karen|moira|tessa/i;
const MAL = /guy|david|mark|christopher|eric|male|george|ryan|daniel|alex|fred|roger|steffan|tom|james|google uk english male/i;

/** A character keeps one accent through a scene; in `mix` the cast is spread over the installed accents. */
export function accentFor(design: string, a: Accent = readAccent()): Spoken {
  if (a !== 'mix') return a;
  const have = ACCENTS.filter(hasAccent);
  if (!have.length) return 'us';
  const n = parseInt(design.replace(/\D/g, '') || '0', 10) + (/^f|^om/.test(design) ? 1 : 0);
  return have[n % have.length];
}

/** A voice that fits a scene character (f* and om are women), in the chosen accent when one is installed. */
export function voiceFor(design: string, accent: Spoken = accentFor(design)): SpeechSynthesisVoice | null {
  const en = voices().filter((v) => /^en/i.test(v.lang));
  const fem = /^f|^om/.test(design);
  const pool = en.filter((v) => (fem ? FEM.test(v.name) && !/\bmale\b/i.test(v.name) : MAL.test(v.name) && !/female/i.test(v.name)));
  const own = pool.filter((v) => TAG[accent].test(v.lang));
  const us = pool.filter((v) => TAG.us.test(v.lang));
  const list = own.length ? own : us.length ? us : pool;
  if (!list.length) return null;
  const n = parseInt(design.replace(/\D/g, '') || '0', 10);
  return list[n % list.length];
}

export const PITCH: Record<string, number> = { f1: 1.08, f2: 1.0, f3: 1.12, f4: 1.04, f5: 0.98, m1: 1.0, m2: 0.95, m3: 1.04, m4: 0.92, m5: 0.98, om: 0.96, od: 0.86 };

export type SayOptions = {
  rate?: number;
  pitch?: number;
  lang?: string;
  voice?: SpeechSynthesisVoice | null;
  onStart?: () => void;
  onEnd?: () => void;
  onWord?: () => void;
};

export const canSpeak = () => synth() !== null;

/** Speak text (markup removed), cancelling anything already speaking. Returns false when there is no TTS. */
export function say(text: string, o: SayOptions = {}): boolean {
  const s = synth();
  if (!s || typeof SpeechSynthesisUtterance === 'undefined') return false;
  s.cancel();
  const u = new SpeechSynthesisUtterance(plain(text));
  u.lang = o.lang ?? 'en-US';
  u.rate = o.rate ?? 0.92;
  if (o.pitch) u.pitch = o.pitch;
  const v = o.voice === undefined ? (u.lang === 'en-US' ? pickVoice(nextAccent()) : null) : o.voice;
  if (v) {
    u.voice = v;
    if (/^en/i.test(v.lang)) u.lang = v.lang.replace('_', '-');
  }
  if (o.onStart) u.onstart = o.onStart;
  if (o.onWord) u.onboundary = (e) => (e.name === 'word' || e.name === undefined) && o.onWord!();
  if (o.onEnd) u.onend = u.onerror = o.onEnd;
  s.speak(u);
  return true;
}

export function stopSpeech() {
  loopToken++;
  synth()?.cancel();
}

let loopToken = 0;
/**
 * Shadowing loop: say a sentence `times` times, leaving a gap after each one
 * about as long as the sentence itself, so there is room to repeat it out loud.
 * In `mix` each repeat comes in the next accent. Returns a cancel function.
 */
export function sayLoop(
  text: string,
  times: number,
  o: { rate?: number; design?: string; onRep?: (n: number) => void; onEnd?: () => void } = {},
): () => void {
  const token = ++loopToken;
  const live = () => token === loopToken;
  let timer: number | undefined;
  const rep = (n: number) => {
    if (!live()) return;
    if (n >= times) return o.onEnd?.();
    o.onRep?.(n + 1);
    const accent = nextAccent();
    const started = Date.now();
    const next = () => {
      if (!live()) return;
      const gap = Math.max(1200, Math.min(8000, (Date.now() - started) * 1.15));
      timer = window.setTimeout(() => rep(n + 1), gap);
    };
    const voice = o.design ? voiceFor(o.design, accent) : pickVoice(accent);
    const spoke = say(text, { rate: o.rate, voice, onEnd: next });
    if (!spoke) {
      // no TTS: still pace the repeats by the sentence length
      timer = window.setTimeout(next, 600 + plain(text).length * 55);
    }
  };
  // say() cancels speech but must not end this loop, so take the token after it starts
  rep(0);
  return () => {
    if (live()) loopToken++;
    window.clearTimeout(timer);
    synth()?.cancel();
  };
}

/** A voice for narration in the page language (Thai needs a Thai voice installed). */
export function narrationVoice(lang: 'th' | 'en'): SpeechSynthesisVoice | null {
  const tag = lang === 'en' ? 'en-US' : 'th-TH';
  const vs = voices();
  return vs.find((x) => x.lang.replace('_', '-').indexOf(tag) === 0) ?? vs.find((x) => x.lang.indexOf(tag.slice(0, 2)) === 0) ?? null;
}
