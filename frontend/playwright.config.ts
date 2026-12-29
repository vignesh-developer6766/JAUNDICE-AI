import { defineConfig } from '@playwright/test'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const python = process.platform === 'win32' ? '.\\.venv\\Scripts\\python.exe' : './.venv/bin/python'

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e.ts',
  timeout: 120_000,
  expect: { timeout: 15_000 },
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:5174',
    channel: process.env.PLAYWRIGHT_BROWSER_CHANNEL || 'chrome',
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      command: `${python} -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8765`,
      cwd: root,
      url: 'http://127.0.0.1:8765/health',
      env: { DATABASE_URL: '', PREDICTION_HISTORY_ENABLED: 'false' },
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      command: 'npm run dev -- --host 127.0.0.1 --port 5174 --strictPort',
      url: 'http://127.0.0.1:5174',
      env: { VITE_API_PROXY_TARGET: 'http://127.0.0.1:8765' },
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
})
