import { defineConfig } from 'vite';

export default defineConfig({
  root: 'demo',
  server: {
    open: true,
    port: 3000,
  },
  resolve: {
    alias: {
      '@': '/src'
    }
  }
});