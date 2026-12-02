import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  // legacy imports omit the .vue extension
  resolve: { extensions: ['.mjs', '.js', '.json', '.vue'] },
})
