import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig({
  // viteSingleFile only affects `npm run build`: it inlines all JS and CSS into
  // dist/index.html so the result opens by double-click, with no server.
  plugins: [vue(), viteSingleFile()],
  server: { open: true },
  // Relative asset paths: works on GitHub Pages (/boston-weather/) and by double-click.
  base: './',
})
