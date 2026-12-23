import { useState } from 'react'
import { useLocation } from 'react-router'
import { date, money } from '../../shared/lib/format'
import { DataTable } from '../../shared/ui/DataTable'
import { Empty, ErrorState, Loading } from '../../shared/ui/States'
import { useToast } from '../../shared/ui/Toast'
import { useCan } from '../auth/useCan'
import { useQuotes, useSetStatus } from './api'
import type { QuoteStatus } from './types'

const statuses: QuoteStatus[] = ['Draft', 'Sent', 'Won', 'Lost']

export function QuotesPage() {
  const quotes = useQuotes()
  const setStatus = useSetStatus()
  const toast = useToast()
  const canWrite = useCan('quotes.write')
  const highlight = (useLocation().state as { highlight?: number } | null)?.highlight
  const [filter, setFilter] = useState<QuoteStatus | 'All'>('All')

  if (quotes.isPending) return <Loading />
  if (!quotes.data) return <ErrorState error={quotes.error!} onRetry={() => quotes.refetch()} />

  const rows = quotes.data.filter((q) => filter === 'All' || q.status === filter)

  return (
    <>
      <div className="page-head">
        <h1>Quotes</h1>
        <div className="row" role="group" aria-label="Filter by status">
          {(['All', ...statuses] as const).map((s) => (
            <button key={s} aria-pressed={filter === s} onClick={() => setFilter(s)}>{s}</button>
          ))}
        </div>
      </div>
      {rows.length === 0 ? <Empty>No quotes with this status.</Empty> : (
        <DataTable
          rows={rows}
          rowKey={(q) => q.id}
          columns={[
            { key: 'number', header: 'Number', cell: (q) => <>{q.number} {q.id === highlight && <span className="chip">new</span>}</> },
            { key: 'customer', header: 'Customer', cell: (q) => q.customer },
            { key: 'date', header: 'Created', cell: (q) => date(q.createdAt) },
            { key: 'total', header: 'Total', align: 'right', cell: (q) => money(q.total) },
            {
              key: 'status',
              header: 'Status',
              cell: (q) => canWrite ? (
                <select aria-label={`Status of ${q.number}`} value={q.status}
                  onChange={(e) => setStatus.mutate(
                    { id: q.id, status: e.target.value as QuoteStatus },
                    { onError: (error) => toast(`Rolled back: ${error.message}`, 'error') },
                  )}>
                  {statuses.map((s) => <option key={s}>{s}</option>)}
                </select>
              ) : <span className="chip">{q.status}</span>,
            },
          ]}
        />
      )}
    </>
  )
}
