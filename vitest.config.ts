import { coverageConfigDefaults, defineConfig, type ViteUserConfig } from 'vitest/config';

const config: ViteUserConfig = defineConfig({
  test: {
    clearMocks: true,
    coverage: {
      exclude: [...coverageConfigDefaults.exclude, 'src/index.ts', '**/*.types.ts'],
      include: ['src'],
      reporter: ['html', 'lcov', 'text'],
    },
    exclude: ['.claude/worktrees', 'dist', 'node_modules'],
    setupFiles: ['console-fail-test/setup'],
  },
});

export default config;
