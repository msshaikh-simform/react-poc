import { useState } from 'react'
import { Link } from 'react-router'
import { readConfig } from '../../config/runtime'
import { Card } from '../../shared/ui/Card'

const differences = [
  ['Files', 'Source modules served one by one', 'Bundled, minified, hashed'],
  ['React checks', 'Warnings, StrictMode double effects', 'Removed'],
  ['Speed', 'Slower, has hot reload', 'Fast, small'],
  ['Server', 'Vite dev server (can proxy)', 'Any static host; CORS matters'],
  ['Errors', 'Full overlay', 'Minified: you need your own error states'],
]

const questions = [
  'Can I explain every line?',
  'Does it match the ticket, and only the ticket?',
  'Did it actually run?',
  'What did it NOT change?',
  'Did it add a dependency? Is it real and needed?',
  'What about the edge cases: empty, error, slow, no permission?',
  'Is this the simplest fix?',
]

const failures = [
  ['Blank screen after deploy', 'API address missing', 'Open the site with config.js edited'],
  ['404 on refresh', 'No SPA fallback', 'Refresh a deep link before release'],
  ['Users see the old version', 'index.html cached', 'Check Cache-Control headers'],
  ['"It is faster now"', 'Nothing was measured', 'Ask for before and after numbers'],
  ['Unrequested change', 'Scope drift', 'Read the diff'],
  ['Unknown package', 'Wrong or risky dependency', 'Verify on npm and official docs'],
]

export default function ShipPage() {
  const config = readConfig()
  const [headers, setHeaders] = useState<string[]>([])
  const [ticks, setTicks] = useState<boolean[]>(questions.map(() => false))

  const checkHeaders = async () => {
    const script = document.querySelector<HTMLScriptElement>('script[type="module"][src]')?.src
    const urls = ['/index.html', '/config.js', ...(script ? [new URL(script).pathname] : [])]
    setHeaders(await Promise.all(urls.map(async (url) => {
      try {
        const res = await fetch(url, { method: 'HEAD' })
        return `${url}  →  ${res.headers.get('cache-control') ?? '(no header)'}`
      } catch {
        return `${url}  →  could not be reached`
      }
    })))
  }

  let missingMessage = ''
  try { readConfig({}) } catch (error) { missingMessage = (error as Error).message }

  return (
    <>
      <h1>Build &amp; ship</h1>

      <div className="grid two">
        <Card title="This running copy">
          <dl>
            <dt>Build mode</dt><dd><span className="chip">{import.meta.env.PROD ? 'production' : 'development'}</span></dd>
            <dt>Environment (config.js)</dt><dd>{config.ENVIRONMENT}</dd>
            <dt>API base URL</dt><dd>{config.API_BASE_URL}</dd>
          </dl>
          <p>If API_BASE_URL were missing, the app would show:</p>
          <div className="state state-error">{missingMessage}</div>
        </Card>

        <Card title="Deploy checks" actions={<button onClick={checkHeaders}>Check headers</button>}>
          <pre>{headers.join('\n') || 'Press "Check headers".'}</pre>
          <p>Deep link: open <Link to="/materials/3">/materials/3</Link>, then press F5.</p>
          <pre>{'npm run build\nnpm run preview'}</pre>
        </Card>
      </div>

      <Card title="Development vs production">
        <table>
          <thead><tr><th>Topic</th><th>npm run dev</th><th>npm run build</th></tr></thead>
          <tbody>{differences.map((row) => <tr key={row[0]}>{row.map((c) => <td key={c}>{c}</td>)}</tr>)}</tbody>
        </table>
      </Card>

      <Card title="Team workflow">
        <ol className="flow">
          <li><b>Define</b><span>You write acceptance criteria and every state</span></li>
          <li><b>Plan</b><span>Agree the approach before coding</span></li>
          <li><b>Code</b><span>Follow the style of an existing file</span></li>
          <li><b>Verify</b><span>Run it, measure it</span></li>
          <li><b>Review</b><span>You own every line</span></li>
        </ol>
        <p><b>Example ticket (requirement → component):</b></p>
        <pre>{'In MaterialsPage, show a "Low" warning chip when stock < 150.\nReuse the .chip style. No new dependency.\nDone when: npm run check passes and the chip shows for a low item.'}</pre>
      </Card>

      <div className="grid two">
        <Card title={`Before you merge (${ticks.filter(Boolean).length}/7)`}>
          {questions.map((q, i) => (
            <label key={q} className="row">
              <input type="checkbox" checked={ticks[i]}
                onChange={() => setTicks((t) => t.map((v, j) => (j === i ? !v : v)))} /> {q}
            </label>
          ))}
          {ticks.every(Boolean) && <p className="ok">Ready to merge. You own it.</p>}
          <p className="muted">Never paste secrets or customer data into a ticket, chat or commit.</p>
        </Card>

        <Card title="What goes wrong and how to catch it">
          <table>
            <thead><tr><th>Symptom</th><th>Cause</th><th>Catch it</th></tr></thead>
            <tbody>{failures.map((row) => <tr key={row[0]}>{row.map((c) => <td key={c}>{c}</td>)}</tr>)}</tbody>
          </table>
        </Card>
      </div>
    </>
  )
}
