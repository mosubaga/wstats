import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Static hosting notes:
// - Use base: '/' when deploying at a domain root, such as https://example.com/
// - Use base: '/repo-name/' when deploying under a subpath, such as GitHub Pages
export default defineConfig({
  plugins: [react()],
  base: '/wstats/',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    emptyOutDir: true,
  },
  preview: {
    host: '127.0.0.1',
  },
  server: {
    host: '127.0.0.1',
  },
});
