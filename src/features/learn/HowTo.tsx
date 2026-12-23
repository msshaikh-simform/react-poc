import type { Concept } from './concepts'

/** The exact actions for one topic, and how to know they worked. */
export function HowTo({ concept }: { concept: Concept }) {
  return (
    <>
      <strong>Do this</strong>
      <ol>{concept.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      <p className="expect"><strong>You should see:</strong> {concept.expect}</p>
    </>
  )
}
