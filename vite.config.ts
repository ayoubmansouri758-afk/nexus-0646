/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Heavy libraries get their own chunks so the landing route stays light.
// A function is used instead of the object form so that libraries not yet
// imported (three, gsap, motion arrive in later parts) do not create empty chunks.
function manualChunks(id: string): string | undefined {
  if (!id.includes('node_modules')) return undefined;
  if (/node_modules\/(three|@react-three)\//.test(id)) return 'three';
  if (/node_modules\/(gsap|motion|framer-motion)\//.test(id)) return 'motion';
  return undefined;
}

// `npm run build:standalone` produces dist-standalone/, which opens by double-clicking index.html
// (file://): one classic deferred script instead of ES modules, relative paths everywhere.
function classicScript(): Plugin {
  return {
    name: 'classic-script',
    transformIndexHtml: {
      order: 'post',
      handler: (html) => html.replace(/<script type="module" crossorigin/g, '<script defer').replace(/ crossorigin/g, ''),
    },
  };
}

export default defineConfig(({ mode }) => {
  const standalone = mode === 'standalone';
  return {
  base: standalone ? './' : '/',
  plugins: [react(), tailwindcss(), ...(standalone ? [classicScript()] : [])],
  build: {
    target: 'es2022',
    sourcemap: !standalone,
    outDir: standalone ? 'dist-standalone' : 'dist',
    modulePreload: !standalone,
    rollupOptions: standalone
      ? { output: { format: 'iife' as const, inlineDynamicImports: true } }
      : { output: { manualChunks } },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/tests/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
  };
});
