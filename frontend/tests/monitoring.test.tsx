import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Monitoring from '../src/pages/Monitoring'

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
if (!('ResizeObserver' in globalThis)) {
  (globalThis as unknown as { ResizeObserver: typeof ResizeObserverStub }).ResizeObserver = ResizeObserverStub
}

describe('Patient Monitoring module (Module 7)', () => {
  it('adds a lab reading to the timeline and triggers an abnormal-value review alert', async () => {
    const user = userEvent.setup()
    render(<Monitoring />)

    await user.type(screen.getByLabelText(/^Date$/i), '2026-12-28')
    await user.type(screen.getByLabelText(/Total Bilirubin/i), '2.4')
    await user.type(screen.getByLabelText(/Direct Bilirubin/i), '0.6')
    await user.type(screen.getByLabelText(/ALT/i), '72')
    await user.type(screen.getByLabelText(/AST/i), '55')
    await user.type(screen.getByLabelText(/Albumin/i), '3.8')
    await user.click(screen.getByRole('button', { name: /Add to timeline/i }))

    expect(screen.getByText(/Patient health timeline \(1\)/i)).toBeInTheDocument()
    expect(screen.getByText(/above typical adult reference range/i)).toBeInTheDocument()
    expect(screen.getByText(/never independently recommend or prescribe treatment/i)).toBeInTheDocument()
  })
})
