import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { copyFileSync, cpSync, existsSync } from 'fs';
import { resolve } from 'path';

const copyAssets = {
  name: 'copy-assets',
  closeBundle() {
    const src = resolve('docs');
    const dest = resolve('www');
    if (existsSync(src)) {
      cpSync(src, dest, { recursive: true });
    }
    // Copy manifest and sw.js as static files (no hash)
    copyFileSync(resolve('public/manifest.json'), resolve('docs/manifest.json'));
    copyFileSync(resolve('public/sw.js'), resolve('docs/sw.js'));
    copyFileSync(resolve('public/manifest.json'), resolve('www/manifest.json'));
    copyFileSync(resolve('public/sw.js'), resolve('www/sw.js'));
  },
};

export default defineConfig({
  plugins: [react(), copyAssets],
  base: '/movement-tracker/',
  build: {
    outDir: 'docs',
    emptyOutDir: true,
  },
  publicDir: false,
});
