import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

// dev 模式下把 /api 与 /images 代理到 Express，统一同源访问。
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, fileURLToPath(new URL('./', import.meta.url)), '')
  const target = `http://localhost:${env.WEB_PORT || 8787}`

  return {
    plugins: [vue()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      port: 5173,
      proxy: {
        '/api': { target, changeOrigin: true },
        '/images': { target, changeOrigin: true },
      },
    },
    build: {
      outDir: 'dist',
    },
  }
})
