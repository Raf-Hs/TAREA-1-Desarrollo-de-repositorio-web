import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // todo lo que empiece con /api lo manda a Express (5174)
      '/api': {
        target: 'http://localhost:5174',
        changeOrigin: true
      },
      // si quieres abrir /ssr desde el cliente:
      '/ssr': {
        target: 'http://localhost:5174',
        changeOrigin: true
      }
    }
  }
})
