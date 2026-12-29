import { plain } from './Rich';

/**
 * Browser text-to-speech, ported from the original site: an American English
 * voice for sentences, a male or female voice per scene character, and the
 * narration read in the page language. Everything is a no-op when the browser
 * has no speech synthesis.
 */
const synth = (): SpeechSynthesis | null => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null);
const voices = () => synth()?.getVoices() ?? [];

export function pickVoice(): SpeechSynthesisVoice | null {
  const vs = voices();
  for (const n of ['Google US English', 'Microsoft Aria', 'Microsoft Jenny', 'Samantha', 'Microsoft Zira']) {
    const v = vs.find((x) => x.name.indexOf(n) === 0);
    if (v) return v;
  }
  return vs.find((x) => /^en[-_]US/i.test(x.lang)) ?? vs.find((x) => /^en/i.test(x.lang)) ?? null;
}

const FEM = /aria|jenny|zira|samantha|female|susan|hazel|libby|sonia|michelle|ava|allison|emma|google us english|google uk english female|karen|moira|tessa/i;
const MAL = /guy|david|mark|christopher|eric|male|george|ryan|daniel|alex|fred|roger|steffan|tom|james|google uk english male/i;

/** A voice that fits a scene character (f* and om are women). */
export function voiceFor(design: string): SpeechSynthesisVoice | null {
  const en = voices().filter((v) => /^en/i.test(v.lang));
  const fem = /^f|^om/.test(design);
  const pool = en.filter((v) => (fem ? FEM.test(v.name) && !/\bmale\b/i.test(v.name) : MAL.test(v.name) && !/female/i.test(v.name)));
  const us = pool.filter((v) => /en[-_]US/i.test(v.lang));
  const list = us.length ? us : pool;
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
  const v = o.voice === undefined ? (u.lang === 'en-US' ? pickVoice() : null) : o.voice;
  if (v) u.voice = v;
  if (o.onStart) u.onstart = o.onStart;
  if (o.onWord) u.onboundary = (e) => (e.name === 'word' || e.name === undefined) && o.onWord!();
  if (o.onEnd) u.onend = u.onerror = o.onEnd;
  s.speak(u);
  return true;
}

export function stopSpeech() {
  synth()?.cancel();
}

/** A voice for narration in the page language (Thai needs a Thai voice installed). */
export function narrationVoice(lang: 'th' | 'en'): SpeechSynthesisVoice | null {
  const tag = lang === 'en' ? 'en-US' : 'th-TH';
  const vs = voices();
  return vs.find((x) => x.lang.replace('_', '-').indexOf(tag) === 0) ?? vs.find((x) => x.lang.indexOf(tag.slice(0, 2)) === 0) ?? null;
}
