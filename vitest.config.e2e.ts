import { defineConfig } from 'vitest/config'
import tsConfigPaths from 'vite-tsconfig-paths'

export default defineConfig({
  plugins: [tsConfigPaths()],
  test: {
    include: ['**/*.spec.ts'],

    environment:
      './prisma/vitest-environment-prisma/prisma-test-environment.ts',

    dir: 'src/http/controllers',
  },
})
