import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'

export default defineConfig(({ mode }) => ({
  plugins: [react(), tsconfigPaths()],
  // Keeps the REACT_APP_* variables already set in Cloudflare Pages working
  envPrefix: ['VITE_', 'REACT_APP_'],
  server: {
    port: 3000,
    // In production /api/feedback is a Pages Function (functions/api/feedback.ts); locally go straight to the backend
    proxy: {
      '/api/feedback': {
        target: loadEnv(mode, process.cwd(), '').REACT_APP_API_URL || 'http://localhost:8000',
        changeOrigin: true,
        rewrite: () => '/feedback',
      },
    },
  },
  // Same output folder as Create React App, so the Cloudflare Pages settings stay as they are
  build: { outDir: 'build' },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.ts',
  },
}))
