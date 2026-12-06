import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/unit/**/*.test.ts'],
    // Single worker is more reliable on Windows CI agents.
    pool: 'threads',
    maxWorkers: 1,
  },
  resolve: {
    alias: { '@': path.resolve(__dirname, '.') },
  },
});
