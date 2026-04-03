import { defineConfig } from 'vite'
import { resolve } from 'path'

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        'index-en': resolve(__dirname, 'index-en.html'),
        services: resolve(__dirname, 'services.html'),
        'services-en': resolve(__dirname, 'services-en.html'),
        portfolio: resolve(__dirname, 'portfolio.html'),
        'portfolio-en': resolve(__dirname, 'portfolio-en.html'),
        about: resolve(__dirname, 'about.html'),
        'about-en': resolve(__dirname, 'about-en.html'),
      },
    },
  },
})
