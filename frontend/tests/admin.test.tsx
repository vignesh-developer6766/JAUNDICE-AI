import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import Admin from '../src/pages/Admin'

vi.mock('../src/api', async () => {
  const actual = await vi.importActual<typeof import('../src/api')>('../src/api')
  return {
    ...actual,
    healthApi: { ...actual.healthApi, get: vi.fn().mockRejectedValue(new Error('offline')) },
    api: { ...actual.api, get: vi.fn().mockRejectedValue(new Error('offline')) },
  }
})

describe('Administration & Research Intelligence (Module 10)', () => {
  it('shows honest offline health state, all 6 RBAC roles, and export controls', async () => {
    render(<Admin />)
    expect(await screen.findByText(/API status:/i)).toBeInTheDocument()
    expect(await screen.findByText(/Unavailable \(API offline\)/i)).toBeInTheDocument()
    expect(screen.getByText(/Configured RBAC roles \(6\)/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Export metrics CSV/i })).toBeDisabled()
    expect(screen.getByRole('button', { name: /Print \/ Save PDF/i })).toBeEnabled()
  })
})
