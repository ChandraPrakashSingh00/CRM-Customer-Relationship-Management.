import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

const serverFolder = fileURLToPath(new URL('../server', import.meta.url))

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // The same PORT the server reads from server/.env, so the two always match
  const { PORT } = loadEnv(mode, serverFolder, 'PORT')

  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        // Set API_URL if the server runs on another computer.
        '/api': process.env.API_URL || `http://127.0.0.1:${PORT || 5001}`,
      },
    },
  }
})
