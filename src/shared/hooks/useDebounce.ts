import { useEffect, useState } from 'react'

// #region debounce
export function useDebounce<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delayMs)
    return () => clearTimeout(id) // cleanup cancels the previous timer
  }, [value, delayMs])

  return debounced
}
// #endregion debounce
