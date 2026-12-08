import { defineConfig } from 'vite'
import { resolve } from 'node:path'

const pages = ['index', 'work', 'project', 'stack', 'builds', 'about', 'contact', '404']

export default defineConfig({
  base: '/portfolio/',
  build: {
    rollupOptions: {
      input: Object.fromEntries(pages.map((p) => [p, resolve(import.meta.dirname, `${p}.html`)])),
    },
  },
})
