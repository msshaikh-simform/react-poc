/* oxlint-disable react/refs -- render counters read a ref during render on purpose, to show how often React renders */
import { memo, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { onCLS, onINP, onLCP } from 'web-vitals'
import { Card } from '../../shared/ui/Card'
import { ErrorBoundary } from '../../shared/ui/ErrorBoundary'

function Lab({ title, question, children }: { title: string; question: string; children: ReactNode }) {
  return (
    <Card title={title}>
      <p className="muted">{question}</p>
      {children}
    </Card>
  )
}

export default function LabsPage() {
  return (
    <>
      <h1>Labs: break it, then fix it</h1>
      <p className="muted">Small experiments for ideas that a good business screen should never show broken.</p>
      <div className="grid two">
        <SnapshotLab />
        <MutationLab />
        <RefLab />
        <ClosureLab />
        <EffectLab />
        <RaceLab />
        <CallbackLab />
        <TypingLab />
        <XssLab />
        <CrashLab />
        <VitalsLab />
      </div>
    </>
  )
}

// #region lab-snapshot
function SnapshotLab() {
  const [count, setCount] = useState(0)
  const broken = () => { setCount(count + 1); setCount(count + 1); setCount(count + 1) } // +1
  const fixed = () => { setCount((c) => c + 1); setCount((c) => c + 1); setCount((c) => c + 1) } // +3
  return (
    <Lab title="State is a snapshot" question="Both buttons call setCount three times. Why do they differ?">
      <p className="big">{count}</p>
      <div className="row">
        <button onClick={broken}>Broken +3</button>
        <button onClick={fixed}>Fixed +3</button>
      </div>
    </Lab>
  )
}
// #endregion lab-snapshot

// #region lab-mutation
function MutationLab() {
  const [items, setItems] = useState<string[]>([])
  const [, forceRender] = useState(0)
  return (
    <Lab title="Never mutate state" question="push changes the array but React sees the same reference.">
      <p>Items: {items.join(', ') || 'none'}</p>
      <div className="row">
        <button onClick={() => { items.push('bolt'); setItems(items) }}>Mutate (no update)</button>
        <button onClick={() => setItems([...items, 'plate'])}>Copy (updates)</button>
        <button onClick={() => forceRender((n) => n + 1)}>Force render</button>
      </div>
    </Lab>
  )
}
// #endregion lab-mutation

// #region lab-ref
function RefLab() {
  const ref = useRef(0)
  const [state, setState] = useState(0)
  return (
    <Lab title="useRef vs useState" question="Click the ref button a few times, then the state button.">
      <p>Ref shown: {ref.current} · State: {state}</p>
      <div className="row">
        <button onClick={() => { ref.current += 1 }}>ref + 1 (no render)</button>
        <button onClick={() => setState((s) => s + 1)}>state + 1</button>
      </div>
    </Lab>
  )
}
// #endregion lab-ref

// #region lab-closure
function ClosureLab() {
  const [mode, setMode] = useState<'off' | 'stale' | 'fixed'>('off')
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (mode === 'off') return
    const id = setInterval(() => {
      if (mode === 'stale') setCount(count + 1) // "count" is frozen: bug
      else setCount((c) => c + 1)
    }, 500)
    return () => clearInterval(id)
    // count is deliberately missing from the list to show the stale closure
    // oxlint-disable-next-line react/exhaustive-deps
  }, [mode])

  return (
    <Lab title="Stale closure in a timer" question="The stale version gets stuck after one step.">
      <p className="big">{count}</p>
      <div className="row">
        <button onClick={() => { setCount(0); setMode('stale') }}>Start stale</button>
        <button onClick={() => { setCount(0); setMode('fixed') }}>Start fixed</button>
        <button onClick={() => setMode('off')}>Stop</button>
      </div>
    </Lab>
  )
}
// #endregion lab-closure

// #region lab-effect
function Listener({ topic, log }: { topic: string; log: (line: string) => void }) {
  useEffect(() => {
    log(`setup: subscribe ${topic}`)
    return () => log(`cleanup: unsubscribe ${topic}`)
  }, [topic, log])
  return <p>Listening to <b>{topic}</b></p>
}

function EffectLab() {
  const [lines, setLines] = useState<string[]>([])
  const [topic, setTopic] = useState('prices')
  const [mounted, setMounted] = useState(false)
  const log = useCallback((line: string) => setLines((l) => [...l.slice(-7), line]), [])
  return (
    <Lab title="Effect setup, dependencies, cleanup" question="Mount, change topic, unmount. Read the order.">
      <div className="row">
        <button onClick={() => setMounted((m) => !m)}>{mounted ? 'Unmount' : 'Mount'}</button>
        <button onClick={() => setTopic((t) => (t === 'prices' ? 'stock' : 'prices'))}>Change topic</button>
      </div>
      {mounted && <Listener topic={topic} log={log} />}
      <pre>{lines.join('\n') || 'nothing yet'}</pre>
    </Lab>
  )
}
// #endregion lab-effect

// #region lab-race
function fakeSearch(term: string, signal: AbortSignal) {
  const delay = term.length === 1 ? 1500 : 300 // short terms are slow
  return new Promise<string>((resolve, reject) => {
    const id = setTimeout(() => resolve(`results for "${term}"`), delay)
    signal.addEventListener('abort', () => { clearTimeout(id); reject(new Error('aborted')) })
  })
}

