import clsx from 'clsx';
import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Icon } from '@/shared/Icon';
import { Chibi, type Reaction } from './chibi';
import { useT } from './i18n';
import { BACKDROPS } from './places';
import { plain, Rich } from './Rich';
import { PITCH, say, stopSpeech, voiceFor } from './speech';
import type { Lesson, Mood, Staging } from './types';
import { btnIcon, btnSecondary, Steps } from './ui';

export type SceneHandle = { play: () => void; pause: () => void; readonly playing: boolean };

const POOL = ['f1', 'm1', 'f2', 'm2', 'f3', 'm3', 'f4', 'm4', 'f5', 'm5'];

/** Backdrop markup is a fixed constant from places.ts, never lesson data. */
function Backdrop({ place }: { place: string }) {
  const svg = (inner: string) => (
    <svg viewBox="0 0 640 320" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className="block w-full h-full" dangerouslySetInnerHTML={{ __html: inner }} />
  );
  if (place === 'phone')
    return (
      <>
        <div className="absolute inset-y-0 left-0 w-1/2">{svg(BACKDROPS.living)}</div>
        <div className="absolute inset-y-0 left-1/2 w-1/2 border-l-2 border-border-strong">{svg(BACKDROPS.office)}</div>
      </>
    );
  return <div className="absolute inset-0">{svg(BACKDROPS[place as keyof typeof BACKDROPS] ?? BACKDROPS.living)}</div>;
}

/**
 * The scene: a backdrop, the speakers as chibi characters and a speech bubble,
 * played line by line with TTS (each character has its own voice and pitch).
 */
