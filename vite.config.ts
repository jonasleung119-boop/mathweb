import { copyFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const SPA_ROUTES = ['ch2', 'ch3', 'ch4', 'ch5', 'ch7', 'ch8', 'teacher'];

function githubPagesSpaFallback(): Plugin {
  return {
    name: 'github-pages-spa-fallback',
    closeBundle() {
      const distDir = resolve(__dirname, 'dist');
      const indexHtml = resolve(distDir, 'index.html');
      copyFileSync(indexHtml, resolve(distDir, '404.html'));
      for (const route of SPA_ROUTES) {
        const routeDir = resolve(distDir, route);
        mkdirSync(routeDir, { recursive: true });
        copyFileSync(indexHtml, resolve(routeDir, 'index.html'));
      }
    },
  };
}

export default defineConfig({
  base: '/',
  plugins: [react(), githubPagesSpaFallback()],
  server: {
    port: 5173,
    open: false,
  },
});
