import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    include: ['playground/tests/smoke.test.ts'],
    // Strapi shuts down its process listeners, including fork workers' IPC handlers.
    pool: 'threads',
    testTimeout: 120_000,
  },
})
