// vitest.config.ts — copied from the preset's project-config/ by new-project.sh.
// This is what makes the CI "coverage gate" real: thresholds below fail
// `vitest run --coverage` when crossed (05-verification/ci-pipeline.md).
// The thresholds are an EROSION FLOOR, not a target — raise them as real
// coverage grows; lowering one is a reviewable diff with a stated reason
// (04-build/testing-strategy.md).

import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'], // jest-dom matchers + MSW server lifecycle
    include: ['**/*.test.{ts,tsx}'],
    exclude: ['node_modules', '.next', 'tests/e2e/**', 'tests/visual/**'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      // Scope unit coverage to UNIT-TESTABLE logic. The preset's example included
      // app/** + db/** too, but the testing split (04-build/testing-strategy.md)
      // routes Server Components, the live DB client, and the auth seam to
      // Playwright/integration — counting them in the unit denominator makes 70%
      // unreachable by design. (Flow-back to the library: see docs/debt-log.md D2.)
      include: ['lib/**'],
      exclude: [
        '**/*.test.*',
        '**/*.d.ts',
        '**/generated/**',
        'lib/db.ts', // live Drizzle/pg client — exercised by integration tests, not units
        'lib/items-queries.ts', // SQL queries — covered by the integration tier, not units
        'lib/auth.ts', // Better Auth wiring (DB-backed) — integration/e2e, not units
        'lib/session.ts', // auth seam (getSession) — exercised by Playwright, not units
        'lib/items-repo.ts', // interface only, no executable lines
      ],
      thresholds: {
        lines: 70,
        functions: 70,
        branches: 70,
        statements: 70,
      },
    },
  },
});
