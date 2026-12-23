import { describe, expect, it } from 'vitest'
import { materialsApi } from '../features/materials/api'
import { concepts } from '../features/learn/concepts'
import { loadSnippet } from '../features/learn/snippets'
import { simulation } from '../mocks/simulation'
import { api } from '../shared/api/client'
import { useRequestLog } from '../shared/store/requestLog'
import { useSession, type Session } from '../shared/store/session'

const signIn = async (username: string) =>
  useSession.getState().set(await api<Session>('/auth/login', { method: 'POST', body: JSON.stringify({ username }) }))

const newBolt = { code: 'BT-001', name: 'Duplicate bolt', category: 'Bolt' as const, unit: 'each' as const, price: 1, stock: 1 }

describe('api client', () => {
  it('refreshes once when the token expires, then retries', async () => {
    await signIn('admin')
    useRequestLog.getState().clear()
    simulation.expireToken = true

    const page = await materialsApi.list(new URLSearchParams())

    expect(page.total).toBe(25)
    expect(useRequestLog.getState().entries.map((e) => e.status).reverse()).toEqual([401, 200, 200])
  })

  it('maps a duplicate code to a field error (409)', async () => {
    await signIn('admin')
    await expect(materialsApi.create(newBolt)).rejects.toMatchObject({ status: 409, fieldErrors: { code: [expect.any(String)] } })
  })

  it('refuses writes from a viewer (403)', async () => {
    await signIn('viewer')
    await expect(materialsApi.remove(1)).rejects.toMatchObject({ status: 403 })
  })
})

describe('explain snippets', () => {
  it.each(concepts)('$id points at real code', async ({ file, region }) => {
    const code = await loadSnippet(file, region)
    expect(code.trim().length).toBeGreaterThan(20)
  })

  it('has unique ids', () => {
    expect(new Set(concepts.map((c) => c.id)).size).toBe(concepts.length)
  })
})
