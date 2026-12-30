import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ReliabilityScorecard } from '../src/components/ReliabilityScorecard'
import ResearchFairness from '../src/pages/ResearchFairness'

describe('JAUVI Reliability Scorecard & Research/Fairness (Module 9)', () => {
  it('marks incomplete inputs as Inconclusive and disclaims medical risk score', () => {
    render(
      <ReliabilityScorecard
        imageQuality="Poor"
        lightingWarning={true}
        labFieldsPresent={2}
        labFieldsTotal={11}
        profileComplete={false}
        validationStatus="Research / Unvalidated"
      />,
    )
    expect(screen.getByText(/NOT a medical risk score/i)).toBeInTheDocument()
    expect(screen.getByText(/Status: Inconclusive/i)).toBeInTheDocument()
    expect(screen.getByText(/Only 2 of 11 laboratory markers/i)).toBeInTheDocument()
  })

  it('renders all ten research & fairness dimensions with link to preserved Portal', () => {
    render(<MemoryRouter><ResearchFairness /></MemoryRouter>)
    expect(screen.getByText(/Skin-pigmentation fairness/i)).toBeInTheDocument()
    expect(screen.getByText(/Cross-device consistency/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Healthcare Portal/i })).toHaveAttribute('href', '/portal')
  })
})
