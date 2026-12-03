import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { copyFileSync, cpSync, existsSync, mkdirSync } from 'fs';
import { resolve } from 'path';

const copyToWww = {
  name: 'copy-to-www',
  closeBundle() {
    const src = resolve('docs');
    const dest = resolve('www');
    if (existsSync(src)) {
      cpSync(src, dest, { recursive: true });
    }
  },
};

export default defineConfig({
  plugins: [react(), copyToWww],
  base: '/movement-tracker/',
  build: {
    outDir: 'docs',
    emptyOutDir: true,
  },
});
