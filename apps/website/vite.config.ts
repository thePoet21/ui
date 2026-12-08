import { defineConfig, defaultClientConditions } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // "source" resolves @thepoet21/ui to its TypeScript source inside this workspace (instant HMR,
  // no pack build needed). Outside the workspace the published dist/ is used instead.
  resolve: { conditions: ['source', ...defaultClientConditions] },
})
