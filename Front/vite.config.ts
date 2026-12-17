import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  // Dev proxy: when VITE_API_URL is empty the app calls relative /api/* and Vite forwards it.
  const backend = env.BACKEND_PROXY_TARGET || 'http://127.0.0.1:8015';

  return {
    plugins: [react(), tailwindcss()],
    server: {
      host: '127.0.0.1',
      port: 5173,
      proxy: { '/api': { target: backend, changeOrigin: true } },
    },
    preview: { host: '127.0.0.1', port: 4173 },
    build: {
      target: 'es2020',
      cssCodeSplit: true,
      // Never inline fonts as data: URIs — the production CSP allows fonts only from 'self'.
      assetsInlineLimit: (file: string) => (/\.(woff2?|ttf|otf)$/.test(file) ? false : undefined),
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (id.includes('node_modules/react') || id.includes('node_modules/scheduler')) return 'react';
            if (id.includes('node_modules/motion') || id.includes('node_modules/framer-motion')) return 'motion';
          },
        },
      },
    },
    test: { environment: 'node' },
  };
});
