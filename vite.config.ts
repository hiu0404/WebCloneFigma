import { defineConfig } from 'vite'
import { existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import covers from './scripts/media/legacy-covers.json'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react(), {
    name: 'cms-legacy-cover-urls',
    configureServer(server) {
      server.middlewares.use((request, _response, next) => {
        const url = request.url?.split('?')[0].slice(1)
        if (url && Object.hasOwn(covers,url)) request.url = '/uploads/product-covers/' + url.split('/').pop()
        next()
      })
    },
    writeBundle() {
      if (existsSync('public/uploads/product-covers')) {
        execFileSync(process.execPath,['scripts/media/covers.mjs','build'],{stdio:'inherit'})
      }
    },
  }],
  build: { manifest: true },
  server: {
    host: true,
    port: 5173,
    // Browser → public IP:5173 only; proxy avoids Private Network Access blocking :5173 → localhost:5175
    proxy: {
      '/api': { target: 'http://127.0.0.1:5175', changeOrigin: true },
      '/uploads': { target: 'http://127.0.0.1:5175', changeOrigin: true },
    },
  },
})