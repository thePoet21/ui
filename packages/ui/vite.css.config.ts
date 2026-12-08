import { defineConfig } from 'vite'
import tailwind from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'

// Precompiled stylesheet (dist/standalone.css) for apps that don't run Tailwind v4
// (e.g. a Laravel app still on Tailwind v3): every class the pack uses, no preflight.
export default defineConfig({
  plugins: [tailwind()],
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    rollupOptions: {
      input: fileURLToPath(new URL('./src/standalone.css', import.meta.url)),
      output: { assetFileNames: 'standalone.css' },
    },
  },
})
