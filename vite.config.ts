import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react()],
  server: {
    port: 4200
  },
  build: {
    outDir: 'dist/angular-ngrx-material-starter',
    emptyOutDir: true,
    sourcemap: true
  }
});
