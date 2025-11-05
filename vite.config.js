import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  
  // --- THIS IS THE FIX ---
  // Add this 'server' block
  server: {
    proxy: {
      // Any request starting with '/api'
      '/api': {
        // Will be proxied to your backend on port 3001
        target: 'http://localhost:3001',
        changeOrigin: true, // Needed for virtual hosted sites
        secure: false,      // If your backend is not HTTPS
      }
    }
  }
  // --- END OF FIX ---
})