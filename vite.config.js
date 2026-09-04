import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'url'
import { dirname, resolve } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// https://vite.dev/config/
export default defineConfig({
  // Relative base so the built app loads from file:// inside Electron.
  base: './',
  plugins: [react()],
  server: {
    watch: {
      // Packaging writes tens of thousands of files into release/ and the
      // watcher dies on the temp files electron-builder leaves behind.
      ignored: ['**/release/**', '**/.voicebuild/**'],
    },
  },
  resolve: {
    alias: {
      'lucide-react': resolve(__dirname, 'node_modules/lucide-react')
    }
  }
})
