import type { Difficulty } from './types';

/**
 * Per-level spec. Difficulty grows along the skill being tested — holding many
 * specific facts from one reading across an interference task — through the
 * amount of material, how alike the options are and how long the gap lasts.
 *
 * | Level  | Story                          | Facts | Qs | Reading | Gap  | Options                                   |
 * |--------|--------------------------------|-------|----|---------|------|-------------------------------------------|
 * | Easy   | 5 sentences, one event         | ~16   | 8  | 75 s    | 60 s | far values, ≤1 intrusion                  |
 * | Normal | ~10 sentences, event + holding | ~26   | 10 | 110 s   | 120 s| medium distance, 1 intrusion, conjunctions|
 * |        | or diversion, crew, weather    |       |    |         |      |                                           |
 * | Hard   | ~11 sentences, origin + dest wx| ~31   | 12 | 140 s   | 120 s| close values (FL350/370, 14:25/14:52),    |
 * |        | step climb, purser, traffic    |       |    |         |      | up to 2 intrusions, mixed-up pairs        |
 *
 * All times are practice estimates, not official SIAP figures.
 */
export type Closeness = 'far' | 'mid' | 'close';

export type LevelSpec = {
  questions: number;
  /** Seconds to read the story (the user may continue early). */
  readSec: number;
  /** Seconds of the arithmetic interference block. */
  gapSec: number;
  /** Seconds for the question sheet in exam mode. */
  answerSec: number;
  closeness: Closeness;
  /** Chance a question that can take an intrusion gets one / two. */
  intrusionP: number;
  twoIntrusionP: number;
  /** Chance of a conjunction (hour of one time + minutes of another) when possible. */
  factorialIntrusionP: number;
  /** Story blocks switched on. */
  crew: boolean;
  purser: boolean;
  reg: boolean;
  infants: boolean;
  boarding: boolean;
  alternate: boolean;
  destWeather: boolean;
  origWeather: boolean;
  stepClimb: boolean;
  eventExtras: boolean;
  episode: Array<'none' | 'holding' | 'diversion'>;
  traffic: boolean;
  /** Max questions from one fact group. */
  groupCap: number;
};

export const LEVELS: Record<Difficulty, LevelSpec> = {
  easy: {
    questions: 8,
    readSec: 75,
    gapSec: 60,
    answerSec: 4 * 60,
    closeness: 'far',
    intrusionP: 0.4,
    twoIntrusionP: 0,
    factorialIntrusionP: 0,
    crew: false,
    purser: false,
    reg: true,
    infants: true,
    boarding: false,
    alternate: false,
    destWeather: false,
    origWeather: false,
    stepClimb: false,
    eventExtras: false,
    episode: ['none'],
    traffic: false,
    groupCap: 2,
  },
  normal: {
    questions: 10,
    readSec: 110,
    gapSec: 120,
    answerSec: 5 * 60,
    closeness: 'mid',
    intrusionP: 0.75,
    twoIntrusionP: 0.2,
    factorialIntrusionP: 0.3,
    crew: true,
    purser: false,
    reg: true,
    infants: true,
    boarding: true,
    alternate: true,
    destWeather: true,
    origWeather: false,
    stepClimb: false,
    eventExtras: true,
    episode: ['holding', 'diversion'],
    traffic: false,
    groupCap: 2,
  },
  hard: {
    questions: 12,
    readSec: 140,
    gapSec: 120,
    answerSec: 6 * 60,
    closeness: 'close',
    intrusionP: 0.9,
    twoIntrusionP: 0.45,
    factorialIntrusionP: 0.5,
    crew: true,
    purser: true,
    reg: true,
    infants: true,
    boarding: true,
    alternate: true,
    destWeather: true,
    origWeather: true,
    stepClimb: true,
    eventExtras: true,
    episode: ['holding', 'diversion'],
    traffic: true,
    groupCap: 3,
  },
};

export const DIFFICULTY_HINT: Record<Difficulty, string> = {
  easy: 'เรื่องสั้น 5 ประโยค · 8 ข้อ · ตัวเลือกห่างกันชัด · งานคั่น 1 นาที',
  normal: 'มีลูกเรือ สภาพอากาศ และ holding/divert · 10 ข้อ · มีตัวลวงจากในเรื่อง · งานคั่น 2 นาที',
  hard: 'เรื่องยาว ข้อมูลต้นทาง-ปลายทาง · 12 ข้อ · ค่าใกล้กันมาก (FL350/FL370, 14:25/14:52) · งานคั่น 2 นาที',
};
