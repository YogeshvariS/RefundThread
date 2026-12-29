import { defineConfig } from '@playwright/test'

const servers = [
  { name: 'development', script: 'dev', port: 5186 },
  { name: 'production', script: 'preview', port: 4186 },
]

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  reporter: 'list',
  timeout: 75000,
  expect: { timeout: 10000 },
  use: {
    browserName: 'chromium',
    channel: process.env.RT_BROWSER || 'chrome',
    viewport: { width: 1366, height: 900 },
    screenshot: 'only-on-failure',
  },
  projects: servers.map(({ name, port }) => ({
    name, use: { baseURL: 'http://127.0.0.1:' + port },
  })),
  webServer: servers.map(({ script, port }) => ({
    env: { RT_BROWSER_TRIAL: '1' },
    command: 'npm run ' + script + ' -- --host 127.0.0.1 --strictPort --port ' + port,
    url: 'http://127.0.0.1:' + port, reuseExistingServer: false,
  })),
})
