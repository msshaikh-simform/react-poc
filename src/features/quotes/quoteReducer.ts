import type { Material } from '../materials/types'
import type { NewQuote } from './types'

export const emptyQuote: NewQuote = { customer: '', marginPct: 18, lines: [] }

/** No negatives or NaN; pieces are whole numbers, weight and volume allow 2 decimals */
function cleanQty(qty: number, unit: string) {
  const safe = Number.isFinite(qty) ? Math.min(1_000_000, Math.max(0, qty)) : 0
  return unit === 'each' ? Math.floor(safe) : Math.round(safe * 100) / 100
}

// #region reducer
// Discriminated union: TypeScript knows which fields each action has
export type QuoteAction =
  | { type: 'customer'; value: string }
  | { type: 'margin'; value: number }
  | { type: 'add'; material: Material }
  | { type: 'qty'; materialId: number; qty: number }
  | { type: 'remove'; materialId: number }
  | { type: 'reprice'; catalog: Material[] }
  | { type: 'reset' }

export function quoteReducer(state: NewQuote, action: QuoteAction): NewQuote {
  switch (action.type) {
    case 'customer':
      return { ...state, customer: action.value }
    case 'margin':
      return { ...state, marginPct: Math.min(100, Math.max(0, action.value)) }
    case 'add': {
      const { id, code, name, unit, price } = action.material // destructuring
      if (state.lines.some((l) => l.materialId === id)) return state
      return { ...state, lines: [...state.lines, { materialId: id, code, name, unit, unitPrice: price, qty: 1 }] }
    }
    case 'qty':
      return {
        ...state, // never mutate: copy every level you touch
        lines: state.lines.map((l) => (l.materialId === action.materialId ? { ...l, qty: cleanQty(action.qty, l.unit) } : l)),
      }
    case 'reprice':
      return {
        ...state,
        lines: state.lines.map((l) => {
          const current = action.catalog.find((m) => m.id === l.materialId)
          return current ? { ...l, code: current.code, name: current.name, unit: current.unit, unitPrice: current.price } : l
        }),
      }
    case 'remove':
      return { ...state, lines: state.lines.filter((l) => l.materialId !== action.materialId) }
    case 'reset':
      return emptyQuote
  }
}
// #endregion reducer
