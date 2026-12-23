import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { date, money } from '../../shared/lib/format'
import { useDebounce } from '../../shared/hooks/useDebounce'
import { DataTable, type Column } from '../../shared/ui/DataTable'
import { Empty, ErrorState, Loading } from '../../shared/ui/States'
import { useToast } from '../../shared/ui/Toast'
import { Can, useCan } from '../auth/useCan'
import { MaterialFormDialog } from './MaterialFormDialog'
import { useDeleteMaterial, useMaterials } from './queries'
import { categories, type Material, type SortKey } from './types'
import { useListParams } from './useListParams'

export function MaterialsPage() {
  const { params, update } = useListParams()
  const sort = params.get('sort') ?? 'code'
  const dir = params.get('dir') ?? 'asc'

  // #region search
  const urlSearch = params.get('search') ?? ''
  const [search, setSearch] = useState(urlSearch) // instant: local state
  const [seenUrlSearch, setSeenUrlSearch] = useState(urlSearch)
  const debounced = useDebounce(search, 300) // delayed: goes to the URL and the API

  // The URL changed from outside (Back button, menu click): the box follows it
  if (urlSearch !== seenUrlSearch) {
    setSeenUrlSearch(urlSearch)
    if (urlSearch !== search.trim()) setSearch(urlSearch)
  }

  useEffect(() => {
    // only once typing has settled, so a stale value never overwrites the URL
    if (debounced === search && debounced.trim() !== urlSearch) update({ search: debounced.trim() })
  }, [debounced, search, urlSearch, update])
  // #endregion search

  // Only the parameters the API knows: others (like ?topic=) must not change the cache key
  const apiParams = new URLSearchParams(
    [...params].filter(([key]) => ['search', 'category', 'sort', 'dir', 'page'].includes(key)),
  )
  const query = useMaterials(apiParams)
  // While loading, trust the URL (so fast "Next" clicks add up); afterwards trust the server,
  // which clamps bad or out-of-range pages
  const asked = Math.max(1, Math.trunc(Number(params.get('page'))) || 1)
  const page = !query.data || query.isPlaceholderData ? asked : query.data.page
  const remove = useDeleteMaterial()
  const toast = useToast()
  const canWrite = useCan('materials.write')
  const [editing, setEditing] = useState<Material | 'new' | null>(null)
  const closeDialog = useCallback(() => setEditing(null), []) // stable for Modal's effect

  const sortHeader = (key: SortKey, label: string) => (
    <button className="link" onClick={() => update({ sort: key, dir: sort === key && dir === 'asc' ? 'desc' : 'asc' })}>
      {label} {sort === key ? (dir === 'asc' ? '▲' : '▼') : ''}
    </button>
  )

  const columns: Column<Material>[] = [
    { key: 'code', header: sortHeader('code', 'Code'), cell: (m) => <Link to={`/materials/${m.id}`}>{m.code}</Link> },
    { key: 'name', header: sortHeader('name', 'Name'), cell: (m) => m.name },
    { key: 'category', header: 'Category', cell: (m) => <span className="chip">{m.category}</span> },
    { key: 'price', header: sortHeader('price', 'Price'), align: 'right', cell: (m) => `${money(m.price)} / ${m.unit}` },
    { key: 'stock', header: sortHeader('stock', 'Stock'), align: 'right', cell: (m) => m.stock },
    { key: 'updated', header: 'Updated', cell: (m) => date(m.updatedAt) },
    {
      key: 'actions',
      header: '',
      cell: (m) => (
        <div className="row">
          {canWrite && <button onClick={() => setEditing(m)} aria-label={`Edit ${m.code}`}>Edit</button>}
          <Can permission="materials.delete">
            <button
              aria-label={`Delete ${m.code}`}
              disabled={remove.isPending}
              onClick={() => confirm(`Delete ${m.code}?`) && remove.mutate(m.id, {
                onSuccess: () => toast(`${m.code} deleted`),
                onError: (error) => toast(error.message, 'error'),
              })}
            >
              Delete
            </button>
          </Can>
        </div>
      ),
    },
  ]

  const pages = query.data ? Math.max(1, Math.ceil(query.data.total / query.data.pageSize)) : 1

  return (
    <>
      <div className="page-head">
        <h1>Materials</h1>
        <Can permission="materials.write">
          <button className="primary" onClick={() => setEditing('new')}>Add material</button>
        </Can>
      </div>

      <div className="row filters">
        <input type="search" aria-label="Search materials" placeholder="Search code or name…"
          value={search} onChange={(e) => setSearch(e.target.value)} />
        <select aria-label="Category" value={params.get('category') ?? ''}
          onChange={(e) => update({ category: e.target.value })}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        {query.isFetching && !query.isPending && <span className="muted" role="status">Refreshing…</span>}
      </div>

      {/* A failed background refresh keeps the good data on screen */}
      {query.isError && query.data && <ErrorState error={query.error} onRetry={() => query.refetch()} />}

      {/* #region four-states */}
      {query.isPending ? (
        <Loading label="Loading materials…" />
      ) : !query.data ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : query.data.items.length === 0 ? (
        <Empty>No materials match. Clear the search or pick another category.</Empty>
      ) : (
        <DataTable rows={query.data.items} columns={columns} rowKey={(m) => m.id} dimmed={query.isPlaceholderData} />
      )}
      {/* #endregion four-states */}

      {query.data && (
        <div className="row end pager">
          <span className="muted">{query.data.total} results</span>
          <button disabled={page <= 1} onClick={() => update({ page: String(page - 1) })}>Previous</button>
          <span>Page {page} of {pages}</span>
          <button disabled={page >= pages} onClick={() => update({ page: String(page + 1) })}>Next</button>
        </div>
      )}

      {editing && <MaterialFormDialog material={editing === 'new' ? undefined : editing} onClose={closeDialog} />}
    </>
  )
}
