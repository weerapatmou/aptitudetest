// Seed-sweep sizing for invariant tests.
//
// The default run uses modest seed counts so the whole suite stays fast.
// Scale every sweep up for a deep check:
//   SEEDS_SCALE=10 npm test          (bash)
//   $env:SEEDS_SCALE=10; npm test    (PowerShell)
// INVARIANT_SEEDS is accepted as an alias. Seeds are deterministic, so a
// scaled run checks a superset of the default run's items.

function envScale(): number {
  const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
  const raw = env.SEEDS_SCALE ?? env.INVARIANT_SEEDS;
  const n = raw === undefined ? NaN : Number(raw);
  return Number.isFinite(n) && n > 0 ? n : 1;
}

/** The sweep multiplier in effect (1 unless SEEDS_SCALE / INVARIANT_SEEDS is set). */
export const SEEDS_SCALE = envScale();

/** `defaultN` scaled by SEEDS_SCALE (at least 1). */
export function seedCount(defaultN: number): number {
  return Math.max(1, Math.round(defaultN * SEEDS_SCALE));
}

/**
 * A sampling tolerance tuned at `refN` items, rescaled to `n` items (∝ 1/√n),
 * so a frequency check (e.g. "each answer slot ≈ 25%") keeps the same
 * confidence level whatever the sweep size: looser on a quick run, tighter
 * on a SEEDS_SCALE deep run.
 */
export function scaledTolerance(tolAtRef: number, refN: number, n: number): number {
  return tolAtRef * Math.sqrt(refN / n);
}

/**
 * Yield to the event loop every `every` iterations (call as
 * `await sweepYield(i)` inside an async `it`), so a long deep sweep never
 * starves vitest's worker RPC ("Timeout calling onTaskUpdate").
 */
export async function sweepYield(i: number, every = 25): Promise<void> {
  if (i > 0 && i % every === 0) await new Promise((r) => setTimeout(r, 0));
}
