import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const backendTarget = (env.VITE_BACKEND_URL || 'http://localhost:8000').replace(/\/+$/, '');
  const chatbotTarget = (env.VITE_CHATBOT_URL || 'http://localhost:5000').replace(/\/+$/, '');
  const backendUrl = new URL(backendTarget);
  const backendBasePath = backendUrl.pathname.replace(/\/+$/, '');

  const apiProxy = {
    '/api': {
      target: backendTarget,
      changeOrigin: true,
      rewrite: (path: string) => path.replace(/^\/api/, ''),
      cookiePathRewrite: '/',
      configure: (proxy: {
        on: (
          event: string,
          cb: (proxyRes: { headers: Record<string, string | string[] | undefined> }) => void,
        ) => void;
      }) => {
        proxy.on('proxyRes', (proxyRes) => {
          const location = proxyRes.headers.location;
          if (typeof location === 'string') {
            if (location.startsWith(backendTarget)) {
              const suffix = location.slice(backendTarget.length);
              proxyRes.headers.location = `/api${suffix.startsWith('/') ? suffix : `/${suffix}`}`;
            } else if (backendBasePath && location.startsWith(backendBasePath)) {
              const suffix = location.slice(backendBasePath.length);
              proxyRes.headers.location = `/api${suffix.startsWith('/') ? suffix : `/${suffix}`}`;
            }
          }
        });
      },
    },
    '/chatbot': {
      target: chatbotTarget,
      changeOrigin: true,
      rewrite: (path: string) => path.replace(/^\/chatbot/, ''),
      cookiePathRewrite: '/',
    },
  };

  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    optimizeDeps: {
      exclude: ['lucide-react'],
    },
    server: {
      proxy: apiProxy,
    },
    preview: {
      proxy: apiProxy,
    },
  };
});
