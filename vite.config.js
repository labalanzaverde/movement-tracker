import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { copyFileSync } from 'fs';
import { resolve } from 'path';

// Copy static PWA assets from public/ to www/ after build
const copyPublicAssets = {
  name: 'copy-public-assets',
  closeBundle() {
    copyFileSync(resolve('public/manifest.json'), resolve('www/manifest.json'));
    copyFileSync(resolve('public/sw.js'), resolve('www/sw.js'));
    copyFileSync(resolve('sw.js'), resolve('www/sw.js'));
  },
};

export default defineConfig({
  plugins: [react(), copyPublicAssets],
  base: '/',
  build: {
    outDir: 'www',
    emptyOutDir: true,
  },
});