function RaceLab() {
  const [term, setTerm] = useState('')
  const [safe, setSafe] = useState(false)
  const [result, setResult] = useState('')

  useEffect(() => {
    if (!term) return
    const controller = new AbortController()
    fakeSearch(term, controller.signal).then(setResult).catch(() => {})
    return () => { if (safe) controller.abort() }
  }, [term, safe])

  return (
    <Lab title="Race condition" question='Type "ab" quickly. Without abort, the slow "a" wins.'>
      <label className="row">
        <input type="checkbox" checked={safe} onChange={(e) => setSafe(e.target.checked)} /> Abort stale requests
      </label>
      <input aria-label="Race search" value={term} onChange={(e) => setTerm(e.target.value)} />
      <p>Input: "{term}" · Screen shows: {result || '…'}</p>
    </Lab>
  )
}
// #endregion lab-race

// #region lab-callback
const Child = memo(function Child({ onPick }: { onPick: () => void }) {
  const renders = useRef(0)
  renders.current += 1
  return <button onClick={onPick}>memo child, renders: {renders.current}</button>
})

function CallbackLab() {
  const [n, setN] = useState(0)
  const [stable, setStable] = useState(false)
  const memoised = useCallback(() => {}, [])
  const fresh = () => {} // new function every render
  return (
    <Lab title="useCallback + memo" question="Re-render the parent with and without a stable function.">
      <label className="row">
        <input type="checkbox" checked={stable} onChange={(e) => setStable(e.target.checked)} /> Use useCallback
      </label>
      <div className="row">
        <button onClick={() => setN(n + 1)}>Re-render parent ({n})</button>
        <Child onPick={stable ? memoised : fresh} />
      </div>
    </Lab>
  )
}
// #endregion lab-callback

// #region lab-typing
const rows = Array.from({ length: 1500 }, (_, i) => `Part ${String(i).padStart(4, '0')}`)

/* oxlint-disable-next-line react/purity -- deliberately slow, this lab needs something to measure */
function SlowRow({ name }: { name: string }) {
  // oxlint-disable-next-line react/purity
  const start = performance.now()
  // oxlint-disable-next-line react/purity
  while (performance.now() - start < 0.15) { /* pretend each row is expensive to draw */ }
  return <li>{name}</li>
}

const HeavyList = memo(function HeavyList({ query }: { query: string }) {
  const visible = useMemo(() => rows.filter((r) => r.toLowerCase().includes(query.toLowerCase())), [query])
  return <ul className="scroll">{visible.map((r) => <SlowRow key={r} name={r} />)}</ul>
})

function TypingLab() {
  const [text, setText] = useState('')
  const [fixed, setFixed] = useState(false)
  const [ms, setMs] = useState<number | null>(null)
  const deferred = useDeferredValue(text) // input first, list later

  const type = (value: string) => {
    const start = performance.now()
    setText(value)
    requestAnimationFrame(() => setTimeout(() => setMs(Math.round(performance.now() - start))))
  }

  return (
    <Lab title="Typing lag: measure, then fix" question="Type and compare the milliseconds per keystroke. Measure before and after.">
      <label className="row">
        <input type="checkbox" checked={fixed} onChange={(e) => setFixed(e.target.checked)} /> Apply useDeferredValue + memo
      </label>
      <input aria-label="Filter parts" value={text} onChange={(e) => type(e.target.value)} />
      <p>Last keystroke to paint: <b>{ms ?? '–'} ms</b></p>
      <HeavyList query={fixed ? deferred : text} />
    </Lab>
  )
}
// #endregion lab-typing

// #region lab-xss
const hostile = `<img src=x onerror="this.replaceWith('⚠ injected code ran')">`

function XssLab() {
  const [unsafe, setUnsafe] = useState(false)
  return (
    <Lab title="XSS: why React escapes text" question="The same string, rendered two ways.">
      <label className="row">
        <input type="checkbox" checked={unsafe} onChange={(e) => setUnsafe(e.target.checked)} /> Use dangerouslySetInnerHTML
      </label>
      {unsafe ? <p dangerouslySetInnerHTML={{ __html: hostile }} /> : <p>{hostile}</p>}
    </Lab>
  )
}
// #endregion lab-xss

function Bomb(): never {
  throw new Error('Boom (on purpose)')
}

function CrashLab() {
  const [explode, setExplode] = useState(false)
  return (
    <Lab title="Error boundary" question="Only this card fails; the rest of the page keeps working.">
      <ErrorBoundary fallback={(error, reset) => (
        <div className="state state-error" role="alert">
          {error.message} <button onClick={() => { setExplode(false); reset() }}>Reset</button>
        </div>
      )}>
        {explode ? <Bomb /> : <button onClick={() => setExplode(true)}>Crash this card</button>}
      </ErrorBoundary>
    </Lab>
  )
}

// #region lab-vitals
// Registered once for the whole page: web-vitals has no "unsubscribe"
const measured: Record<string, number> = {}
const listeners = new Set<() => void>()
const record = (m: { name: string; value: number }) => {
  measured[m.name] = m.value
  listeners.forEach((notify) => notify())
}
onLCP(record, { reportAllChanges: true })
onINP(record, { reportAllChanges: true })
onCLS(record, { reportAllChanges: true })

function VitalsLab() {
  const [vitals, setVitals] = useState(() => ({ ...measured }))

  useEffect(() => {
    const notify = () => setVitals({ ...measured })
    listeners.add(notify)
    return () => { listeners.delete(notify) }
  }, [])

  return (
    <Lab title="Core Web Vitals (this tab)" question="Good: LCP ≤ 2500 ms, INP ≤ 200 ms, CLS ≤ 0.1. Click around to fill INP.">
      <ul>
        {['LCP', 'INP', 'CLS'].map((name) => (
          <li key={name}>{name}: {vitals[name] === undefined ? 'waiting' : vitals[name].toFixed(name === 'CLS' ? 3 : 0)}</li>
        ))}
      </ul>
    </Lab>
  )
}
// #endregion lab-vitals
