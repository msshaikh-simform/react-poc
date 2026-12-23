import { delay, http, HttpResponse, type HttpResponseResolver, type PathParams } from 'msw'
import { categories, materialSchema, type Category, type Material, type SortKey } from '../features/materials/types'
import { quoteTotals } from '../features/quotes/quoteMath'
import type { NewQuote, QuoteStatus } from '../features/quotes/types'
import type { Permission } from '../shared/store/session'
import { db, history, reloadDb, saveDb, users } from './db'
import { simulation } from './simulation'

// The "server side" of the refresh token. A real API would use an HttpOnly cookie.
const REFRESH_KEY = 'mock-server-refresh-session'
const tokenFor = (who: string) => `demo.${who}.${Date.now()}`
const problem = (status: number, title: string, errors?: Record<string, string[]>) =>
  HttpResponse.json({ status, title, errors }, { status })

type Resolver = HttpResponseResolver<PathParams>

/** Like ASP.NET middleware: latency, forced failures, authentication, authorization. */
function secured(resolver: Resolver, permission?: Permission): Resolver {
  return async (info) => {
    await delay(simulation.latencyMs)
    const who = info.request.headers.get('Authorization')?.split('.')[1]
    if (!who || !users[who]) return problem(401, 'Unauthorized')
    if (simulation.expireToken) {
      simulation.expireToken = false
      return problem(401, 'Token expired')
    }
    if (simulation.serverDown) return problem(500, 'Simulated server outage')
    if (simulation.failNext) {
      simulation.failNext = false
      return problem(500, 'Simulated server error')
    }
    if (permission && !users[who].permissions.includes(permission)) return problem(403, 'Forbidden')
    reloadDb() // another tab may have changed the data
    return resolver(info)
  }
}

const session = (who: string) => HttpResponse.json({ accessToken: tokenFor(who), user: users[who] })

/** ASP.NET-style ValidationProblemDetails */
function validate(body: unknown, id?: number) {
  const parsed = materialSchema.safeParse(body)
  if (!parsed.success) {
    const errors = Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), [i.message]]))
    return { response: problem(400, 'Validation failed', errors) }
  }
  if (db.materials.some((m) => m.code.toUpperCase() === parsed.data.code && m.id !== id)) {
    const message = `Code ${parsed.data.code} already exists.`
    return { response: problem(409, message, { code: [message] }) }
  }
  return { data: parsed.data }
}

const find = (id: unknown) => db.materials.find((m) => m.id === Number(id))

