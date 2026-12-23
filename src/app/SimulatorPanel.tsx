import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { resetDb } from '../mocks/db'
import { simulation } from '../mocks/simulation'
import { useRequestLog } from '../shared/store/requestLog'

/** Controls for the fake server, plus a mini Network tab. */
export function SimulatorPanel() {
  const queryClient = useQueryClient()
  const { entries, clear } = useRequestLog()
  const [, redraw] = useState(0)

  const change = (patch: Partial<typeof simulation>) => {
    Object.assign(simulation, patch)
    redraw((n) => n + 1)
  }

  return (
    <div className="simulator">
      <h3>API simulator</h3>
      <label>
        Latency: {simulation.latencyMs} ms
        <input type="range" min={0} max={2500} step={100} value={simulation.latencyMs}
          onChange={(e) => change({ latencyMs: Number(e.target.value) })} />
      </label>
      <label><input type="checkbox" checked={simulation.failNext}
        onChange={(e) => change({ failNext: e.target.checked })} /> Fail ONE request (reads retry and recover)</label>
      <label><input type="checkbox" checked={simulation.serverDown}
        onChange={(e) => change({ serverDown: e.target.checked })} /> Server down (every request 500)</label>
      <label><input type="checkbox" checked={simulation.expireToken}
        onChange={(e) => change({ expireToken: e.target.checked })} /> Expire token on next request (401)</label>
      <label><input type="checkbox" checked={simulation.emptyList}
        onChange={(e) => change({ emptyList: e.target.checked })} /> Return an empty material list</label>
      <div className="row">
        <button onClick={() => queryClient.refetchQueries({ type: 'active' })}>Refetch screen</button>
        <button onClick={() => { resetDb(); void queryClient.invalidateQueries() }}>Reset data</button>
        <button onClick={clear}>Clear log</button>
      </div>
      <h3>Requests (newest first)</h3>
      {entries.length === 0 ? <p className="muted">No requests yet.</p> : (
        <ul className="log">
          {entries.map((e) => (
            <li key={e.id}>
              <span className={e.status < 400 ? 'ok' : 'bad'}>{e.status}</span> {e.method} {e.path}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
