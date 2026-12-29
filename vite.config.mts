import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'

// Prebundle the real CLI modules in development. Rolldown handles CJS in production.
const alias = {
  'refund-engine': fileURLToPath(new URL('./src/domain/review-case.js', import.meta.url)),
  'buyer-cases': fileURLToPath(new URL('./examples/buyer-cases.js', import.meta.url)),
}

export default defineConfig({
  // Allow isolated test servers to run alongside the user's development session.
  cacheDir: process.env.RT_BROWSER_TRIAL === '1' ? 'node_modules/.vite-trial' : 'node_modules/.vite',
  resolve: { alias },
  optimizeDeps: { include: Object.keys(alias) },
  server: { host: '127.0.0.1' },
  preview: { host: '127.0.0.1' },
})
