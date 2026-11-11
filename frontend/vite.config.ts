import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';

const DEV_SERVER_PORT = 5173;
const PREVIEW_PORT = 4173;

export default defineConfig(({ mode }) => {
  // Empty prefix so non-VITE variables (such as USE_POLLING) are readable here too.
  const env = loadEnv(mode, '.', '');

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      host: true,
      allowedHosts: ['frontend', 'nginx', 'localhost'],
      port: DEV_SERVER_PORT,
      proxy: {
        '/api/user': {
          target: 'http://user-management:8000',
          changeOrigin: true,
        },
        '/api/restaurant': {
          target: 'http://resto-management:9000',
          changeOrigin: true,
        },
        '/api/social': {
          target: 'http://social-service:10000',
          changeOrigin: true,
        },
        '/upload': {
          target: 'http://upload:8888',
          changeOrigin: true,
        },
        '/media': {
          target: 'http://upload:8888',
          changeOrigin: true,
        '/api': {
          target: 'https://localhost:8443',
          changeOrigin: true,
          secure: false,
        },
        '/ws/chat/': {
          target: 'wss://localhost:8443',
          changeOrigin: true,
          secure: false,
          ws: true,
        },
      },
      strictPort: true,
      watch: {
        // Bind-mounted source trees do not always deliver filesystem events
        // (notably on Docker Desktop). Opt in per environment rather than by default.
        usePolling: env.USE_POLLING === 'true',
      },
    },
    preview: {
      host: true,
      port: PREVIEW_PORT,
      strictPort: true,
    },
  };
});
