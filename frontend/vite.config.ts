import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: { proxy: { '/api': process.env.VITE_API_PROXY_TARGET || 'http://127.0.0.1:8000', '/health': process.env.VITE_API_PROXY_TARGET || 'http://127.0.0.1:8000' } },
  build: { rollupOptions: { output: { manualChunks: {
    charts: ['recharts'], react: ['react', 'react-dom', 'react-router-dom'],
  } } } },
})
