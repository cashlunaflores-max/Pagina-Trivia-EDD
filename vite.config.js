// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/PaginaTriviaZ/',
  server: {
    proxy: {
      '/api': {
        // Si pruebas en local sin túnel, cambia esto a 'http://localhost:8080'
/*         target: 'https://sandbar-finer-litter.ngrok-free.dev',
 */     /* changeOrigin: true,
        secure: false,
        headers: {
          'bypass-tunnel-reminder': 'true'
        }  */
        target: 'https://thaw-retool-anywhere.ngrok-free.dev',
        changeOrigin: true,
        secure: false,
        headers: {
        'bypass-tunnel-reminder': 'true',
        'ngrok-skip-browser-warning': 'true',
      }
      }
    }
    
  }
});