export const handlers = [
  http.post('*/api/auth/login', async ({ request }) => {
    await delay(simulation.latencyMs)
    const { username } = (await request.json()) as { username: string }
    if (!users[username]) return problem(401, 'Unknown demo user')
    localStorage.setItem(REFRESH_KEY, username)
    return session(username)
  }),
  http.post('*/api/auth/refresh', async () => {
    await delay(150)
    const who = localStorage.getItem(REFRESH_KEY)
    return who ? session(who) : problem(401, 'No session')
  }),
  http.post('*/api/auth/logout', () => {
    localStorage.removeItem(REFRESH_KEY)
    return new HttpResponse(null, { status: 204 })
  }),

  http.get('*/api/materials', secured(({ request }) => {
    // Never trust the query string: fall back to safe values
    const q = new URL(request.url).searchParams
    const search = (q.get('search') ?? '').trim().toLowerCase()
    const category = categories.includes(q.get('category') as Category) ? q.get('category') : null
    const sortable: SortKey[] = ['code', 'name', 'price', 'stock']
    const sort = sortable.find((key) => key === q.get('sort')) ?? 'code'
    const direction = q.get('dir') === 'desc' ? -1 : 1
    const pageSize = Math.min(100, Math.max(1, Math.trunc(Number(q.get('pageSize'))) || 8))

    const matches = (simulation.emptyList ? [] : db.materials)
      .filter((m) => !category || m.category === category)
      .filter((m) => `${m.code} ${m.name}`.toLowerCase().includes(search))
      .toSorted((a, b) => {
        const [x, y] = [a[sort], b[sort]]
        const order = typeof x === 'number' ? x - (y as number) : x.localeCompare(y as string)
        return (order || a.id - b.id) * direction
      })

    const lastPage = Math.max(1, Math.ceil(matches.length / pageSize))
    const page = Math.min(lastPage, Math.max(1, Math.trunc(Number(q.get('page'))) || 1))
    return HttpResponse.json({
      items: matches.slice((page - 1) * pageSize, page * pageSize),
      total: matches.length,
      page,
      pageSize,
    })
  })),
  http.get('*/api/materials/all', secured(() => HttpResponse.json(db.materials))),
  http.get('*/api/materials/:id', secured(({ params }) => {
    const m = find(params.id)
    return m ? HttpResponse.json(m) : problem(404, 'Material not found')
  })),
  http.get('*/api/materials/:id/history', secured(({ params }) => {
    const m = find(params.id)
    return m ? HttpResponse.json(history(m)) : problem(404, 'Material not found')
  })),
  http.get('*/api/materials/:id/notes', secured(({ params }) =>
    HttpResponse.json(db.notes[Number(params.id)] ?? []))),
  http.post('*/api/materials/:id/notes', secured(async ({ params, request }) => {
    const { text, author } = (await request.json()) as { text: string; author: string }
    if (!find(params.id)) return problem(404, 'Material not found')
    if (!text?.trim()) return problem(400, 'Note cannot be empty')
    if (text.trim().length > 500) return problem(400, 'A note can have at most 500 characters')
    const note = { id: Date.now(), text: text.trim(), author }
    const id = Number(params.id)
    db.notes[id] = [...(db.notes[id] ?? []), note]
    saveDb()
    return HttpResponse.json(note, { status: 201 })
  })),
  http.post('*/api/materials', secured(async ({ request }) => {
    const { data, response } = validate(await request.json())
    if (!data) return response
    const created: Material = { ...data, id: ++db.lastMaterialId, updatedAt: new Date().toISOString() }
    db.materials = [...db.materials, created]
    saveDb()
    return HttpResponse.json(created, { status: 201 })
  }, 'materials.write')),
  // #region concurrency
  http.put('*/api/materials/:id', secured(async ({ params, request }) => {
    const current = find(params.id)
    if (!current) return problem(404, 'This material was deleted by someone else.')
    // Optimistic concurrency, like a RowVersion column in EF Core
    if (request.headers.get('If-Match') !== current.updatedAt) {
      return problem(409, 'Someone else changed this material. Close the dialog and open it again.')
    }
    const { data, response } = validate(await request.json(), current.id)
    if (!data) return response
    const updated = { ...current, ...data, updatedAt: new Date().toISOString() }
    db.materials = db.materials.map((m) => (m.id === current.id ? updated : m))
    saveDb()
    return HttpResponse.json(updated)
  }, 'materials.write')),
  // #endregion concurrency
  http.delete('*/api/materials/:id', secured(({ params }) => {
    const current = find(params.id)
    if (!current) return problem(404, 'This material was already deleted.')
    db.materials = db.materials.filter((m) => m.id !== current.id)
    delete db.notes[current.id]
    saveDb()
    return new HttpResponse(null, { status: 204 })
  }, 'materials.delete')),

  http.get('*/api/quotes', secured(() => HttpResponse.json(db.quotes.toSorted((a, b) => b.id - a.id)))),
  http.post('*/api/quotes', secured(async ({ request }) => {
    const body = (await request.json()) as NewQuote
    const customer = body.customer?.trim()
    if (!customer || customer.length > 80) return problem(400, 'Customer name is required (at most 80 characters)')
    if (!body.lines?.length) return problem(400, 'A quote needs at least one line')
    if (body.lines.some((l) => !(l.qty > 0))) return problem(400, 'Every line needs a quantity above 0')
    if (!(body.marginPct >= 0 && body.marginPct <= 100)) return problem(400, 'Margin must be between 0 and 100')
    const missing = body.lines.find((l) => !find(l.materialId))
    if (missing) return problem(409, `${missing.code} is no longer in the catalog. Remove that line.`)
    const stale = body.lines.find((l) => find(l.materialId)!.price !== l.unitPrice)
    if (stale) return problem(409, `The price of ${stale.code} changed. Update the draft prices first.`)

    const id = Math.max(0, ...db.quotes.map((q) => q.id)) + 1
    const quote = {
      ...body, customer, id, number: `Q-${1039 + id}`, status: 'Draft' as const,
      total: quoteTotals(body.lines, body.marginPct).total, createdAt: new Date().toISOString(),
    }
    db.quotes = [...db.quotes, quote]
    saveDb()
    return HttpResponse.json(quote, { status: 201 })
  }, 'quotes.write')),
  http.patch('*/api/quotes/:id', secured(async ({ params, request }) => {
    const { status } = (await request.json()) as { status: QuoteStatus }
    if (!['Draft', 'Sent', 'Won', 'Lost'].includes(status)) return problem(400, 'Unknown status')
    if (!db.quotes.some((q) => q.id === Number(params.id))) return problem(404, 'Quote not found')
    db.quotes = db.quotes.map((q) => (q.id === Number(params.id) ? { ...q, status } : q))
    saveDb()
    return new HttpResponse(null, { status: 204 })
  }, 'quotes.write')),
]
