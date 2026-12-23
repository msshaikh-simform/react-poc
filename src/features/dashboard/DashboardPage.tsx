import { useState } from 'react'
import { Link } from 'react-router'
import { groupBy, money, sum } from '../../shared/lib/format'
import { Card } from '../../shared/ui/Card'
import { ErrorState, Loading } from '../../shared/ui/States'
import { useCatalog } from '../materials/queries'
import { useQuotes } from '../quotes/api'
import { useExchangeRates } from './useExchangeRates'

const currencies = ['USD', 'INR', 'EUR', 'CAD', 'GBP']

export function DashboardPage() {
  const catalog = useCatalog()
  const quotes = useQuotes()
  const { state: rates, retry } = useExchangeRates()

  // #region lifting-state
  // The currency is needed by two cards, so it lives in their closest common parent
  const [currency, setCurrency] = useState('USD')
  const found = rates.status === 'success' ? rates.rates[currency] : undefined
  // never label an unconverted number with another currency
  const rate = found ?? 1
  const shown = found ? currency : 'USD'
  // #endregion lifting-state

  if (catalog.isPending || quotes.isPending) return <Loading />
  if (!catalog.data) return <ErrorState error={catalog.error!} onRetry={() => catalog.refetch()} />
  if (!quotes.data) return <ErrorState error={quotes.error!} onRetry={() => quotes.refetch()} />

  // #region derived-state
  // Computed during render from server data. No useState, no useEffect.
  const stockValue = sum(catalog.data, (m) => m.price * m.stock)
  const lowStock = catalog.data.filter((m) => m.stock < 150).toSorted((a, b) => a.stock - b.stock)
  const byCategory = Object.entries(groupBy(catalog.data, (m) => m.category)).map(
    ([category, items = []]) => ({ category, value: sum(items, (m) => m.price * m.stock) }),
  )
  const max = Math.max(...byCategory.map((c) => c.value), 1)
  const openValue = sum(quotes.data.filter((q) => q.status === 'Sent'), (q) => q.total)
  // #endregion derived-state

  return (
    <>
      <div className="page-head">
        <h1>Dashboard</h1>
        <label>
          Show money in{' '}
          <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
            {currencies.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
      </div>

      <div className="grid">
        <Stat label="Materials" value={String(catalog.data.length)} />
        <Stat label="Stock value" value={money(stockValue * rate, shown)} />
        <Stat label="Quotes waiting on customer" value={money(openValue * rate, shown)} />
        <Stat label="Low stock items" value={String(lowStock.length)} />
      </div>

      <div className="grid two">
        <Card title="Stock value by category">
          <ul className="bars">
            {byCategory.map(({ category, value }) => (
              <li key={category}>
                <span>{category}</span>
                <span className="bar"><i style={{ width: `${(value / max) * 100}%` }} /></span>
                <span>{money(value * rate, shown)}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Live exchange rates (public API)" actions={<button onClick={retry}>Refresh</button>}>
          {rates.status === 'loading' && <Loading label="Calling open.er-api.com…" />}
          {rates.status === 'error' && <ErrorState error={rates.error} onRetry={retry} />}
          {rates.status === 'success' && (
            <>
              <ul>{currencies.slice(1).map((c) => <li key={c}>1 USD = {rates.rates[c] ?? 'n/a'} {c}</li>)}</ul>
              <p className="muted">Updated {rates.updated}. Rates by exchangerate-api.com.</p>
            </>
          )}
        </Card>
      </div>

      <Card title="Low stock">
        {lowStock.length === 0 ? <p>Everything is stocked.</p> : (
          <ul>
            {lowStock.slice(0, 5).map((m) => (
              <li key={m.id}><Link to={`/materials/${m.id}`}>{m.code}</Link> {m.name}: {m.stock} {m.unit}</li>
            ))}
          </ul>
        )}
      </Card>
    </>
  )
}

// #region props
// Typed props: the parent owns the data, this component only displays it
function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card stat">
      <span className="muted">{label}</span>
      <strong>{value}</strong>
    </div>
  )
}
// #endregion props
