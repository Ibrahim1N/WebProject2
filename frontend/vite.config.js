import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// 5173 because the backend's CORS already allows it
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
  },
})
