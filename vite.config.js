import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => ({
  base: './',
  resolve: {
    alias: [{ find: /^react-native$/, replacement: 'react-native-web' }],
  },
  server: {
    // Same forwarding as server.js, for `npm run dev`.
    proxy: {
      '/api': {
        target: loadEnv(mode, process.cwd(), 'API_').API_URL || 'http://localhost:8000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
}));
