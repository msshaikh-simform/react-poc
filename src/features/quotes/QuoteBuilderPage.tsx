/* oxlint-disable react/refs -- render counters read a ref during render on purpose, to show how often React renders */
import { memo, useCallback, useEffect, useMemo, useReducer, useRef, type Dispatch } from 'react'
import { useNavigate } from 'react-router'
import { money } from '../../shared/lib/format'
import { Card } from '../../shared/ui/Card'
import { Empty, ErrorState, Loading } from '../../shared/ui/States'
import { useToast } from '../../shared/ui/Toast'
import { useCatalog } from '../materials/queries'
import { useCreateQuote } from './api'
import { lineAmount, quoteTotals } from './quoteMath'
import { emptyQuote, quoteReducer, type QuoteAction } from './quoteReducer'
import type { NewQuote, QuoteLine } from './types'

const DRAFT_KEY = 'steeldesk-draft'
function loadDraft(): NewQuote {
  try {
    const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? 'null') as NewQuote | null
    return draft && Array.isArray(draft.lines) ? draft : emptyQuote
  } catch {
    return emptyQuote // damaged storage must not crash the screen
  }
}

export function QuoteBuilderPage() {
  // #region use-reducer
  // Third argument = lazy initial state: reads storage only on the first render
  const [quote, dispatch] = useReducer(quoteReducer, undefined, loadDraft)
  // #endregion use-reducer
  const catalog = useCatalog()
  const create = useCreateQuote()
  const toast = useToast()
  const navigate = useNavigate()
  const customerRef = useRef<HTMLInputElement>(null)

  // #region effect-sync
  // Effect = keep an outside system (localStorage) in step with state
  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(quote))
  }, [quote])
  // #endregion effect-sync

  // #region use-memo
  const totals = useMemo(() => quoteTotals(quote.lines, quote.marginPct), [quote.lines, quote.marginPct])
  // #endregion use-memo

  // A draft can be older than the catalog: find deleted materials and changed prices
  const current = new Map(catalog.data?.map((m) => [m.id, m]))
  const removed = catalog.data ? quote.lines.filter((l) => !current.has(l.materialId)) : []
  const repriced = quote.lines.filter((l) => current.has(l.materialId) && current.get(l.materialId)!.price !== l.unitPrice)
  const blocked = removed.length > 0 || repriced.length > 0 || quote.lines.some((l) => l.qty <= 0)

  const save = useCallback(() => {
    if (!quote.customer.trim()) {
      toast('Enter a customer name', 'error')
      customerRef.current?.focus() // useRef: reach the DOM node
      return
    }
    create.mutate(quote, {
      onSuccess: (saved) => {
        localStorage.removeItem(DRAFT_KEY)
        toast(`${saved.number} saved`)
        dispatch({ type: 'reset' })
        navigate('/quotes', { state: { highlight: saved.id } })
      },
      onError: (error) => toast(error.message, 'error'),
    })
  }, [quote, create, toast, navigate])

  return (
    <>
      <div className="page-head">
        <h1>New quote</h1>
        <button onClick={() => dispatch({ type: 'reset' })}>Clear draft</button>
      </div>
      <div className="grid two">
        <Card title="1. Customer and materials">
          <label className="field">
            Customer
            <input ref={customerRef} maxLength={80} value={quote.customer} placeholder="Customer name"
              onChange={(e) => dispatch({ type: 'customer', value: e.target.value })} />
          </label>
          {catalog.isPending ? <Loading /> : catalog.isError ? (
            <ErrorState error={catalog.error} onRetry={() => catalog.refetch()} />
          ) : (
            <label className="field">
              Add material
              <select value="" onChange={(e) => {
                const material = catalog.data.find((m) => m.id === Number(e.target.value))
                if (material) dispatch({ type: 'add', material })
              }}>
                <option value="">Choose…</option>
                {catalog.data.map((m) => <option key={m.id} value={m.id}>{m.code} {m.name}</option>)}
              </select>
            </label>
          )}
          <label className="field">
            Margin %: {quote.marginPct}
            <input type="range" min={0} max={60} value={quote.marginPct}
              onChange={(e) => dispatch({ type: 'margin', value: Number(e.target.value) })} />
          </label>
        </Card>

        <Card title="2. Summary">
          <dl>
            <dt>Material cost</dt><dd>{money(totals.cost)}</dd>
            <dt>Margin</dt><dd>{money(totals.margin)}</dd>
            <dt>Total</dt><dd><strong>{money(totals.total)}</strong></dd>
          </dl>
          {removed.length > 0 && (
            <p className="field-error" role="alert">No longer in the catalog: {removed.map((l) => l.code).join(', ')}. Remove those lines.</p>
          )}
          {repriced.length > 0 && (
            <p className="field-error" role="alert">
              Price changed: {repriced.map((l) => l.code).join(', ')}.{' '}
              <button onClick={() => dispatch({ type: 'reprice', catalog: catalog.data! })}>Use current prices</button>
            </p>
          )}
          {quote.lines.some((l) => l.qty <= 0) && <p className="muted">Every line needs a quantity above 0.</p>}
          <button className="primary" disabled={quote.lines.length === 0 || blocked || create.isPending} onClick={save}>
            {create.isPending ? 'Saving…' : 'Save quote'}
          </button>
        </Card>
      </div>

      <Card title="3. Lines">
        {quote.lines.length === 0 ? <Empty>No lines yet. Add a material above.</Empty> : (
          <ul className="lines">
            {quote.lines.map((line) => <LineRow key={line.materialId} line={line} dispatch={dispatch} />)}
          </ul>
        )}
      </Card>
    </>
  )
}

// #region memo-row
// memo: a row re-renders only when ITS line changes. dispatch never changes identity.
const LineRow = memo(function LineRow({ line, dispatch }: { line: QuoteLine; dispatch: Dispatch<QuoteAction> }) {
  const renders = useRef(0)
  renders.current += 1 // for learning only: shows how often this row rendered
  return (
    <li>
      <span>{line.code} {line.name}</span>
      <input type="number" min={0} aria-label={`Quantity for ${line.code}`} value={line.qty || ''}
        onChange={(e) => dispatch({ type: 'qty', materialId: line.materialId, qty: Number(e.target.value) })} />
      <span>{line.unit} × {money(line.unitPrice)}</span>
      <strong>{money(lineAmount(line))}</strong>
      <span className="chip">renders: {renders.current}</span>
      <button onClick={() => dispatch({ type: 'remove', materialId: line.materialId })}>Remove</button>
    </li>
  )
})
// #endregion memo-row
