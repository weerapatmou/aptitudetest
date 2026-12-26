import { makeRng } from '../../rotation-puzzle/generate/rng';
import type { Rng } from '../../rotation-puzzle/generate/rng';
import type {
  Difficulty,
  HiddenFiguresSession,
  HiddenQuestion,
  Label,
  ShapeDef,
  SimpleShape,
} from '../types';
import { SHAPE_POOL } from './shapes';
import { buildComplexFigure } from './buildComplexFigure';
import { LEVELS, type LevelSpec } from './difficulty';

export const LABELS: readonly Label[] = ['A', 'B', 'C', 'D', 'E'];

const MAX_FIGURE_ATTEMPTS = 120;
const MAX_SESSION_ATTEMPTS = 12;

/** Derived RNG for a retry — a seed always replays the same item. */
function derive(seed: number, ...salt: number[]): Rng {
  let s = seed >>> 0;
  salt.forEach((x, i) => {
    s = (s ^ Math.imul(x + 1, i === 0 ? 0x85ebca6b : i === 1 ? 0x9e3779b1 : 0xc2b2ae35)) >>> 0;
  });
  return makeRng(s);
}

function legendOk(shapes: ShapeDef[], spec: LevelSpec): boolean {
  const counts = new Map<number, number>();
  for (const s of shapes) counts.set(s.points.length, (counts.get(s.points.length) ?? 0) + 1);
  const maxShared = Math.max(...counts.values());
  const singletons = [...counts.values()].filter((c) => c === 1).length;
  if (spec.minSharedSides > 0 && maxShared < spec.minSharedSides) return false;
  if (singletons > spec.maxSingletonSides) return false;
  if (shapes.filter((s) => !s.convex).length < spec.minConcave) return false;
  // At most two all-axis-aligned shapes (square, L, T, U…): they share so many
  // lines that a figure rarely hides one without also nearly hiding another.
  if (shapes.filter(rectilinear).length > 2) return false;
  return true;
}

function rectilinear(s: ShapeDef): boolean {
  return s.points.every((p, i) => {
    const q = s.points[(i + 1) % s.points.length]!;
    return Math.abs(p[0] - q[0]) < 1e-9 || Math.abs(p[1] - q[1]) < 1e-9;
  });
}

/**
 * Five legend shapes for the level: one per look-alike family, all inside the
 * level's vertex range (so each can be the answer), with side counts shared so
 * counting lines can't single out the answer.
 */
export function pickLegend(rng: Rng, difficulty: Difficulty): ShapeDef[] {
  const spec = LEVELS[difficulty];
  const pool = SHAPE_POOL.filter(
    (s) => s.points.length >= spec.vertices[0] && s.points.length <= spec.vertices[1],
  );
  for (let t = 0; t < 400; t++) {
    const picked: ShapeDef[] = [];
    const families = new Set<string>();
    for (const s of rng.shuffle(pool)) {
      if (families.has(s.family)) continue;
      picked.push(s);
      families.add(s.family);
      if (picked.length === 5) break;
    }
    if (picked.length === 5 && legendOk(picked, spec)) return picked;
  }
  throw new Error(`hidden-figures: no valid legend for ${difficulty}`);
}

/** Answer letters: uniform over A–E, never the same letter three times running. */
function pickAnswers(rng: Rng, count: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < count; i++) {
    let k = rng.int(0, 5);
    while (i >= 2 && out[i - 1] === k && out[i - 2] === k) k = rng.int(0, 5);
    out.push(k);
  }
  return out;
}

export function generateSession(
  seed: number,
  questionCount: number,
  difficulty: Difficulty = 'normal',
): HiddenFiguresSession {
  const spec = LEVELS[difficulty];
  for (let sa = 0; sa < MAX_SESSION_ATTEMPTS; sa++) {
    const rng = sa === 0 ? makeRng(seed) : derive(seed, 0xffff, sa);
    const legend = pickLegend(rng, difficulty);
    const answers = pickAnswers(rng, questionCount);
    const questions: HiddenQuestion[] = [];
    for (let q = 0; q < questionCount; q++) {
      const correctIndex = answers[q]!;
      let figure = null;
      for (let a = 0; a < MAX_FIGURE_ATTEMPTS && !figure; a++) {
        figure = buildComplexFigure(legend, correctIndex, spec, derive(seed, q, a, sa));
      }
      if (!figure) break; // this legend can't hide that shape cleanly: new legend
      questions.push({
        number: q + 1,
        complexFigure: figure,
        correctLabel: LABELS[correctIndex]!,
        correctIndex,
      });
    }
    if (questions.length === questionCount) {
      const simpleShapes: SimpleShape[] = legend.map((def, i) => ({ label: LABELS[i]!, def }));
      return { simpleShapes, questions, seed, difficulty };
    }
  }
  throw new Error(`hidden-figures: could not build a session for seed ${seed}`);
}

/** Anti-repeat signature: the legend only (the answers are not part of it). */
export function legendSignature(seed: number, difficulty: Difficulty): string {
  const legend = pickLegend(makeRng(seed), difficulty);
  return `${difficulty}:${legend.map((s) => s.kind).sort().join(',')}`;
}

export function signatureOf(session: HiddenFiguresSession): string {
  return `${session.difficulty}:${session.simpleShapes.map((s) => s.def.kind).sort().join(',')}`;
}
