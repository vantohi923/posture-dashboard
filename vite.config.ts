/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

  // Ziua 10: setările pentru teste (Vitest)
  test: {
    environment: 'jsdom',               // un „browser” simulat în Node, ca să pot desena componente
    setupFiles: ['./src/setupTests.ts'],
  },
})
