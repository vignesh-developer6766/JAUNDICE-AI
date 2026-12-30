import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import Population from '../src/Population'

vi.mock('../src/api', async () => {
  const actual = await vi.importActual<typeof import('../src/api')>('../src/api')
  return {
    ...actual,
    api: {
      ...actual.api,
      get: vi.fn().mockRejectedValue(new Error('offline')),
    },
  }
})

describe('Global Jaundice Intelligence module', () => {
  it('renders source provenance and adult/neonatal awareness even when API is offline', async () => {
    render(<Population />)
    expect(screen.getByText(/WHO Global Health Estimates 2023/i)).toBeInTheDocument()
    expect(screen.getByText(/Adult jaundice awareness/i)).toBeInTheDocument()
    expect(screen.getByText(/Neonatal jaundice awareness/i)).toBeInTheDocument()
    expect(await screen.findByText(/Population estimates are unavailable/i)).toBeInTheDocument()
  })
})
