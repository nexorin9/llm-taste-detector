import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/server/index.ts'],
  outDir: 'dist/server',
  format: ['esm'],
  platform: 'node',
  target: 'es2020',
  sourcemap: true,
  clean: true,
  esbuildOptions: (options) => {
    options.platform = 'node';
  },
});
