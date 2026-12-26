import type { Design, Difficulty, InstrumentKind } from './types';

/**
 * Per-level spec. Difficulty grows along the skill being tested — reading
 * attitude and heading off the instruments — not by making pictures murkier:
 *
 * | Level  | Instruments          | Bank     | Pitch (AI)       | VSI ft/min      | Heading          | Distractors                         |
 * |--------|----------------------|----------|------------------|-----------------|------------------|-------------------------------------|
 * | Easy   | AI + HI              | 30–45°   | ±10–15°, never 0 | —               | 8-point compass  | each differs in 2 of 3 features     |
 * | Normal | AI + HI + ALT + VSI  | 20–30°   | ±5–10° or level  | ±500–1600 / 0   | ±10° off a point | half 2-feature, half 1-feature      |
 * | Hard   | AI + HI + ALT + VSI  | 10–20°   | ±2–5° or level   | ±200–800 / 0    | ±10° off a point | mostly 1-feature near-misses        |
 *
 * Pictures never show the aircraft straight tail-on or nose-on (heading within
 * 35° of N or S), where nose-up and nose-down look alike; so headings come
 * from NE/E/SE/SW/W/NW (± jitter) and heading distractors are 180° or ±90°
 * only when that lands on another allowed direction.
 */
export type LevelSpec = {
  instruments: InstrumentKind[];
  /** |bank| range in degrees; the sign (left/right) is random. Never 0. */
  bank: [number, number];
  /** |pitch| range in degrees for a climb or descent. */
  pitch: [number, number];
  /** Chance the aircraft is level (pitch 0, VSI 0). */
  levelP: number;
  /** When the correct nose is up/down, chance the pitch distractor is "level" (else reversed). */
  pitchToLevelP: number;
  /** VSI per degree of pitch (ft/min), range. */
  vsiPerDeg: [number, number];
  /** Heading jitter around the compass point (degrees, ±, multiple of 5). */
  headingJitter: number;
  /** Option-set designs, with weights. */
  designs: Array<[Design, number]>;
  /** Practice-estimate time per item in exam mode (seconds). Not an official figure. */
  examSecPerItem: number;
};

export const LEVELS: Record<Difficulty, LevelSpec> = {
  easy: {
    instruments: ['ai', 'hi'],
    bank: [30, 45],
    pitch: [10, 15],
    levelP: 0,
    pitchToLevelP: 0,
    vsiPerDeg: [100, 140],
    headingJitter: 0,
    designs: [['half', 1]],
    examSecPerItem: 20,
  },
  normal: {
    instruments: ['ai', 'hi', 'alt', 'vsi'],
    bank: [20, 30],
    pitch: [5, 10],
    // P(correct level) ≈ P(distractor level): 0.3 ≈ 0.7 × 0.43, so "pick the level one" is no shortcut.
    levelP: 0.3,
    pitchToLevelP: 0.43,
    vsiPerDeg: [100, 160],
    headingJitter: 10,
    designs: [
      ['half', 1],
      ['factorial', 1],
    ],
    examSecPerItem: 25,
  },
  hard: {
    instruments: ['ai', 'hi', 'alt', 'vsi'],
    bank: [10, 20],
    pitch: [2, 5],
    levelP: 0.3,
    pitchToLevelP: 0.43,
    vsiPerDeg: [110, 160],
    headingJitter: 10,
    designs: [
      ['factorial', 3],
      ['headings', 1],
    ],
    examSecPerItem: 30,
  },
};

/** Picture-pitch exaggeration: a picture's nose angle for a given instrument pitch. */
export function picturePitch(pitchDeg: number): number {
  if (pitchDeg === 0) return 0;
  return Math.sign(pitchDeg) * Math.min(24, 12 + Math.abs(pitchDeg) * 0.6);
}

export const DIFFICULTY_HINT: Record<Difficulty, string> = {
  easy: 'ขอบฟ้าเทียม + เข็มทิศ · เอียง 30–45° · เชิด/กด 10–15° · ตัวเลือกผิดต่างกัน 2 อย่าง',
  normal: 'เพิ่มเครื่องวัดความสูง + VSI · เอียง 20–30° · ไต่/ร่อน/ระดับ · ตัวเลือกผิดบางข้อต่างแค่อย่างเดียว',
  hard: 'มุมเล็ก เอียง 10–20° · หัวเกือบระดับ ต้องดู VSI ประกอบ · ตัวเลือกผิดส่วนใหญ่ต่างแค่อย่างเดียว',
};
