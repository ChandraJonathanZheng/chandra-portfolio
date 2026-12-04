import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react()],
    // The same content file seeds SQLite and powers the explicit UI-only mode.
    resolve: {
      alias: { '@content': fileURLToPath(new URL('../content', import.meta.url)) },
    },
    server: {
      host: '0.0.0.0',
      port: 5173,
      fs: { allow: ['..'] },
      proxy: {
        '/api': { target: env.VITE_API_PROXY_TARGET || 'http://127.0.0.1:8080' },
        '/health': { target: env.VITE_API_PROXY_TARGET || 'http://127.0.0.1:8080' },
      },
    },
    build: { target: 'es2022' },
  };
});
