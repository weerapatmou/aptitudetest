import type { Pro1Level } from '@/pro1';
import type { ApproxKind } from './types';

/**
 * Per-level spec for the Pro 1 approximation sheet. The skill is choosing a
 * sensible rounding fast. Options form a ladder around the exact value; the
 * ladder step decides how carefully you must round.
 *
 * | Level  | Kinds                                   | Ladder step | Min gap | Operands                          |
 * |--------|-----------------------------------------|-------------|---------|-----------------------------------|
 * | Easy   | ×, %, ÷                                  | 25–40%      | 20%     | one operand 1–3 off a round value |
 * | Normal | ×, %, ÷, 0.xx × N, a² − b²  (≈ Pro 1)   | 13–22%      | 11%     | one or two operands off           |
 * | Hard   | all of Normal + a × b ÷ c               | 8.5–12%     | 8%      | both operands off; compensate     |
 *
 * Every level keeps: no two options within 8% of each other, the exact value
 * nearest to exactly one option, and the level's rounding path landing
 * nearest to that same option with a clear margin.
 */
export type ApproxLevelSpec = {
  kinds: ApproxKind[];
  /** Ladder step between neighbouring options, as ratio − 1. */
  step: [number, number];
  /** Minimum |a − b| / max(a, b) between any two options. */
  minGap: number;
  /** How far operands sit from a round value (scales the jitter). */
  jitter: 1 | 2 | 3;
  /** Rounding-path estimate must be ≤ this × distance to the next-closest option. */
  margin: number;
  hint: string;
};

/** The review's absolute floor: no two options within 8% of each other. */
export const MIN_GAP_FLOOR = 0.08;

export const APPROX_LEVELS: Record<Pro1Level, ApproxLevelSpec> = {
  easy: {
    kinds: ['mul', 'pct', 'div'],
    step: [0.25, 0.4],
    minGap: 0.2,
    jitter: 1,
    margin: 0.4,
    hint: 'ตัวเลือกห่างกันมาก ปัดหลักเดียวก็เจอคำตอบ',
  },
  normal: {
    kinds: ['mul', 'pct', 'div', 'dec', 'sqdiff'],
    step: [0.13, 0.22],
    minGap: 0.11,
    jitter: 2,
    margin: 0.5,
    hint: 'ระดับใกล้ข้อสอบจริง: ตัวเลือกห่างกันราว 15% ต้องปัดให้พอดี',
  },
  hard: {
    kinds: ['mul', 'pct', 'div', 'dec', 'sqdiff', 'chain'],
    step: [0.085, 0.12],
    minGap: MIN_GAP_FLOOR,
    jitter: 3,
    margin: 0.5,
    hint: 'ตัวเลือกห่างกันแค่ราว 10% ต้องปัดแบบชดเชย (ปัดขึ้นตัวหนึ่ง ลงอีกตัว)',
  },
};
