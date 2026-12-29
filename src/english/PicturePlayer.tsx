import clsx from 'clsx';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Mascot } from '@/shared/brand/Mascot';
import type { MascotPose } from '@/shared/brand/MascotArt';
import { Icon } from '@/shared/Icon';
import { DiagramView } from './diagrams';
import { useT } from './i18n';
import { Rich } from './Rich';
import { narrationVoice, say, stopSpeech } from './speech';
import type { Diagram, Lesson } from './types';
import { btnIcon, btnSecondary, Steps } from './ui';

const AUTO_MS = 3400;

/**
 * The animated core picture: diagrams that build up step by step, with
 * Captain Hoot narrating each step (read aloud on request when the machine
 * has a voice for the page language). Starts at step 1 once it scrolls into view.
 */
export function PicturePlayer({ picture }: { picture: NonNullable<Lesson['picture']> }) {
  const { lang, t } = useT();
  const diagrams = ([] as Diagram[]).concat(picture.diagram).filter(Boolean);
  const steps = picture.steps.length ? picture.steps : [''];
  const last = steps.length - 1;
  const [step, setStep] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [reading, setReading] = useState(false);
  const [canRead, setCanRead] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  const go = useCallback((s: number) => setStep(Math.max(0, Math.min(last, s))), [last]);

  // Start once visible (immediately where IntersectionObserver is missing).
  useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setStep((s) => (s < 0 ? 0 : s));
      return;
    }
    const io = new IntersectionObserver(
      (es) => {
        if (es[0].isIntersecting) {
          setStep((s) => (s < 0 ? 0 : s));
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Auto-advance while playing; stop at the last step.
  useEffect(() => {
    if (!playing) return;
    if (step >= last) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => go(step + 1), AUTO_MS);
    return () => window.clearTimeout(id);
  }, [playing, step, last, go]);

  // Offer read-aloud only when there is a voice for the page language.
  useEffect(() => {
    const id = window.setTimeout(() => setCanRead(narrationVoice(lang) !== null), 600);
    return () => window.clearTimeout(id);
  }, [lang]);

  useEffect(() => {
    if (!reading || step < 0) return;
    say(steps[step], { lang: lang === 'en' ? 'en-US' : 'th-TH', rate: lang === 'en' ? 0.95 : 1, voice: narrationVoice(lang) });
  }, [reading, step, steps, lang]);

  useEffect(() => () => stopSpeech(), []);

  const atEnd = step === last;
  const pose: MascotPose = step <= 0 ? 'think' : atEnd ? 'cheer' : 'hello';

  const togglePlay = () => {
    if (playing) return setPlaying(false);
    if (atEnd) setStep(0);
    else go(step + 1);
    setPlaying(true);
  };

  return (
    <div ref={box} className="rounded-2xl border border-border bg-bg-card overflow-hidden">
      <div className="px-4 md:px-6 pt-5 pb-2 space-y-4">
        {diagrams.map((d, i) => (
          <DiagramView key={i} spec={d} step={step} />
        ))}
      </div>
      <div className="border-t border-border bg-bg/60 px-4 md:px-6 py-4 grid gap-3 md:grid-cols-[64px_1fr_auto] md:items-center">
        <div className="hidden md:block self-end -mb-4" aria-hidden="true">
          <Mascot pose={pose} size={64} />
        </div>
        <div className="relative rounded-xl border border-border-strong bg-bg-card px-4 py-2.5 min-h-12" aria-live="polite">
          <Rich text={steps[Math.max(step, 0)]} className="text-base leading-relaxed" />
        </div>
        <div className="flex items-center gap-1 justify-end">
          <Steps>
            {Math.max(step, 0) + 1} / {steps.length}
          </Steps>
          {canRead && (
            <button
              type="button"
              onClick={() => {
                setReading((r) => !r);
                if (reading) stopSpeech();
              }}
              aria-pressed={reading}
              aria-label={t.readAloud}
              title={t.readAloud}
              className={clsx(btnIcon, reading && 'text-accent')}
            >
              <Icon name="volume-on" />
            </button>
          )}
          <button type="button" onClick={() => (setPlaying(false), go(step - 1))} disabled={step <= 0} aria-label={t.prev} title={t.prev} className={btnIcon}>
            <Icon name="chevron-left" />
          </button>
          <button type="button" onClick={togglePlay} className={btnSecondary}>
            <Icon name={playing ? 'pause' : atEnd ? 'replay' : 'play'} />
            {playing ? t.pause : atEnd ? t.again : t.play}
          </button>
          <button type="button" onClick={() => (setPlaying(false), go(step + 1))} disabled={atEnd} aria-label={t.next} title={t.next} className={btnIcon}>
            <Icon name="chevron-right" />
          </button>
        </div>
      </div>
    </div>
  );
}
