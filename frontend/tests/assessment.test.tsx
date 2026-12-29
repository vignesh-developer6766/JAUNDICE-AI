import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import AssessmentForm from '../src/pages/Assessment'
import { api } from '../src/api'

vi.mock('../src/api', () => ({ api: { post: vi.fn() } }))

function renderForm(onResult = vi.fn()) {
  render(<MemoryRouter initialEntries={['/assessment']}><Routes>
    <Route path="/assessment" element={<AssessmentForm onResult={onResult} />} />
    <Route path="/assessment/result" element={<h1>Result route</h1>} />
  </Routes></MemoryRouter>)
  return onResult
}

describe('assessment form', () => {
  it('requires all fields before submitting', async () => {
    const user = userEvent.setup()
    renderForm()
    await user.click(screen.getByRole('button', { name: /submit assessment/i }))
    expect(api.post).not.toHaveBeenCalled()
    expect(screen.getByLabelText('Age (years)')).toBeRequired()
  })

  it('submits inputs and navigates to the result', async () => {
    const user = userEvent.setup()
    const result = { model_version: 'test', contributions: [] }
    vi.mocked(api.post).mockResolvedValueOnce({ data: result })
    const onResult = renderForm()
    for (const input of screen.getAllByRole('spinbutton')) await user.type(input, '1')
    await user.selectOptions(screen.getByLabelText('Gender (dataset category)'), 'Female')
    await user.click(screen.getByRole('button', { name: /submit assessment/i }))
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Result route' })).toBeInTheDocument())
    expect(onResult).toHaveBeenCalledWith(result)
    expect(api.post).toHaveBeenCalledWith('/predictions', expect.objectContaining({ age: 1, gender: 'Female' }), expect.any(Object))
  })

  it('shows an error when the API fails', async () => {
    const user = userEvent.setup()
    vi.mocked(api.post).mockRejectedValueOnce(new Error('offline'))
    renderForm()
    for (const input of screen.getAllByRole('spinbutton')) await user.type(input, '1')
    await user.selectOptions(screen.getByLabelText('Gender (dataset category)'), 'Male')
    await user.click(screen.getByRole('button', { name: /submit assessment/i }))
    expect(await screen.findByRole('status')).toHaveTextContent('could not be submitted')
  })

  it('disables submission while the request is pending', async () => {
    const user = userEvent.setup()
    vi.mocked(api.post).mockReturnValueOnce(new Promise(() => {}))
    renderForm()
    for (const input of screen.getAllByRole('spinbutton')) await user.type(input, '1')
    await user.selectOptions(screen.getByLabelText('Gender (dataset category)'), 'Female')
    await user.click(screen.getByRole('button', { name: 'Submit assessment' }))
    expect(screen.getByRole('button', { name: 'Submitting…' })).toBeDisabled()
  })
})
