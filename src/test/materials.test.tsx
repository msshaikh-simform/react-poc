import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { MaterialsPage } from '../features/materials/MaterialsPage'
import { api } from '../shared/api/client'
import { useSession, type Session } from '../shared/store/session'
import { ToastProvider } from '../shared/ui/Toast'

async function renderAs(username: string) {
  useSession.getState().set(await api<Session>('/auth/login', { method: 'POST', body: JSON.stringify({ username }) }))
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <ToastProvider>
        <MemoryRouter><MaterialsPage /></MemoryRouter>
      </ToastProvider>
    </QueryClientProvider>,
  )
}

// Integration tests: behave like the user, assert what the user sees
describe('materials screen', () => {
  it('shows loading, then rows, then filters after typing', async () => {
    await renderAs('admin')
    expect(screen.getByRole('status').textContent).toContain('Loading')
    expect(await screen.findByText('AC-001')).toBeTruthy()

    await userEvent.type(screen.getByRole('searchbox'), 'zzz')
    expect(await screen.findByText(/No materials match/)).toBeTruthy()
  })

  it('shows validation messages on an empty form', async () => {
    await renderAs('admin')
    await userEvent.click(screen.getByRole('button', { name: 'Add material' }))
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByText(/Use 2 letters/)).toBeTruthy()
  })

  it('hides write actions from a viewer', async () => {
    await renderAs('viewer')
    await screen.findByText('AC-001')
    expect(screen.queryByRole('button', { name: 'Add material' })).toBeNull()
    expect(screen.queryByRole('button', { name: /Delete/ })).toBeNull()
  })
})
