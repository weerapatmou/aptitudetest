// Practice settings for Target Tracking. SIAP describes a 300 s joystick task
// (Lager et al., 2024); the speeds, sizes, points and question pacing below are
// our practice estimates, not SIAP figures.

import type { VerbalKind, VerbalLoad } from '@/shared/verbal';

export type Level = 'easy' | 'normal' | 'hard';

export type LevelSpec = {
  label: string;
  /** World units per second. */
  targetSpeed: number;
  obstacleSpeed: number;
  playerMaxSpeed: number;
  /** 1/s: how fast the craft reaches the commanded velocity (higher = snappier). */
  response: number;
  targetR: number;
  obstacleR: number;
};

export const LEVEL_SPEC: Record<Level, LevelSpec> = {
  easy: { label: 'ง่าย · Easy', targetSpeed: 80, obstacleSpeed: 95, playerMaxSpeed: 330, response: 6, targetR: 30, obstacleR: 30 },
  normal: { label: 'ปกติ · Normal', targetSpeed: 120, obstacleSpeed: 135, playerMaxSpeed: 340, response: 4.5, targetR: 26, obstacleR: 32 },
  hard: { label: 'ยาก · Hard', targetSpeed: 165, obstacleSpeed: 180, playerMaxSpeed: 350, response: 3.2, targetR: 22, obstacleR: 34 },
};

export const PLAYER_R = 13;
export const OBSTACLE_COUNT = 3;
export const STUN_MS = 1000;
export const HIT_POINTS = 10;
export const COLLISION_PENALTY = 5;
/** In the green-only rule, touching a red target costs this much. */
export const RED_PENALTY = 3;
/** Distance (edge to edge) that counts as "on target" for the tracking-quality measure. */
export const NEAR_DIST = 60;
/** Target colour flips at intervals in this range (s). */
export const COLOR_SWITCH: readonly [number, number] = [3.5, 7];

export const DURATIONS = [
  { sec: 60, label: '1 นาที', note: 'ฝึก' },
  { sec: 120, label: '2 นาที', note: 'ฝึก' },
  { sec: 180, label: '3 นาที', note: 'ฝึก' },
  { sec: 300, label: '5 นาที', note: 'ตาม SIAP' },
] as const;

/**
 * Working-memory load ramps over the run in thirds: light questions first
 * (2×1 multiplication, 4 digits, short words), then teen × teen, 5 digits and
 * time sums, then 6 digits and long words such as STOCKHOLM.
 */
export type QuestionPhase = {
  load: VerbalLoad;
  kinds: readonly VerbalKind[];
  /** Onset-to-onset gap between questions (s). */
  gap: readonly [number, number];
  /** Seconds to answer after the question is spoken. */
  answerSec: number;
};

export const QUESTION_PHASES: readonly QuestionPhase[] = [
  { load: 1, kinds: ['spellBack', 'twoByOne', 'digitsBack', 'capital', 'dayArith'], gap: [16, 22], answerSec: 7 },
  { load: 2, kinds: ['spellBack', 'teenTimes', 'digitsBack', 'dayArith', 'timeArith', 'twoByOne'], gap: [13, 18], answerSec: 9 },
  { load: 3, kinds: ['spellBack', 'teenTimes', 'digitsBack', 'timeArith', 'dayArith'], gap: [11, 15], answerSec: 11 },
];

/** After the answer is shown, how long the ✓/✗ self-grade stays open (s). */
export const GRADE_SEC = 5;
