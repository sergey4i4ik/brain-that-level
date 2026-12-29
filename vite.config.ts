import { defineConfig } from 'vite';

export default defineConfig({
  // Relative paths: on itch.io the game lies in a subfolder.
  base: './',
  server: {
    host: true, // доступ с телефона по локальной сети
    // NO_RELOAD=1: страница не перезагружается сама при изменениях, только по F5.
    hmr: process.env.NO_RELOAD ? false : undefined,
  },
  build: {
    chunkSizeWarningLimit: 2000, // Phaser весит ~1.5 МБ, это нормально
  },
});
