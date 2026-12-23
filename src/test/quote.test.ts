import { describe, expect, it } from 'vitest'
import { quoteTotals } from '../features/quotes/quoteMath'
import { emptyQuote, quoteReducer } from '../features/quotes/quoteReducer'
import type { Material } from '../features/materials/types'

const plate: Material = { id: 1, code: 'PL-001', name: 'Plate', category: 'Plate', unit: 'lb', price: 2, stock: 10, updatedAt: '2026-01-01' }

describe('quote rules', () => {
  // #region aaa-test
  it('adds margin on top of material cost', () => {
    // Arrange
    const added = quoteReducer(emptyQuote, { type: 'add', material: plate })
    const quote = quoteReducer(added, { type: 'qty', materialId: 1, qty: 50 })

    // Act
    const totals = quoteTotals(quote.lines, 10)

    // Assert
    expect(totals).toEqual({ cost: 100, margin: 10, total: 110 })
  })
  // #endregion aaa-test

  it('does not add the same material twice and never mutates', () => {
    const once = quoteReducer(emptyQuote, { type: 'add', material: plate })
    expect(quoteReducer(once, { type: 'add', material: plate })).toBe(once)
    expect(emptyQuote.lines).toHaveLength(0)
  })
})
