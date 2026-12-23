import { useState } from 'react'
import { Link } from 'react-router'
import { usePreferences } from '../../shared/store/preferences'
import { Card } from '../../shared/ui/Card'
import { concepts, sessions, type Concept, type SessionId } from './concepts'
import { HowTo } from './HowTo'

const screenNames: Record<Concept['screen'], string> = {
  '/': 'Dashboard', '/materials': 'Materials', '/materials/1': 'Material detail', '/quotes/new': 'New quote',
  '/quotes': 'Quotes', '/labs': 'Labs', '/ship': 'Build & ship',
}

export function LearnPage() {
  const { done, resetProgress } = usePreferences()
  const learned = concepts.filter((c) => done.includes(c.id)).length

  return (
    <>
      <div className="page-head">
        <h1>Learning map</h1>
        <button onClick={resetProgress}>Reset progress</button>
      </div>
      <Card title="New here? Start like this">
        <ol>
          <li>Sign in as <b>Admin</b> (some steps need add, edit or delete).</li>
          <li>Below, point at <b>ⓘ</b> on any row to read its exact steps. Click it to keep them open.</li>
          <li>Press <b>Start</b>: the screen opens with that topic already expanded in the side panel.</li>
          <li>Do the steps, compare with "You should see", then tick "I understood this".</li>
        </ol>
        <progress value={learned} max={concepts.length} /> {learned} of {concepts.length} topics understood
      </Card>

      {(Object.keys(sessions) as SessionId[]).map((id) => (
        <Card key={id} title={sessions[id]}>
          <ul className="map">
            {concepts.filter((c) => c.session === id).map((c) => (
              <MapRow key={c.id} concept={c} done={done.includes(c.id)} />
            ))}
          </ul>
        </Card>
      ))}
    </>
  )
}

// Hover or keyboard focus previews the steps; a click pins them (needed on touch screens)
function MapRow({ concept, done }: { concept: Concept; done: boolean }) {
  const [pinned, setPinned] = useState(false)
  return (
    <li>
      <span>{done ? '✓' : '○'} {concept.title}</span>
      <span className="info">
        <button aria-label={`Steps for ${concept.title}`} aria-expanded={pinned} onClick={() => setPinned(!pinned)}>ⓘ</button>
        <Link to={`${concept.screen}?topic=${concept.id}`} aria-label={`Start ${concept.title}`}>
          Start on {screenNames[concept.screen]} →
        </Link>
      </span>
      <div className={pinned ? 'howto pinned' : 'howto'}>
        <p>{concept.what}</p>
        <HowTo concept={concept} />
      </div>
    </li>
  )
}
