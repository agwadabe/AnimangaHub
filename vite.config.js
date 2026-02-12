import { defineConfig } from 'vite';
import { resolve } from 'path'
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        mangaTop: resolve(__dirname, 'mangaTop.html'),
        animeTop: resolve(__dirname, 'animeTop.html'),
        animeSeason: resolve(__dirname, 'animeSeason.html'),
      },
    },
  },

  plugins: [
    tailwindcss()
  ],
});