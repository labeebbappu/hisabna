import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['test/**/*.test.ts'],
    // The exhaustive and property-based tests take well under a second alone, but on CI they share a few cores
    // with every other package's lint, typecheck and tests (turbo runs them at once) and have taken 5.7 s,
    // past Vitest's 5 s default. A generous limit keeps CI from failing on load; a real hang still fails.
    testTimeout: 30_000,
  },
});