export const ScenePlayer = forwardRef<SceneHandle, { scene: NonNullable<Lesson['scene']>; staging?: Staging; onDone?: () => void }>(function ScenePlayer(
  { scene, staging, onDone },
  ref,
) {
  const { lang, t } = useT();
  const lines = scene.lines;
  const names = useMemo(() => [...new Set(lines.map((l) => l.who))], [lines]);
  const cast = useMemo(() => {
    const c: Record<string, string> = {};
    names.forEach((n, i) => (c[n] = staging?.cast[n] ?? POOL[i % POOL.length]));
    return c;
  }, [names, staging]);
  const place = staging?.place ?? 'living';
  const moodOf = (i: number): Mood => staging?.moods[i] ?? 'neutral';

  const [idx, setIdx] = useState(0);
  const [bubble, setBubble] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [finished, setFinished] = useState(false);
  const [talker, setTalker] = useState<string | null>(null);
  const [rate, setRate] = useState(0.92);
  const [moods, setMoods] = useState<Record<string, Mood>>({});
  const [reactions, setReactions] = useState<Record<string, Reaction>>({});

  const playingRef = useRef(false);
  const idxRef = useRef(0);
  const timer = useRef<number>();
  const alive = useRef(true);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const clear = () => window.clearTimeout(timer.current);

  const finish = useCallback(() => {
    playingRef.current = false;
    setPlaying(false);
    setFinished(true);
    setTalker(null);
    onDoneRef.current?.();
  }, []);

  const show = useCallback(
    (i: number, speak: boolean) => {
      if (!alive.current) return;
      const k = Math.max(0, Math.min(lines.length - 1, i));
      idxRef.current = k;
      setIdx(k);
      setBubble(true);
      setFinished(false);
      const ln = lines[k];
      const who = cast[ln.who] ? ln.who : names[0];
      setMoods((m) => {
        const next: Record<string, Mood> = { ...m, [who]: moodOf(k) };
        names.forEach((n) => n !== who && (next[n] === 'laugh' || next[n] === 'excited') && (next[n] = 'happy'));
        return next;
      });
      setReactions((r) => {
        const next = { ...r };
        names.forEach((n) => (next[n] = { kind: n === who ? 'nod' : 'lean', n: (r[n]?.n ?? 0) + 1 }));
        return next;
      });
      setTalker(null);
      if (!speak) return;
      clear();
      const after = () => {
        setTalker(null);
        if (playingRef.current)
          timer.current = window.setTimeout(() => {
            if (idxRef.current < lines.length - 1) show(idxRef.current + 1, true);
            else finish();
          }, 700);
      };
      const design = cast[who];
      const spoke = say(ln.en, { rate, pitch: PITCH[design] ?? 1, voice: voiceFor(design), onStart: () => setTalker(who), onEnd: after });
      if (!spoke) {
        setTalker(who);
        timer.current = window.setTimeout(after, 600 + plain(ln.en).length * 55);
      }
    },
    // moodOf reads staging, already in deps through cast/names
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lines, cast, names, rate, finish],
  );

  const play = useCallback(() => {
    playingRef.current = true;
    setPlaying(true);
    // like the original: replay the current line, or start over from the last one
    show(idxRef.current >= lines.length - 1 ? 0 : idxRef.current, true);
  }, [show, lines.length]);

  const pause = useCallback(() => {
    playingRef.current = false;
    setPlaying(false);
    clear();
    stopSpeech();
    setTalker(null);
  }, []);

  useImperativeHandle(ref, () => ({ play, pause, get playing() { return playingRef.current; } }), [play, pause]);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      clear();
      stopSpeech();
    };
  }, []);

  const ln = lines[idx];
  const side = Math.max(0, names.indexOf(ln.who));

  return (
    <div className="rounded-2xl border border-border bg-bg-card overflow-hidden">
      <div className={clsx('gg-stage relative overflow-hidden bg-white aspect-[2/1]', place === 'phone' && 'gg-split')}>
        <Backdrop place={place} />
        {names.slice(0, 3).map((n, i) => (
          <div key={n} className={clsx('gg-slot', `s${i}`, bubble && ln.who === n && 'on')}>
            <Chibi design={cast[n]} mood={moods[n] ?? 'neutral'} facing={i === 1 ? 'left' : 'right'} look={1} talking={talker === n} reaction={reactions[n]} />
            <div className={clsx('text-center text-xs mt-0.5', bubble && ln.who === n ? 'text-accent font-medium' : 'text-text-dim')}>{n}</div>
          </div>
        ))}
        {bubble && (
          <div key={idx} className={clsx('gg-bubble', `side${Math.min(side, 2)}`)}>
            <span className="block text-[11px] text-text-dim mb-0.5">{ln.who}</span>
            <Rich text={ln.en} en />
          </div>
        )}
      </div>
      <div className="px-4 pt-2 min-h-7 text-sm text-text-dim">{bubble && ln.th && <Rich text={ln.th} className={lang === 'en' ? 'text-xs' : undefined} />}</div>
      <div className="flex items-center gap-1 px-3 pt-1 pb-3">
        <button type="button" onClick={() => (playing ? pause() : play())} className={clsx(btnSecondary, 'whitespace-nowrap')}>
          <Icon name={playing ? 'pause' : finished ? 'replay' : 'play'} />
          {playing ? t.pause : finished ? t.again : (
            <>
              <span className="sm:hidden">{t.play}</span>
              <span className="hidden sm:inline">{t.playScene}</span>
            </>
          )}
        </button>
        <button type="button" onClick={() => (pause(), show(idx - 1, true))} disabled={idx === 0 || !bubble} aria-label={t.prev} title={t.prev} className={btnIcon}>
          <Icon name="chevron-left" />
        </button>
        <button type="button" onClick={() => (pause(), idx < lines.length - 1 && show(bubble ? idx + 1 : 0, true))} disabled={bubble && idx === lines.length - 1} aria-label={t.next} title={t.next} className={btnIcon}>
          <Icon name="chevron-right" />
        </button>
        <button type="button" onClick={() => (pause(), show(Math.max(idx, 0), true))} aria-label={t.repeat} title={t.repeat} className={btnIcon}>
          <Icon name="replay" />
        </button>
        <span className="flex-1" />
        <Steps>
          {idx + 1} / {lines.length}
        </Steps>
        <button type="button" onClick={() => setRate((r) => (r > 0.85 ? 0.75 : 0.92))} title={t.speed} aria-label={`${t.speed} ${rate > 0.85 ? '1.0×' : '0.8×'}`} className={clsx(btnIcon, 'w-auto px-2 text-xs tabular-nums')}>
          {rate > 0.85 ? '1.0×' : '0.8×'}
        </button>
      </div>
    </div>
  );
});
