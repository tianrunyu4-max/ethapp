import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  // 顶层 define，确保测试与源码都能拿到该值
  define: {
    'import.meta.env.VITE_DEMO_MODE': '"true"',
    'import.meta.env.TEST': 'true',
    'import.meta.env.VITE_SUPABASE_URL': '"http://localhost/dummy"',
    'import.meta.env.VITE_SUPABASE_ANON_KEY': '"dummy"',
  },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['tests/**/*.spec.ts'],
    testTimeout: 10000,
    hookTimeout: 10000,
  },
})