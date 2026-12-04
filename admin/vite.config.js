import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Relative base so the built app works from any subfolder (e.g. GitHub Pages / admin/dist/)
  base: './',
  plugins: [react(), tailwindcss()],
})
