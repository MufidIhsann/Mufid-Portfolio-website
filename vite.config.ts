import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), tailwindcss(), mode === 'single' && viteSingleFile()],
  build: mode === 'single' ? { outDir: 'dist-single', copyPublicDir: false } : { chunkSizeWarningLimit: 1200 },
}))
