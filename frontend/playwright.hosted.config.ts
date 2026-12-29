import { defineConfig } from '@playwright/test'
import base from './playwright.config'

const baseURL = process.env.READINESS_BASE_URL
if (!baseURL) throw new Error('Set READINESS_BASE_URL to the running local deployment')

export default defineConfig({
  ...base,
  webServer: undefined,
  use: { ...base.use, baseURL },
})
