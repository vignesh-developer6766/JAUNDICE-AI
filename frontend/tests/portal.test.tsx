import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Portal from '../src/pages/Portal'

describe('Healthcare Management Portal (Module 9)', () => {
  it('switches role views and documents HTTP 403 researcher PII block', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><Portal /></MemoryRouter>)

    expect(screen.getByText(/Physician Review Workspace/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Researcher/i }))
    expect(screen.getByText(/De-Identified Research Workspace/i)).toBeInTheDocument()
    expect(screen.getByText(/from all identifiable patient/i)).toBeInTheDocument()
  })
})
