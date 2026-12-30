import axios, { type AxiosResponse } from 'axios'

function rejectHtmlFallback(response: AxiosResponse) {
  const contentType = String(response.headers?.['content-type'] ?? '').toLowerCase()
  if (contentType.includes('text/html') || (typeof response.data === 'string' && response.data.trimStart().startsWith('<'))) {
    return Promise.reject(new Error('API backend is unavailable (received HTML fallback response).'))
  }
  return response
}

const RAW_BACKEND = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '')

export const api = axios.create({ baseURL: RAW_BACKEND ? `${RAW_BACKEND}/api/v1` : '/api/v1', timeout: 30000 })
api.interceptors.response.use(rejectHtmlFallback)

export interface Assessment {
  age: number
  gender: 'Male' | 'Female'
  total_bilirubin: number
  direct_bilirubin: number
  alkaline_phosphatase: number
  alt: number
  ast: number
  total_proteins: number
  albumin: number
  albumin_globulin_ratio: number
}

export interface ModelMetrics {
  accuracy: number
  precision: number
  recall: number
  f1: number
  roc_auc: number
  average_precision: number
  confusion_matrix: number[][]
}

export interface Evaluation {
  model_version: string
  test_rows: number
  threshold: number
  positive_class: string
  models: Record<string, ModelMetrics>
}

export interface Explanation {
  assessed_at?: string | null
  experimental_group?: 'Low' | 'Moderate' | 'High' | null
  model_version: string
  classification_probability: number
  predicted_class: string
  threshold: number
  base_value: number
  output_space: string
  contributions: { feature: string; value: number }[]
}

export interface ExplanationSummary {
  model_version: string
  summary_rows: number
  background_rows: number
  mean_absolute_shap: Record<string, number>
}

export interface PopulationOptions {
  years: number[]
  age_groups: string[]
  sexes: string[]
  countries: { iso3: string; name: string }[]
}
export interface PopulationAggregate {
  deaths: number
  population: number
  crude_rate: number | null
  age_standardized_rate: number | null
  countries_covered: number
}
export interface PopulationRow extends PopulationAggregate {
  country?: string
  iso3?: string
  year?: number
  age_group?: string
  sex?: string
}
export interface PopulationOverview {
  available: boolean
  summary: PopulationAggregate | null
  source: string
  cause: string
}
export interface PopulationItems { items: PopulationRow[] }
export interface HealthResponse { status: string; model_available: boolean }
export const healthApi = axios.create({ baseURL: RAW_BACKEND || '/', timeout: 15000 })
healthApi.interceptors.response.use(rejectHtmlFallback)
