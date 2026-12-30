import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import AssessmentHub from '../src/pages/AssessmentHub'

describe('Dual AI Assessment Hub (Module 6)', () => {
  it('separates Adult ILPD workflow from Neonatal checklist workflow', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><AssessmentHub onResult={vi.fn()} /></MemoryRouter>)

    expect(screen.getByRole('button', { name: /Adult Assessment/i })).toBeInTheDocument()
    const neoBtn = screen.getByRole('button', { name: /Neonatal Assessment/i })
    await user.click(neoBtn)

    expect(screen.getByText(/adult ILPD model is/i)).toBeInTheDocument()
    await user.type(screen.getByLabelText(/Age in hours/i), '18')
    await user.type(screen.getByLabelText(/Total Serum Bilirubin/i), '9.5')
    await user.click(screen.getByRole('button', { name: /Review neonatal checklist/i }))

    expect(screen.getByText(/first 24 hours of life/i)).toBeInTheDocument()
    expect(screen.getByText(/Kemper AR et al/i)).toBeInTheDocument()
  })
})
