import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const esp32Target = env.VITE_ESP32_BASE_URL || 'http://192.168.4.1';

  return {
    base: './',
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target: esp32Target,
          changeOrigin: true,
        },
      },
    },
    build: {
      outDir: 'dist',
      sourcemap: false,
      cssCodeSplit: false,
      rollupOptions: {
        output: {
          manualChunks: undefined,
          entryFileNames: 'assets/app.js',
          chunkFileNames: 'assets/app.js',
          assetFileNames: (assetInfo) => {
            if (assetInfo.name && assetInfo.name.endsWith('.css')) {
              return 'assets/app.css';
            }
            return 'assets/[name][extname]';
          },
        },
      },
    },
  };
});
