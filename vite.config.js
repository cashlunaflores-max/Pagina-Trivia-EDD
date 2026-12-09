// vite.config.js
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  // Lee el archivo .env de la raíz del proyecto web (VITE_API_URL)
  const env = loadEnv(mode, process.cwd(), '');

  const target='https://thaw-retool-anywhere.ngrok-free.dev';

  return {
    plugins: [react()],
    base: '/Pagina-Trivia-EDD/',
    server: {
      // Permite abrir la página desde otros dispositivos de la misma red (http://IP-de-esta-laptop:5173/PaginaTriviaZ/)
      host: true,
      proxy: {
        '/api': {
          target,
          changeOrigin: true,
          secure: false,
          headers: {
            // Evitan la página de advertencia de ngrok / localtunnel
            'bypass-tunnel-reminder': 'true',
            'ngrok-skip-browser-warning': 'true'
          }
        }
      }
    }
  };
});
