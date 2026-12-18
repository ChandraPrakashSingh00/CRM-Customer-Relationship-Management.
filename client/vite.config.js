import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // Set API_URL if the server does not run on its default port.
      '/api': process.env.API_URL || 'http://127.0.0.1:5001',
    },
  },
})
