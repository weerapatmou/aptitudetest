import clsx from 'clsx';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PageTitle } from '@/shared/layout';
import { Icon } from '@/shared/Icon';
import { Chibi } from './chibi';
import { ORDER, STAGING, stageOf, type LessonMap } from './content';
import { useT } from './i18n';
import type { EnNav } from './index';
import { plain, Rich } from './Rich';
import { enPath } from './route';
import { say, voiceFor } from './speech';
import { loadShadow, toggleShadow } from './store';
import { btnGhost, btnPrimary, btnSecondary, Steps } from './ui';
import { StageChips } from './WatchPage';

type Item = { id: string; en: string; who?: string; design?: string };
const keyOf = (it: Item) => `${it.id}|${plain(it.en)}`;

type Rec = { recorder: MediaRecorder; stream: MediaStream };
type Recog = { stop: () => void; start: () => void; lang: string; interimResults: boolean; maxAlternatives: number; onresult: ((e: { results: { 0: { transcript: string } }[] }) => void) | null; onerror: ((e: { error: string }) => void) | null };

/** Listen, speak along, record yourself and compare. */
export function ShadowPage({ stage, lessons, nav }: { stage: number; lessons: LessonMap; nav: EnNav }) {
  const { t } = useT();
  const items = useMemo(() => {
    const out: Item[] = [];
    ORDER.filter((id) => stageOf(id) === stage && lessons[id] && lessons[id].kind !== 'check').forEach((id) => {
      const L = lessons[id];
      (L.scene?.lines ?? []).forEach((ln) => out.push({ id, en: ln.en, who: ln.who, design: STAGING[id]?.cast[ln.who] }));
      (L.notice?.examples ?? []).forEach((e) => out.push({ id, en: e.en }));
    });
    return out;
  }, [lessons, stage]);

  const [doneMap, setDoneMap] = useState(loadShadow);
  const [k, setK] = useState(() => Math.max(0, items.findIndex((it) => !doneMap[keyOf(it)])));
  const [mine, setMine] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [useRecog, setUseRecog] = useState(false);
  const [heard, setHeard] = useState<{ said: string; words: { w: string; hit: boolean }[] } | string | null>(null);
  const rec = useRef<Rec | null>(null);
  const recog = useRef<Recog | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);

  const it = items[k];
  const doneCount = Object.keys(doneMap).filter((x) => items.some((y) => keyOf(y) === x)).length;

  const show = (i: number) => {
    setK(((i % items.length) + items.length) % items.length);
    setMine(null);
    setHeard(null);
    setStatusMsg('');
  };

  useEffect(
    () => () => {
      rec.current?.stream.getTracks().forEach((tr) => tr.stop());
      if (mine) URL.revokeObjectURL(mine);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  if (!it) return <p className="text-text-dim">–</p>;

  const speak = (rate: number, then?: () => void) => {
    if (!say(it.en, { rate, voice: it.design ? voiceFor(it.design) : undefined, onEnd: then })) then?.();
  };
  const playMine = () => {
    if (!mine) return;
    audio.current ??= new Audio();
    audio.current.src = mine;
    void audio.current.play();
  };

  const startRecog = () => {
    const w = window as unknown as { SpeechRecognition?: new () => Recog; webkitSpeechRecognition?: new () => Recog };
    const R = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!R) return setHeard(t.noRecog);
    const r = new R();
    r.lang = 'en-US';
    r.interimResults = false;
    r.maxAlternatives = 1;
    r.onresult = (e) => {
      const said = e.results[0][0].transcript;
      const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9' ]/g, ' ').split(/\s+/).filter(Boolean);
      const got = norm(said);
      setHeard({ said, words: norm(plain(it.en)).map((w) => ({ w, hit: got.includes(w) })) });
    };
    r.onerror = (e) => setHeard(e.error);
    recog.current = r;
    r.start();
  };

  const startRec = async () => {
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
    if (useRecog) startRecog();
  };
  const stopRec = () => {
    if (rec.current?.recorder.state === 'recording') rec.current.recorder.stop();
    setRecording(false);
    try {
      recog.current?.stop();
    } catch {
      /* already stopped */
    }
  };

  return (
    <div className="max-w-4xl">
      <PageTitle title={t.shadowTitle} lead={t.shadowLead} />
      <div className="mt-6">
        <StageChips current={stage} onPick={(n) => nav.go(enPath.shadow(n))} />
      </div>
      <p className="mb-4 text-sm text-text-dim leading-relaxed">{t.tips}</p>
      <div className="rounded-2xl border border-border bg-bg-card p-5 space-y-4">
        <div className="flex items-center gap-3">
          {it.design && (
            <div className="w-14 shrink-0">
              <Chibi design={it.design} />
            </div>
          )}
          <div className="min-w-0 text-sm text-text-dim">
            {it.who && <div>{it.who}</div>}
            <button type="button" onClick={() => nav.go(enPath.lesson(it.id))} className="hover:text-accent">
              {it.id} · {lessons[it.id]?.title}
            </button>
          </div>
        </div>
        <Rich as="div" text={it.en} en className="!text-2xl" />
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => speak(0.92)} className={btnSecondary}>
            <Icon name="volume-on" />
            {t.listen}
          </button>
          <button type="button" onClick={() => speak(0.7)} className={btnGhost}>
            {t.slow} 0.7×
          </button>
          <button type="button" onClick={() => (recording ? stopRec() : void startRec())} className={clsx(btnPrimary, '!h-10 !px-4 text-sm', recording && 'gg-recording')}>
            <span className="gg-recdot" aria-hidden="true" />
            {recording ? t.stop : t.rec}
          </button>
          <button type="button" onClick={playMine} disabled={!mine} className={btnGhost}>
            <Icon name="play" />
            {t.mine}
          </button>
          <button type="button" onClick={() => speak(0.92, () => window.setTimeout(playMine, 300))} disabled={!mine} className={btnGhost}>
            {t.compare}
          </button>
        </div>
        {statusMsg && <p className="text-sm text-wrong">{statusMsg}</p>}
        <label className="flex items-start gap-2 text-sm text-text-dim">
          <input type="checkbox" checked={useRecog} onChange={(e) => setUseRecog(e.target.checked)} className="mt-1 accent-[var(--color-accent)]" />
          {t.recog}
        </label>
        {heard &&
          (typeof heard === 'string' ? (
            <p className="text-sm text-text-dim">{heard}</p>
          ) : (
            <div className="text-sm">
              <small className="text-text-dim">
                {t.heard} “{heard.said}”
              </small>
              <div className="mt-1 flex flex-wrap gap-x-1.5">
                {heard.words.map((x, i) => (
                  <span key={i} className={x.hit ? 'text-correct' : 'text-wrong line-through'}>
                    {x.w}
                  </span>
                ))}
              </div>
            </div>
          ))}
        <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
          <button type="button" onClick={() => show(k - 1)} className={btnGhost}>
            <Icon name="chevron-left" />
            {t.prev}
          </button>
          <button
            type="button"
            aria-pressed={!!doneMap[keyOf(it)]}
            onClick={() => {
              const m = toggleShadow(keyOf(it));
              setDoneMap({ ...m });
              if (m[keyOf(it)]) window.setTimeout(() => show(k + 1), 300);
            }}
            className={clsx(btnSecondary, doneMap[keyOf(it)] && '!border-correct !text-correct')}
          >
            {doneMap[keyOf(it)] && <span aria-hidden="true">✓</span>}
            {t.gotit}
          </button>
          <button type="button" onClick={() => show(k + 1)} className={btnGhost}>
            {t.next}
            <Icon name="chevron-right" />
          </button>
          <span className="flex-1" />
          <Steps>
            {k + 1} / {items.length} · {t.done} {doneCount}
          </Steps>
        </div>
      </div>
    </div>
  );
}
