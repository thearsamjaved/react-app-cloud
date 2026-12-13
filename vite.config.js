import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  resolve: {
    alias: [{ find: /^react-native$/, replacement: 'react-native-web' }],
  },
});
