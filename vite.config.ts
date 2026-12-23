/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: { port: 5180 },
  build: {
    rolldownOptions: {
      output: {
        // Libraries change rarely: separate hashed files stay cached across releases
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/ },
            { name: 'libs', test: /node_modules[\\/](@tanstack|zod|zustand|react-hook-form|@hookform)[\\/]/ },
          ],
        },
      },
    },
    // the fake server (MSW) is one lazy chunk under this size
    chunkSizeWarningLimit: 500,
  },
  preview: { port: 4180 },
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
})
