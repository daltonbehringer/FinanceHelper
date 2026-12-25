import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 3000,
    proxy: {
      // All backend routes (including /api/auth/*) live under /api, so a single
      // proxy entry keeps cookies same-origin (localhost:3000) in dev.
      '/api': 'http://localhost:8000',
    },
  },
  build: {
    outDir: 'dist',
    rolldownOptions: {
      output: {
        // Cache ECharts and its renderer separately from application code.
        codeSplitting: {
          groups: [
            { name: 'echarts', test: /[\\/]node_modules[\\/](echarts|zrender)[\\/]/ },
          ],
        },
      },
    },
  },
})
