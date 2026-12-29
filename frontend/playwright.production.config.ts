import { defineConfig } from '@playwright/test'
import base from './playwright.config'

export default defineConfig({
  ...base,
  webServer: [
    ...(Array.isArray(base.webServer) ? [base.webServer[0]] : []),
    {
      command: 'npm run preview -- --host 127.0.0.1 --port 5174 --strictPort',
      url: 'http://127.0.0.1:5174',
      env: { VITE_API_PROXY_TARGET: 'http://127.0.0.1:8765' },
      reuseExistingServer: false,
      timeout: 120000,
    },
  ],
})

