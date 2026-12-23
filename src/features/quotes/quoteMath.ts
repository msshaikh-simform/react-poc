import type { QuoteLine } from './types'

// #region pure-functions
// Money is added in whole cents, so the lines, cost, margin and total always agree
const cents = (amount: number) => Math.round((amount + Number.EPSILON) * 100)

export const lineAmount = (line: QuoteLine) => cents(line.unitPrice * line.qty) / 100

// Pure functions: same input, same output. Easy to unit test.
export function quoteTotals(lines: QuoteLine[], marginPct: number) {
  const cost = lines.reduce((total, line) => total + cents(line.unitPrice * line.qty), 0)
  const margin = Math.round((cost * marginPct) / 100)
  return { cost: cost / 100, margin: margin / 100, total: (cost + margin) / 100 }
}
// #endregion pure-functions
