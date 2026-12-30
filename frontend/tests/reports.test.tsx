import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ReportScanner from '../src/pages/ReportScanner'

describe('Smart Medical Report Scanner module', () => {
  it('extracts lab markers from report text and requires verification before saving', async () => {
    const user = userEvent.setup()
    render(<ReportScanner />)

    const textarea = screen.getByPlaceholderText(/Total Bilirubin/i)
    await user.type(textarea, 'Date 2026-12-20 | Total Bilirubin: 2.1 mg/dL | ALT: 48 U/L | Albumin: 3.9 g/dL')
    await user.click(screen.getByRole('button', { name: /Extract parameters/i }))

    expect(screen.getByLabelText('Total Bilirubin value')).toHaveValue('2.1')
    expect(screen.getByLabelText('ALT (SGPT) value')).toHaveValue('48')
    expect(screen.getByLabelText('Albumin value')).toHaveValue('3.9')
    expect(screen.getByText(/8 missing/i)).toBeInTheDocument()

    const saveBtn = screen.getByRole('button', { name: /Save verified report snapshot/i })
    expect(saveBtn).toBeDisabled()

    await user.click(screen.getByRole('checkbox', { name: /I have verified/i }))
    expect(saveBtn).toBeEnabled()
    await user.click(saveBtn)
    expect(screen.getByText(/Verified report history \(1\)/i)).toBeInTheDocument()
  })
})
