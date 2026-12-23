import type { ReactNode } from 'react'

// #region composition
// Composition: the card owns the frame, the caller decides what goes inside (children)
interface CardProps {
  title?: ReactNode
  actions?: ReactNode
  children: ReactNode
}

export function Card({ title, actions, children }: CardProps) {
  return (
    <section className="card">
      {(title || actions) && (
        <header className="card-head">
          <h2>{title}</h2>
          {actions}
        </header>
      )}
      {children}
    </section>
  )
}
// #endregion composition
