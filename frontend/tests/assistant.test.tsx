import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Assistant from '../src/pages/Assistant'

describe('AI Health Assistant module (Module 8)', () => {
  it('returns cited answers and refuses medication/home-remedy prescriptions', async () => {
    const user = userEvent.setup()
    render(<Assistant />)

    await user.click(screen.getByRole('button', { name: /Direct vs\. indirect bilirubin/i }))
    expect(screen.getByText(/unconjugated/i)).toBeInTheDocument()
    expect(screen.getByText(/MedlinePlus/i)).toBeInTheDocument()

    const input = screen.getByLabelText(/Ask health education question/i)
    await user.type(input, 'Please prescribe a home remedy dosage to cure me')
    await user.click(screen.getByRole('button', { name: /^Ask$/i }))
    expect(screen.getByText(/cannot independently diagnose conditions/i)).toBeInTheDocument()
  })
})
