import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { ContributionResult } from '../src/pages/Assessment'
import type { Explanation } from '../src/api'

it('renders signed contributions and explains the output', () => {
  const result: Explanation = {
    model_version: 'test', predicted_class: 'non-patient', classification_probability: 0.4,
    threshold: 0.5, base_value: 0.5, output_space: 'positive-class probability',
    contributions: [{ feature: 'age', value: -0.12 }, { feature: 'albumin', value: 0.02 }],
  }
  render(<ContributionResult result={result} />)
  expect(screen.getByText(/Liver-patient class probability 40.0%/)).toBeInTheDocument()
  expect(screen.getByText('-12.0 pp')).toBeInTheDocument()
  expect(screen.getByText('+2.0 pp')).toBeInTheDocument()
  expect(screen.getByText(/does not estimate personal mortality/)).toBeInTheDocument()
})
