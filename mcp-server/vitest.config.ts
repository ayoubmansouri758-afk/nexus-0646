import { defineConfig } from 'vitest/config';

// The MCP package is Node-only and must not inherit the site's jsdom config.
// Tests live in `tests/` and import the compiled-compatible TypeScript sources.
export default defineConfig({
  test: {
    environment: 'node',
    globals: false,
    include: ['tests/**/*.test.ts'],
    testTimeout: 15_000,
  },
});
