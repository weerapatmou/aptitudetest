// Storage keys for home-page progress. Pure (no React, no DOM) so both the
// modules and the home dashboard can import it.

import type { TestId } from '@/demo/home/catalog';

/**
 * localStorage key holding each test's cumulative `{ correct, total }`.
 * Typed as `Record<TestId, string>`, so adding a test to the catalog without
 * a key here is a type error (and `progress.test.ts` checks it at runtime).
 *
 * The first block keeps the key strings older builds already wrote, so users
 * keep their history. Dot Walking moved to a new key: the old `dotWalk:score`
 * counted every tap (hundreds per session); it now counts one item per page,
 * and `dotWalk:score` stays the module's own tap-accuracy readout.
 */
export const SCORE_KEYS: Record<TestId, string> = {
  rotation: 'rotation:score',
  matching: 'matching:score',
  'polygon-assembly': 'assembly:score',
  'jigsaw-puzzle': 'jigsaw:score',
  'hidden-figures': 'hiddenFigures:score',
  'read-back': 'readBack:score',
  'dot-walking': 'dotWalk:pages',
  'number-series': 'numberSeries:score',
  'two-d-puzzle': 'twoDPuzzle:score',
  'approximate-calculation': 'approxCalc:score',
  'block-touching': 'blockTouching:score',
  'cube-counting': 'cubeCounting:score',
  'rotated-block': 'rotatedBlock:score',
  'flip-box': 'flipBox:score',
  'finding-rotated-shapes': 'findingRotated:score',
  'perceptual-speed': 'perceptualSpeed:score',
  'flight-memory': 'flightMemory:score',
  'net-folding': 'netFolding:score',
  'abstract-matrices': 'abstractMatrices:score',
  'instrument-reading': 'instrumentReading:score',
  'siap-multitask': 'siapMultitask:score',
  'target-tracking': 'targetTracking:score',
  'pro1-sim': 'pro1Sim:score',
  'pro1-series-picture': 'pro1SeriesPicture:score',
  'pro1-box-folding': 'pro1BoxFolding:score',
  'pro1-shape-scanning': 'pro1ShapeScanning:score',
  'pro1-memory-passage': 'pro1MemoryPassage:score',
  'pro1-approximation': 'pro1Approximation:score',
  'pro1-deviation': 'pro1Deviation:score',
  'pro1-cube-3d': 'pro1Cube3d:score',
  'pro1-number-series': 'pro1NumberSeries:score',
  'pro1-shape-field': 'pro1ShapeField:score',
  'mock-solid-nets': 'mockSolidNets:score',
  'mock-cube-assembly': 'mockCubeAssembly:score',
  'mock-jigsaw': 'mockJigsaw:score',
  'mock-similarity': 'mockSimilarity:score',
  'cube-paint-assembly': 'cubePaintAssembly:score',
  'scan-matching': 'scanMatching:score',
  'captain-drill': 'captainDrill:score',
  'med1-symbol-addition': 'med1SymbolAddition:score',
  'med1-symbol-finding': 'med1SymbolFinding:score',
  'med1-d2': 'med1D2:score',
  udlr: 'udlr:score',
  'math-problem': 'mathProblem:score',
  'aircraft-rotation': 'aircraftRotation:score',
  'grid-memory': 'gridMemory:score',
  'deviation-scanning': 'deviationScanning:score',
  'joystick-pro3': 'joystickPro3:score',
  'multitask-pro3': 'multitaskPro3:score',
  'passage-recall': 'passageRecall:score',
  'series-picture-mix': 'seriesPictureMix:score',
  'cube-assembly-2part': 'cubeAssembly2Part:score',
  'folding-box-net': 'foldingBoxNet:score',
};

/** Items answered today: `{ date: 'YYYY-MM-DD', count }`. Independent of score resets. */
export const DAILY_KEY = 'progress:daily';

/** Window event fired after every `reportResult` / score reset. */
export const PROGRESS_EVENT = 'tg:progress';

export type Score = { correct: number; total: number };
export type DailyLog = { date: string; count: number };

/** Local calendar date as YYYY-MM-DD. */
export function dayKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Add `n` answered items to today's log, starting a fresh log on a new day. */
export function bumpDaily(log: DailyLog | null, today: string, n: number): DailyLog {
  const base = log && log.date === today ? Math.max(0, log.count || 0) : 0;
  return { date: today, count: base + Math.max(0, n) };
}

/** Items answered today according to the log (0 if the log is from another day). */
export function dailyCount(log: DailyLog | null, today: string): number {
  return log && log.date === today ? Math.max(0, log.count || 0) : 0;
}

/** Add one result to a running score; `correct` is clamped to `[0, total]`. */
export function addScore(prev: Score, correct: number, total: number): Score {
  const t = Math.max(0, Math.round(total));
  const c = Math.min(t, Math.max(0, Math.round(correct)));
  return { correct: prev.correct + c, total: prev.total + t };
}

/** Normalise whatever is stored under a score key. */
export function normalizeScore(raw: unknown): Score {
  const s = (raw && typeof raw === 'object' ? raw : {}) as Partial<Score>;
  const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, v) : 0);
  return { correct: n(s.correct), total: n(s.total) };
}
