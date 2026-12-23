import { readConfig } from '../../config/runtime'
import { useSession } from '../store/session'
import { useRequestLog } from '../store/requestLog'
import { ApiError, type ProblemDetails } from './errors'

// #region service-layer
async function send(path: string, init: RequestInit): Promise<Response> {
  const url = new URL(readConfig().API_BASE_URL + path, window.location.origin)
  const headers = new Headers(init.headers)
  const token = useSession.getState().accessToken
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (init.body) headers.set('Content-Type', 'application/json')

  const res = await fetch(url, { ...init, headers })
  useRequestLog.getState().add({ method: init.method ?? 'GET', path, status: res.status })
  return res
}
// #endregion service-layer

/** Set at sign-in. Without it there is nothing to restore, so we do not even ask. */
export const SESSION_HINT = 'steeldesk-signed-in'

// #region refresh-token
let refreshing: Promise<boolean> | null = null

/** Many calls can get 401 together; they all wait for ONE refresh. */
export function refreshSession(): Promise<boolean> {
  refreshing ??= (async () => {
    const res = await send('/auth/refresh', { method: 'POST' })
    if (!res.ok) {
      localStorage.removeItem(SESSION_HINT)
      useSession.getState().clear()
      return false
    }
    useSession.getState().set(await res.json())
    return true
  })().finally(() => { refreshing = null })
  return refreshing
}
// #endregion refresh-token

// #region api-client
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res = await send(path, init)

  // Expired access token: refresh silently, retry once
  if (res.status === 401 && !path.startsWith('/auth/') && (await refreshSession())) {
    res = await send(path, init)
  }

  // fetch only rejects on network failure, so ALWAYS check res.ok
  if (!res.ok) {
    const problem = (await res.json().catch(() => ({}))) as ProblemDetails
    throw new ApiError(res.status, problem)
  }
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T)
}
// #endregion api-client
