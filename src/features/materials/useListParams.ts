import { useCallback } from 'react'
import { useSearchParams } from 'react-router'

// #region url-state
// The URL is the state: shareable, survives refresh, works with Back/Forward
export function useListParams() {
  const [params, setParams] = useSearchParams()

  const update = useCallback(
    (changes: Record<string, string>) =>
      setParams(
        (previous) => {
          const next = new URLSearchParams(previous)
          for (const [key, value] of Object.entries(changes)) {
            if (value) next.set(key, value)
            else next.delete(key)
          }
          if (!('page' in changes)) next.delete('page') // new filter = back to page 1
          return next
        },
        { replace: true },
      ),
    [setParams],
  )

  return { params, update }
}
// #endregion url-state
