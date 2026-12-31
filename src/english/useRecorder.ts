import { useCallback, useEffect, useRef, useState } from 'react';
import { useT } from './i18n';
import { plain } from './Rich';

type Recog = {
  stop: () => void;
  start: () => void;
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: { 0: { transcript: string } }[] }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
};

/** What speech recognition heard, word by word against the target sentence; a string is a message instead. */
export type Heard = { said: string; words: { w: string; hit: boolean }[] } | string | null;

const words = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’]/g, "'")
    .replace(/[^a-z0-9' ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

/** Compare what was said with the target, word by word (as the original Shadowing did). */
export function matchWords(target: string, said: string) {
  const got = words(said);
  return words(plain(target)).map((w) => ({ w, hit: got.includes(w) }));
}

/**
 * Record yourself, play it back, and optionally let the browser's speech
 * recognition check the words. Shared by Shadowing, Phrases and Vocab.
 */
export function useRecorder() {
  const { t } = useT();
  const [mine, setMine] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [heard, setHeard] = useState<Heard>(null);
  const rec = useRef<{ recorder: MediaRecorder; stream: MediaStream } | null>(null);
  const recog = useRef<Recog | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const mineRef = useRef<string | null>(null);
  mineRef.current = mine;

  useEffect(
    () => () => {
      rec.current?.stream.getTracks().forEach((tr) => tr.stop());
      if (mineRef.current) URL.revokeObjectURL(mineRef.current);
    },
    [],
  );

  /** Forget the last recording and result (when moving to another sentence). */
  const reset = useCallback(() => {
    setMine((old) => {
      if (old) URL.revokeObjectURL(old);
      return null;
    });
    setHeard(null);
    setStatusMsg('');
  }, []);

  const playMine = useCallback(() => {
    if (!mineRef.current) return;
    audio.current ??= new Audio();
    audio.current.src = mineRef.current;
    void audio.current.play();
  }, []);

  const startRecog = (target: string) => {
    const w = window as unknown as { SpeechRecognition?: new () => Recog; webkitSpeechRecognition?: new () => Recog };
    const R = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!R) return setHeard(t.noRecog);
    const r = new R();
    r.lang = 'en-US';
    r.interimResults = false;
    r.maxAlternatives = 1;
    r.onresult = (e) => {
      const said = e.results[0][0].transcript;
      setHeard({ said, words: matchWords(target, said) });
    };
    r.onerror = (e) => setHeard(e.error);
    recog.current = r;
    r.start();
  };

  /** Start recording; with `checkWords`, recognition listens for `target` at the same time. */
  const start = async (target: string, checkWords: boolean) => {
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setStatusMsg(t.noMic);
      return;
    }
    const chunks: Blob[] = [];
    const recorder = new MediaRecorder(stream);
    recorder.ondataavailable = (e) => chunks.push(e.data);
    recorder.onstop = () => {
      setMine((old) => {
        if (old) URL.revokeObjectURL(old);
        return URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }));
      });
      stream.getTracks().forEach((tr) => tr.stop());
    };
    recorder.start();
    rec.current = { recorder, stream };
    setRecording(true);
    setHeard(null);
    if (checkWords) startRecog(target);
  };

  const stop = () => {
    if (rec.current?.recorder.state === 'recording') rec.current.recorder.stop();
    setRecording(false);
    try {
      recog.current?.stop();
    } catch {
      /* already stopped */
    }
  };

  return { mine, recording, statusMsg, heard, start, stop, playMine, reset };
}
