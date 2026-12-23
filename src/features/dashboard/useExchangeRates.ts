import { useCallback, useEffect, useState } from 'react'
import { readConfig } from '../../config/runtime'

// #region union-state
// Discriminated union: impossible states (loading AND error) cannot be written
type RatesState =
  | { status: 'loading' }
  | { status: 'success'; rates: Record<string, number>; updated: string }
  | { status: 'error'; error: Error }
// #endregion union-state

// #region effect-fetch
// Hand-written fetch in an effect, calling a real public API (open.er-api.com)
export function useExchangeRates() {
  const [state, setState] = useState<RatesState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      try {
        const url = readConfig().RATES_URL
        if (!url) throw new Error('RATES_URL is not set in config.js')
        // cancel on unmount OR after 8 seconds
        const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(8000)])
        const res = await fetch(url, { signal })
        if (!res.ok) throw new Error(`Rates service answered ${res.status}`)
        const body = await res.json()
        if (!body?.rates) throw new Error('Rates service sent an unexpected answer')
        setState({ status: 'success', rates: body.rates, updated: body.time_last_update_utc })
      } catch (error) {
        if (controller.signal.aborted) return // cancelled is not failed
        setState({ status: 'error', error: error as Error })
      }
    }
    void load()

    return () => controller.abort() // cleanup
  }, [attempt])

  const retry = useCallback(() => {
    setState({ status: 'loading' })
    setAttempt((a) => a + 1) // updater function
  }, [])

  return { state, retry }
}
// #endregion effect-fetch
