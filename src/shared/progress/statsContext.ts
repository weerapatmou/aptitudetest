import { createContext, useContext } from 'react';
import type { TestId } from '@/demo/home/catalog';

/**
 * The test page that is open, and how to show its statistics. App provides it
 * around every test module, so any header can offer a "สถิติ" button without
 * the module knowing about it.
 */
export type TestStatsCtx = { test: TestId; open: () => void };

export const TestStatsContext = createContext<TestStatsCtx | null>(null);
export const useTestStatsContext = () => useContext(TestStatsContext);
