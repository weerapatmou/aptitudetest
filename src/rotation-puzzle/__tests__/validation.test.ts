import { describe, it, expect } from 'vitest';
import { isPureRotationOf } from '../validation';
import type { Candidate, Figure } from '../types';
import { buildDistractor } from '../generate/distractors';
import { placeInternals, placeOptsFor } from '../generate/internals';
import { pickRotationOuter } from '../generate/outerPool';
import { makeRng } from '../generate/rng';

function sampleFigure(seed: number): Figure {
  const rng = makeRng(seed);
  for (;;) {
    const outer = pickRotationOuter(4, rng);
    if (!outer) continue;
    const internals = placeInternals(outer, placeOptsFor('expert'), rng);
    if (internals) return { outer, internals };
  }
}

function pureRotationCandidate(fig: Figure, theta: number): Candidate {
  return {
    figure: { outer: fig.outer, internals: fig.internals.map((e) => ({ ...e, center: { ...e.center } })) },
    transform: { rotate: theta, flipX: false },
    kind: 'correct',
    explanation: '',
  };
}

describe('isPureRotationOf — pass cases', () => {
  it('passes when figure is identical and flipX=false, for any rotation', () => {
    const fig = sampleFigure(11);
    for (const theta of [0, 1, 73, 90, 179, 180, 270, 359, -23, -180, -259, 720, 1080.5]) {
      expect(isPureRotationOf(fig, pureRotationCandidate(fig, theta))).toBe(true);
    }
  });
});

describe('isPureRotationOf — fail cases (every distractor kind)', () => {
  const kinds = ['mirror', 'mirror-swap', 'swap', 'shift', 'inner-rotated', 'kind-changed'] as const;
  for (const kind of kinds) {
    it(`rejects ${kind}`, () => {
      for (let seed = 20; seed < 40; seed++) {
        const fig = sampleFigure(seed);
        const c = buildDistractor(kind, { figure: fig, theta: 50, rng: makeRng(seed), innerTurn: [90, 150] });
        if (!c) continue;
        expect(isPureRotationOf(fig, c)).toBe(false);
        return;
      }
      throw new Error(`${kind} never built across 20 seeds`);
    });
  }
});
