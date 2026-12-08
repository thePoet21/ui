import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

// Library build: ESM bundle, every dependency external (the app supplies them).
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: true,
    lib: {
      entry: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
      formats: ['es'],
      fileName: () => 'index.js',
    },
    rollupOptions: {
      external: [/^react($|\/)/, /^react-dom($|\/)/, 'recharts', 'clsx', 'tailwind-merge', /^@thepoet21\/core/, 'fflate', 'jspdf', 'jspdf-autotable'],
    },
  },
})
