import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    setupFiles: ['./test/support/canvas.ts'],
    include: ['test/**/*.test.ts'],
    testTimeout: 120_000,
  },
});
