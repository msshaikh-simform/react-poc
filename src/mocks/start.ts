import { getResponse } from 'msw'
import { handlers } from './handlers'

/**
 * Starts the fake server. Preferred: a Service Worker, so calls show in DevTools > Network.
 * A worker is not always there: some browsers block it (private mode, embedded views),
 * a hard reload skips it, and Chrome stops an idle one, which then forgets this tab.
 * The same handlers then answer from inside the page. The app code does not know the difference.
 */
export async function startMockServer(): Promise<void> {
  try {
    const { worker } = await import('./browser')
    await worker.start({ onUnhandledRequest: 'bypass', quiet: true })
  } catch (error) {
    console.warn('Service worker unavailable, using the in-page fake server.', error)
  }
  answerWhatTheWorkerMissed()
}

// #region mock-fallback
/** The web server has no API: it answers with the app's HTML page, or a bare 404/405. */
function missedByMock(res: Response): boolean {
  const type = res.headers.get('content-type') ?? ''
  return type.includes('text/html') || ((res.status === 404 || res.status === 405) && !type.includes('json'))
}

function answerWhatTheWorkerMissed() {
  const realFetch = window.fetch.bind(window)
  window.fetch = async (input, init) => {
    const request = new Request(input, init)
    const response = await realFetch(request.clone())
    if (!missedByMock(response)) return response

    const mocked = await getResponse(handlers, request)
    if (!mocked) return response // not an API call, e.g. a real page or file
    navigator.serviceWorker?.controller?.postMessage('MOCK_ACTIVATE') // ask the worker to take over again
    request.signal.throwIfAborted() // a cancelled call stays cancelled
    return mocked
  }
}
// #endregion mock-fallback
