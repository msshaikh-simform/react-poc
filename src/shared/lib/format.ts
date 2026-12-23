export const money = (value: number, currency = 'USD') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(value)

export const date = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(iso))

// #region js-arrays
/** Generic groupBy: reduce + computed keys + spread */
export function groupBy<T, K extends string>(items: readonly T[], keyOf: (item: T) => K) {
  return items.reduce<Partial<Record<K, T[]>>>((groups, item) => {
    const key = keyOf(item)
    return { ...groups, [key]: [...(groups[key] ?? []), item] }
  }, {})
}

export const sum = <T>(items: readonly T[], valueOf: (item: T) => number) =>
  items.reduce((total, item) => total + valueOf(item), 0)
// #endregion js-arrays
