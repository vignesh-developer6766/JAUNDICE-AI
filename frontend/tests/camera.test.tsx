import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import CameraScreening from '../src/pages/CameraScreening'

describe('Camera Screening module', () => {
  it('displays all six regions, live camera control, and strict non-diagnostic disclaimer', () => {
    render(<CameraScreening />)
    expect(screen.getByRole('button', { name: /Eyes \(sclera\)/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Face/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Skin/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Palms/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Nails/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Tongue/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Start live camera/i })).toBeInTheDocument()
    expect(screen.getByText(/cannot rule out jaundice/i)).toBeInTheDocument()
    expect(screen.queryByText(/mg\/dL/i)).not.toBeInTheDocument()
  })
})
