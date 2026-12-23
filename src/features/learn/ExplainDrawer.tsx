import { Link } from 'react-router'
import { ConceptCard } from './ConceptCard'
import { conceptsForPath } from './concepts'

export function ExplainDrawer({ path, topic }: { path: string; topic: string | null }) {
  const list = conceptsForPath(path)
  return (
    <div>
      <h3>On this screen</h3>
      {list.length === 0
        ? <p>Nothing to explain here. See the <Link to="/learn">learning map</Link>.</p>
        : <p className="muted">Open a topic, do its steps on the screen, then look at the code if you want.</p>}
      {list.map((c) => <ConceptCard key={c.id} concept={c} focused={c.id === topic} />)}
    </div>
  )
}
