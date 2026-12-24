import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    host: true, // доступ с телефона по локальной сети
  },
  build: {
    chunkSizeWarningLimit: 2000, // Phaser весит ~1.5 МБ, это нормально
  },
});
