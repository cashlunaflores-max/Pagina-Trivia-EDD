// vite.config.js
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  // Lee el archivo .env de la raíz del proyecto web (VITE_API_URL)
  const env = loadEnv(mode, process.cwd(), '');

  // Dirección del backend: el túnel ngrok de la laptop donde corre la API.
  // Si no hay .env, se asume un backend local en el puerto 8080.
/*   const target = (env.VITE_API_URL || 'http://localhost:8080').replace(/\/+$/, '');
 */  const target='https://thaw-retool-anywhere.ngrok-free.dev';

  return {
    plugins: [react()],
    base: '/PaginaTriviaZ/',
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
