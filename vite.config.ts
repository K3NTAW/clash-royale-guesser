import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  test: {
    environment: 'node',
  },
  resolve: {
    alias: {
      '@/components': path.resolve(__dirname, 'src/components'),
      '@/lib': path.resolve(__dirname, 'src/lib'),
      '@/server': path.resolve(__dirname, 'src/server'),
      '@/types': path.resolve(__dirname, 'src/types/index.ts'),
      '@/features': path.resolve(__dirname, 'src/features'),
    },
  },
});


