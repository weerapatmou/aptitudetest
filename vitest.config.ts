import { defineConfig } from 'vitest/config';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    css: false,
    pool: 'forks',
    // Global timeout: most tests complete in < 1 s; slow acceptance tests
    // (symmetry sweeps, block-puzzle visibility checks) run 120–300 iterations
    // each and can take 5–15 s depending on system load.
    testTimeout: 60_000,
  },
});
