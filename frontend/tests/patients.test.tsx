import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Patients from '../src/pages/Patients'

describe('Patients module auth gate', () => {
  it('requires sign-in before displaying patient profile forms', async () => {
    const user = userEvent.setup()
    render(<Patients />)
    expect(screen.getByText(/Sign in to manage profiles/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Create account' }))
    expect(screen.getByLabelText(/Full name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Account type/i)).toBeInTheDocument()
  })
})
