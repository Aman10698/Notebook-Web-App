import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true,
    proxy: {
      '/api': {
        // If you start backend on a different port (e.g., 5001), update this or set VITE_BACKEND_PORT
        target: `http://localhost:${process.env.VITE_BACKEND_PORT || 5000}`,
        changeOrigin: true,
      },
    },
  },
})
