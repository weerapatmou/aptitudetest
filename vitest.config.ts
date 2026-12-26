import { configDefaults, defineConfig } from 'vitest/config';
import { fileURLToPath, URL } from 'node:url';

// Tests that need a DOM (React rendering, window, localStorage, speech).
// Everything else is pure generator/geometry logic and runs in the much
// cheaper `node` environment — booting jsdom per file used to cost more than
// the tests. A new DOM test: name it *.test.tsx or *.dom.test.ts, list it
// here, or start the file with `// @vitest-environment jsdom`.
// Deep sweeps (SEEDS_SCALE=10) do ~10× the work per test, so the timeout scales with them.
const SEEDS_SCALE = Math.max(1, Number(process.env.SEEDS_SCALE ?? process.env.INVARIANT_SEEDS) || 1);

const DOM_TESTS = [
  'src/**/*.test.tsx',
  'src/**/*.dom.test.ts',
  'src/demo/**/*.test.ts',
  'src/shared/progress/**/*.test.ts',
  'src/jigsaw-puzzle/__tests__/exportPdf.test.ts',
  'src/dot-walking-test/__tests__/speech.test.ts',
];

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    globals: true,
    css: false,
    pool: 'forks',
    // Seed sweeps are sized (src/shared/testing/seeds.ts) so each file takes a
    // few seconds by default. Deep sweeps: `SEEDS_SCALE=10 npm test` — the
    // generous timeout leaves room for those.
    testTimeout: 120_000 * SEEDS_SCALE,
    projects: [
      {
        extends: true,
        test: { name: 'dom', environment: 'jsdom', include: DOM_TESTS, setupFiles: ['./vitest.yield.ts', './vitest.setup.ts'] },
      },
      {
        extends: true,
        test: {
          name: 'unit',
          environment: 'node',
          include: ['src/**/*.test.{ts,tsx}'],
          setupFiles: ['./vitest.yield.ts'],
          exclude: [...configDefaults.exclude, ...DOM_TESTS],
        },
      },
    ],
  },
});
