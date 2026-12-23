import { useId, type ReactNode } from 'react'

interface FieldProps {
  label: string
  error?: string
  children: (props: { id: string; 'aria-invalid': boolean; 'aria-describedby'?: string }) => ReactNode
}

// #region a11y
// useId links label, input and error message so screen readers announce them together
export function Field({ label, error, children }: FieldProps) {
  const id = useId()
  const errorId = `${id}-error`
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children({ id, 'aria-invalid': !!error, 'aria-describedby': error ? errorId : undefined })}
      {error && <span id={errorId} className="field-error">{error}</span>}
    </div>
  )
}
// #endregion a11y
