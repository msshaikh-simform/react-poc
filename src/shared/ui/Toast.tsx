import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

type Tone = 'ok' | 'error'
interface Toast { id: number; text: string; tone: Tone }

// #region context
// Context: many far-apart components need "show a message"; no prop drilling
const ToastContext = createContext<((text: string, tone?: Tone) => void) | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const show = useCallback((text: string, tone: Tone = 'ok') => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t, { id, text, tone }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500)
  }, [])

  const list = useMemo(
    () => toasts.map((t) => <div key={t.id} className={`toast toast-${t.tone}`}>{t.text}</div>),
    [toasts],
  )

  return (
    <ToastContext value={show}>
      {children}
      <div className="toasts" aria-live="polite">{list}</div>
    </ToastContext>
  )
}

export function useToast() {
  const show = useContext(ToastContext)
  if (!show) throw new Error('useToast must be used inside <ToastProvider>')
  return show
}
// #endregion context
