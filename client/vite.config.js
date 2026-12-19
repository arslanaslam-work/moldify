import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development, any request to /api or /uploads is forwarded to the Express server,
// so the frontend can call fetch('/api/...') without CORS issues.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5000',
      '/uploads': 'http://localhost:5000',
    },
  },
});
