import type { ReactNode } from 'react'

// #region generics
// Generic component: T is inferred from rows, so columns are type-checked
export interface Column<T> {
  key: string
  header: ReactNode
  cell: (row: T) => ReactNode
  align?: 'right'
}

interface DataTableProps<T> {
  rows: T[]
  columns: Column<T>[]
  rowKey: (row: T) => string | number
  dimmed?: boolean
}

export function DataTable<T>({ rows, columns, rowKey, dimmed }: DataTableProps<T>) {
  return (
    <div className="table-wrap">
      <table className={dimmed ? 'dimmed' : undefined}>
        <thead>
          <tr>{columns.map((c) => <th key={c.key} className={c.align}>{c.header}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map((c) => <td key={c.key} className={c.align}>{c.cell(row)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
// #endregion generics
