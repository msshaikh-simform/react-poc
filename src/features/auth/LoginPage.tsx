import { useMutation } from '@tanstack/react-query'
import { api, SESSION_HINT } from '../../shared/api/client'
import { useSession, type Session } from '../../shared/store/session'

export function LoginPage() {
  const setSession = useSession((s) => s.set)
  const login = useMutation({
    mutationFn: (username: string) =>
      api<Session>('/auth/login', { method: 'POST', body: JSON.stringify({ username }) }),
    onSuccess: (session) => {
      localStorage.setItem(SESSION_HINT, 'yes')
      setSession(session)
    },
  })

  return (
    <main className="login">
      <div className="card">
        <h1>SteelDesk</h1>
        <p>Material prices and pole quotes. A React + TypeScript learning POC with fake data.</p>
        <p>Pick a demo role (no password):</p>
        <div className="row">
          <button className="primary" disabled={login.isPending} onClick={() => login.mutate('admin')}>
            Sign in as Admin
          </button>
          <button disabled={login.isPending} onClick={() => login.mutate('viewer')}>
            Sign in as Viewer
          </button>
        </div>
        {login.isPending && <p role="status">Signing in…</p>}
        {login.isError && <p className="field-error" role="alert">{login.error.message}</p>}
        <p className="muted">Admin can add, edit, delete and quote. Viewer can only read.</p>
      </div>
    </main>
  )
}
