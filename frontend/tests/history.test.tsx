import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import History from '../src/pages/History'
import { api } from '../src/api'

vi.mock('../src/api', () => ({ api: { get: vi.fn() } }))

it('explains when history is disabled', async () => {
  vi.mocked(api.get).mockRejectedValueOnce({ isAxiosError: true, response: { status: 503 } })
  render(<MemoryRouter><History /></MemoryRouter>)
  expect(await screen.findByRole('status')).toHaveTextContent('History is disabled')
})
