import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useActionState, useOptimistic } from 'react'
import { Link, NavLink, Outlet, useNavigate, useOutletContext, useParams } from 'react-router'
import { date, money } from '../../shared/lib/format'
import { useSession } from '../../shared/store/session'
import { Card } from '../../shared/ui/Card'
import { Empty, ErrorState, Loading } from '../../shared/ui/States'
import { materialsApi } from './api'
import { materialKeys, materialQuery } from './queries'
import type { Material, Note } from './types'

// #region nested-routes
export function MaterialLayout() {
  const { materialId } = useParams() // always a string: convert and validate
  const navigate = useNavigate()
  const query = useQuery(materialQuery(Number(materialId)))

  if (query.isPending) return <Loading />
  if (query.isError) return <ErrorState error={query.error} onRetry={() => query.refetch()} />
  const material = query.data

  return (
    <>
      <button className="link" onClick={() => navigate(-1)}>← Back</button>
      <h1>{material.code} · {material.name}</h1>
      <nav className="tabs">
        <NavLink to="." end>Overview</NavLink>
        <NavLink to="history">Price history</NavLink>
        <NavLink to="notes">Notes</NavLink>
      </nav>
      <Outlet context={material} />
    </>
  )
}
// #endregion nested-routes

export function OverviewTab() {
  const m = useOutletContext<Material>()
  return (
    <Card title="Overview">
      <dl>
        <dt>Category</dt><dd>{m.category}</dd>
        <dt>Price</dt><dd>{money(m.price)} per {m.unit}</dd>
        <dt>Stock</dt><dd>{m.stock} {m.unit}</dd>
        <dt>Updated</dt><dd>{date(m.updatedAt)}</dd>
      </dl>
      <p><Link to="/materials">All materials</Link></p>
    </Card>
  )
}

export function HistoryTab() {
  const m = useOutletContext<Material>()
  // #region dependent-query
  const history = useQuery({
    queryKey: [...materialKeys.detail(m.id), 'history'],
    queryFn: ({ signal }) => materialsApi.history(m.id, signal),
    staleTime: Infinity, // past prices never change
  })
  // #endregion dependent-query

  if (history.isPending) return <Loading />
  if (history.isError) return <ErrorState error={history.error} onRetry={() => history.refetch()} />
  const max = Math.max(...history.data.map((p) => p.price))

  return (
    <Card title="Last 6 months">
      <ul className="bars">
        {history.data.map((p) => (
          <li key={p.date}>
            <span>{date(p.date)}</span>
            <span className="bar"><i style={{ width: `${(p.price / max) * 100}%` }} /></span>
            <span>{money(p.price)}</span>
          </li>
        ))}
      </ul>
    </Card>
  )
}

export function NotesTab() {
  const m = useOutletContext<Material>()
  const author = useSession((s) => s.user?.name ?? 'unknown')
  const queryClient = useQueryClient()
  const key = [...materialKeys.detail(m.id), 'notes']
  const notes = useQuery({ queryKey: key, queryFn: ({ signal }) => materialsApi.notes(m.id, signal) })
  const add = useMutation({
    mutationFn: (text: string) => materialsApi.addNote(m.id, text, author),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  })

  // #region react19-actions
  // React 19: the form calls an action; React tracks pending, result and the optimistic item
  const [optimistic, addOptimistic] = useOptimistic<Note[], string>(
    notes.data ?? [],
    (list, text) => [...list, { id: -1, text, author: `${author} (sending…)` }],
  )
  const [result, submit, pending] = useActionState(async (_previous: { error: string; draft: string }, form: FormData) => {
    const text = String(form.get('note'))
    addOptimistic(text) // shows immediately
    try {
      await add.mutateAsync(text)
      return { error: '', draft: '' }
    } catch (e) {
      // optimistic item disappears by itself; keep what was typed
      return { error: (e as Error).message, draft: text }
    }
  }, { error: '', draft: '' })
  // #endregion react19-actions

  return (
    <Card title="Notes">
      {notes.isPending ? <Loading /> : optimistic.length === 0 ? <Empty>No notes yet.</Empty> : (
        <ul>{optimistic.map((n) => <li key={n.id}>{n.text} <span className="muted">by {n.author}</span></li>)}</ul>
      )}
      <form action={submit} className="row">
        <input name="note" aria-label="New note" placeholder="Try <img src=x onerror=alert(1)>"
          maxLength={500} defaultValue={result.draft} readOnly={pending} required />
        <button className="primary" disabled={pending}>Add note</button>
      </form>
      {result.error && <p className="field-error" role="alert">{result.error}</p>}
    </Card>
  )
}
