import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { JauviLogo } from '../src/components/brand/JauviLogo'
import { ModeProvider, useExperienceMode } from '../src/context/ModeContext'

function ModeHarness() {
  const { mode, toggleMode } = useExperienceMode()
  return (
    <div>
      <span data-testid="mode">{mode}</span>
      <button type="button" onClick={toggleMode}>Switch mode</button>
    </div>
  )
}

describe('JAUVI HEALTH brand foundation', () => {
  it('renders full logo with brand name and tagline', () => {
    render(<JauviLogo variant="full" theme="dark" />)
    expect(screen.getByText('JAUVI HEALTH')).toBeInTheDocument()
    expect(screen.getByText('See the Signs. Understand the Risk. Take Action.')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /JAUVI HEALTH/i })).toBeInTheDocument()
  })

  it('toggles between simple and professional experience modes', async () => {
    const user = userEvent.setup()
    render(<ModeProvider><ModeHarness /></ModeProvider>)
    expect(screen.getByTestId('mode')).toHaveTextContent('simple')
    await user.click(screen.getByRole('button', { name: 'Switch mode' }))
    expect(screen.getByTestId('mode')).toHaveTextContent('professional')
  })
})
