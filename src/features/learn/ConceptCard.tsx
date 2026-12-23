import { useEffect, useRef } from 'react'
import { usePreferences } from '../../shared/store/preferences'
import { CodeSnippet } from './CodeSnippet'
import { sessions, type Concept } from './concepts'
import { HowTo } from './HowTo'

export function ConceptCard({ concept, focused }: { concept: Concept; focused?: boolean }) {
  const done = usePreferences((s) => s.done.includes(concept.id))
  const toggleDone = usePreferences((s) => s.toggleDone)
  const ref = useRef<HTMLDetailsElement>(null)

  // Arrived from the Learning map: open this topic and bring it into view
  useEffect(() => {
    if (!focused || !ref.current) return
    ref.current.open = true
    ref.current.scrollIntoView?.({ block: 'start' })
  }, [focused])

  return (
    <details ref={ref} className={done ? 'concept done' : 'concept'}>
      <summary>
        <span>{done ? '✓ ' : ''}{concept.title}</span>
        <small>{sessions[concept.session]}</small>
      </summary>
      <p>{concept.what}</p>
      <HowTo concept={concept} />
      {concept.dotnet && <p className="muted">.NET view: {concept.dotnet}</p>}
      <CodeSnippet file={concept.file} region={concept.region} />
      <label className="row">
        <input type="checkbox" checked={done} onChange={() => toggleDone(concept.id)} /> I understood this
      </label>
    </details>
  )
}
