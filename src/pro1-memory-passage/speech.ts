// Proctor "talk" for the interlude, read aloud with the Web Speech API
// (speechSynthesis), following the pattern of src/dot-walking-test/speech.ts:
// no dependency, a watchdog because Chrome sometimes never fires `onend`,
// and a timed silent fallback when speech is unavailable or muted, so the
// captions always advance.

export type ProctorLine = { en: string; th: string };

const NUM_WORDS: Record<number, string> = {
  5: 'five',
  10: 'ten',
  15: 'fifteen',
  20: 'twenty',
};
const word = (n: number) => NUM_WORDS[n] ?? String(n);

/** About 60 s of procedural talk at a normal rate. */
export function proctorScript(opts: { approxItems: number; approxMin: number; questions: number }): ProctorLine[] {
  return [
    { en: 'Time is up. Please stop reading now and turn the passage face down.', th: 'หมดเวลา หยุดอ่าน และคว่ำบทความลง' },
    { en: 'Do not write anything about the passage, and do not talk to other candidates.', th: 'ห้ามจดอะไรเกี่ยวกับบทความ และห้ามคุยกับผู้สอบคนอื่น' },
    {
      en: `In a moment you will receive a sheet with ${word(opts.approxItems)} approximation questions.`,
      th: `อีกสักครู่จะได้รับแบบประมาณค่า ${opts.approxItems} ข้อ`,
    },
    { en: 'For each question, choose the answer that is closest to the exact result.', th: 'แต่ละข้อ เลือกคำตอบที่ใกล้ผลลัพธ์จริงที่สุด' },
    { en: 'You do not need to calculate exactly. Round the numbers and work in your head.', th: 'ไม่ต้องคำนวณละเอียด ปัดตัวเลขแล้วคิดในใจ' },
    {
      en: `You will have ${word(opts.approxMin)} minutes for this sheet. When the time is up, put your pencil down.`,
      th: `มีเวลา ${opts.approxMin} นาที หมดเวลาแล้ววางดินสอ`,
    },
    {
      en: `After the sheet, you will answer ${word(opts.questions)} questions about the passage you have just read.`,
      th: `จากนั้นจะตอบคำถาม ${opts.questions} ข้อเกี่ยวกับบทความที่เพิ่งอ่าน`,
    },
    { en: 'Answer from memory only. Each question has four options, and only one is correct.', th: 'ตอบจากความจำเท่านั้น แต่ละข้อมี 4 ตัวเลือก ถูกข้อเดียว' },
    { en: 'If you are not sure, choose the option you think is most likely.', th: 'ถ้าไม่แน่ใจ ให้เลือกข้อที่คิดว่าน่าจะถูกที่สุด' },
    { en: 'Please keep your eyes on your own screen, and raise your hand if you have a problem.', th: 'มองเฉพาะจอของตัวเอง ถ้ามีปัญหาให้ยกมือ' },
    { en: 'Mobile phones must stay switched off until the end of the session.', th: 'ปิดโทรศัพท์มือถือไว้จนจบการสอบ' },
    { en: 'Wait for the signal. The approximation sheet will begin shortly.', th: 'รอสัญญาณ แบบประมาณค่าจะเริ่มในไม่ช้า' },
  ];
}

/** Spoken-duration estimate (ms) for one line at rate 1. */
export function lineMs(text: string): number {
  return Math.max(1500, text.length * 62);
}

export type ProctorSpeech = {
  supported: boolean;
  /** Speak lines in order; `onLine(i)` when line i starts; `onEnd` once after the last. */
  speak: (lines: string[], onLine: (i: number) => void, onEnd: () => void) => void;
  cancel: () => void;
};

function getSynth(): SpeechSynthesis | null {
  if (typeof window === 'undefined') return null;
  return window.speechSynthesis ?? null;
}

export function createProctorSpeech(isMuted: () => boolean, rate = 0.95): ProctorSpeech {
  const synth = getSynth();
  const supported = !!synth && typeof SpeechSynthesisUtterance !== 'undefined';
  let timers: ReturnType<typeof setTimeout>[] = [];
  let generation = 0;

  const clearTimers = () => {
    timers.forEach((t) => clearTimeout(t));
    timers = [];
  };

  const pickVoice = (): SpeechSynthesisVoice | undefined => {
    const voices = synth?.getVoices() ?? [];
    return voices.find((v) => v.lang?.toLowerCase().startsWith('en-')) ?? voices.find((v) => v.lang?.toLowerCase().startsWith('en'));
  };

  return {
    supported,
    speak: (lines, onLine, onEnd) => {
      clearTimers();
      const gen = ++generation;
      let done = false;
      const finish = () => {
        if (done || gen !== generation) return;
        done = true;
        clearTimers();
        onEnd();
      };
      const line = (i: number) => {
        if (gen === generation && !done) onLine(i);
      };
      // Silent captions from line `from`: advance on estimated durations.
      const timed = (from: number) => {
        let t = 0;
        lines.forEach((l, i) => {
          if (i < from) return;
          timers.push(setTimeout(() => line(i), t));
          t += lineMs(l) / rate;
        });
        timers.push(setTimeout(finish, t));
      };
      if (!synth || !supported || isMuted() || lines.length === 0) {
        timed(0);
        return;
      }
      try {
        synth.cancel();
      } catch {
        /* ignore */
      }
      const total = lines.reduce((s, l) => s + lineMs(l), 0) / rate;
      // Watchdog: never hang if `onend` is lost.
      timers.push(setTimeout(finish, total * 1.6 + 2000));
      let failed = false;
      const t0 = Date.now();
      // No voice / blocked audio: drop speech and keep the captions going.
      const fail = (i: number) => {
        if (failed || done || gen !== generation) return;
        failed = true;
        clearTimers();
        try {
          synth.cancel();
        } catch {
          /* ignore */
        }
        timed(i);
      };
      try {
        const v = pickVoice();
        lines.forEach((l, i) => {
          const u = new SpeechSynthesisUtterance(l);
          u.lang = 'en-US';
          if (v) u.voice = v;
          u.rate = rate;
          u.onstart = () => line(i);
          u.onerror = (e) => {
            if ((e as SpeechSynthesisErrorEvent).error === 'interrupted' || (e as SpeechSynthesisErrorEvent).error === 'canceled') return;
            fail(i);
          };
          // An instant "end" means nothing was spoken (no voice): keep captions going.
          if (i === lines.length - 1)
            u.onend = () => {
              if (failed) return;
              if (Date.now() - t0 < total * 0.25) fail(0);
              else finish();
            };
          synth.speak(u);
        });
        line(0);
        synth.resume();
      } catch {
        fail(0);
      }
    },
    cancel: () => {
      generation++;
      clearTimers();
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
