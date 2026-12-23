import { useQueryClient } from '@tanstack/react-query'
import { Suspense, useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useSearchParams } from 'react-router'
import { ExplainDrawer } from '../features/learn/ExplainDrawer'
import { LoginPage } from '../features/auth/LoginPage'
import { conceptsForPath } from '../features/learn/concepts'
import { api, refreshSession, SESSION_HINT } from '../shared/api/client'
import { usePreferences } from '../shared/store/preferences'
import { useSession, type Permission } from '../shared/store/session'
import { ErrorBoundary } from '../shared/ui/ErrorBoundary'
import { Loading } from '../shared/ui/States'
import { SimulatorPanel } from './SimulatorPanel'

// Menu as data: each item names the permission it needs
const menu: { to: string; label: string; permission?: Permission }[] = [
  { to: '/', label: 'Dashboard' },
  { to: '/materials', label: 'Materials' },
  { to: '/quotes/new', label: 'New quote', permission: 'quotes.write' },
  { to: '/quotes', label: 'Quotes' },
  { to: '/labs', label: 'Labs' },
  { to: '/ship', label: 'Build & ship' },
  { to: '/learn', label: 'Learning map' },
]

export function RootLayout() {
  const user = useSession((s) => s.user)
  const clear = useSession((s) => s.clear)
  const theme = usePreferences((s) => s.theme)
  const toggleTheme = usePreferences((s) => s.toggleTheme)
  const { pathname } = useLocation()
  const topic = useSearchParams()[0].get('topic') // set by "Start" on the Learning map
  const queryClient = useQueryClient()
  const [panel, setPanel] = useState<'explain' | 'sim' | null>(null)
  const [seenTopic, setSeenTopic] = useState<string | null>(null)
  const [restoring, setRestoring] = useState(() => !useSession.getState().user && !!localStorage.getItem(SESSION_HINT))

  // A new ?topic= opens the Explain panel (adjusted during render, no effect needed)
  if (topic !== seenTopic) {
    setSeenTopic(topic)
    if (topic) setPanel('explain')
  }

  // Restore the session after a page reload using the refresh token
  useEffect(() => {
    if (!localStorage.getItem(SESSION_HINT)) return
    void refreshSession().catch(() => false).finally(() => setRestoring(false))
  }, [])

  // However the session ended, the next user must not see the previous user's cached data
  useEffect(() => {
    if (!user) queryClient.removeQueries()
  }, [user, queryClient])

  // Sync an external system (the <html> element) with React state
  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  if (restoring) return <Loading label="Restoring your session…" />
  if (!user) return <LoginPage />

  const signOut = async () => {
    try {
      await api('/auth/logout', { method: 'POST' })
    } finally {
      localStorage.removeItem(SESSION_HINT)
      clear()
    }
  }
  const toggle = (next: 'explain' | 'sim') => setPanel((p) => (p === next ? null : next))

  return (
    <div className="shell">
      <header className="topbar">
        <strong>SteelDesk</strong>
        <nav aria-label="Main">
          {menu
            .filter((m) => !m.permission || user.permissions.includes(m.permission))
            .map((m) => <NavLink key={m.to} to={m.to} end>{m.label}</NavLink>)}
        </nav>
        <div className="row">
          <button aria-pressed={panel === 'explain'} className="primary" onClick={() => toggle('explain')}>
            Explain this screen ({conceptsForPath(pathname).length})
          </button>
          <button aria-pressed={panel === 'sim'} onClick={() => toggle('sim')}>API simulator</button>
          <button onClick={toggleTheme} aria-label="Toggle theme">{theme === 'light' ? '🌙' : '☀️'}</button>
          <button onClick={signOut}>Sign out ({user.role})</button>
        </div>
      </header>

      <div className={panel ? 'body with-panel' : 'body'}>
        <main>
          <ErrorBoundary key={pathname} fallback={(error, reset) => (
            <div className="state state-error" role="alert">
              <p>This screen crashed: {error.message}</p>
              <button onClick={reset}>Try again</button>{' '}
              <button onClick={() => window.location.reload()}>Reload app</button>
            </div>
          )}>
            <Suspense fallback={<Loading label="Loading screen…" />}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </main>
        {panel && (
          <aside className="panel">
            <button className="close" onClick={() => setPanel(null)} aria-label="Close panel">×</button>
            {panel === 'explain' ? <ExplainDrawer path={pathname} topic={topic} /> : <SimulatorPanel />}
          </aside>
        )}
      </div>
    </div>
  )
}
