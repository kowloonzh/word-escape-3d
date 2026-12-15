import { defineConfig } from 'vite';
import path from 'node:path';

export default defineConfig({
  root: '.',
  publicDir: 'public',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        controller: path.resolve(__dirname, 'controller.html')
      }
    }
  },
  server: {
    host: '0.0.0.0',
    port: 3001
  }
});
