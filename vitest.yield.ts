// Give the worker's event loop one macrotask turn before every test.
// Vitest chains tests with microtasks only, so a file of many synchronous
// seed-sweep tests (SEEDS_SCALE=10) can hold the worker for over a minute
// without ever reading its RPC replies → "Timeout calling onTaskUpdate".
import { beforeEach } from 'vitest';

// Captured before any test file loads, so vi.useFakeTimers() can't freeze it.
const realSetTimeout = globalThis.setTimeout;

beforeEach(() => new Promise<void>((resolve) => realSetTimeout(resolve, 0)));
