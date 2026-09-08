import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'url'
import { dirname, resolve } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

/* D1 says the app makes no network call. Nothing in src/ does — but a stray
   `fetch`, an analytics snippet or a CDN font added later would go unnoticed
   until someone tested in aeroplane mode. This turns the rule into something
   the runtime enforces: `connect-src 'none'` means a request cannot be made
   at all, and every subresource must come from the bundle.

   Build only. The dev server needs a websocket for hot reload, and the
   packaged app is the artefact the rule is about. */
const OFFLINE_CSP = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",   // the components style inline
  "font-src 'self'",
  "img-src 'self' data:",
  "media-src 'self'",
  "connect-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  // frame-ancestors is deliberately absent: it is ignored in a <meta> tag and
  // logs an error. Nothing embeds this app; it is a window, not a page.
].join('; ')

const offlineCsp = () => ({
  name: 'life-solution-offline-csp',
  apply: 'build',
  transformIndexHtml: (html) => ({
    html,
    tags: [{
      tag: 'meta',
      attrs: { 'http-equiv': 'Content-Security-Policy', content: OFFLINE_CSP },
      injectTo: 'head-prepend',
    }],
  }),
})

// https://vite.dev/config/
export default defineConfig({
  // Relative base so the built app loads from file:// inside Electron.
  base: './',
  plugins: [react(), offlineCsp()],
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
