import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const apiTarget = process.env.DAILY_SCORE_API_URL || 'http://localhost:8080';

const forwardHost = (proxy) => {
  proxy.on('proxyReq', (proxyReq, req) => {
    const host = req.headers.host;
    if (!host) return;
    proxyReq.setHeader('X-Forwarded-Host', host);
    proxyReq.setHeader('X-Forwarded-Proto', 'http');
    const port = host.includes(':') ? host.split(':').pop() : '80';
    proxyReq.setHeader('X-Forwarded-Port', port);
  });
};

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true,
    port: 3001,
    strictPort: true,
    allowedHosts: ['localhost', 'developers.localhost', '.thedailyscore.site'],
    proxy: {
      '/api': {
        target: apiTarget,
        changeOrigin: true,
        configure: forwardHost,
      },
      '/uploads': {
        target: apiTarget,
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'build',
  },
});
