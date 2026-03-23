import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import nodePolyfills from 'rollup-plugin-node-polyfills';

export default defineConfig({
  plugins: [
    react(),
    nodePolyfills(),
  ],
  define: {
    // Polyfill Node's `global` for simple-peer / randombytes
    global: 'globalThis',
  },
  optimizeDeps: {
    include: ['simple-peer'],
  },
});

