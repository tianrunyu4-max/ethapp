import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': '/src'
    }
  },
  server: {
    proxy: {
      // 将 /functions/v1 代理到本地 Supabase Edge Functions
      '/functions/v1': {
        target: 'http://localhost:54321',
        changeOrigin: true
      }
    }
  }
})