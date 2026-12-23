import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { loadSnippet } from './snippets'

/** Collapsed by default. The code is downloaded only when opened. */
export function CodeSnippet({ file, region }: { file: string; region: string }) {
  const [open, setOpen] = useState(false)
  const snippet = useQuery({
    queryKey: ['snippet', file, region],
    queryFn: () => loadSnippet(file, region),
    enabled: open,
    staleTime: Infinity,
  })

  return (
    <div className="snippet">
      <button className="link" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? '▾ Hide code' : '▸ Show code'}
      </button>
      {open && (
        <>
          <div className="snippet-head">
            <code>{file}</code>
            {snippet.data && <button onClick={() => navigator.clipboard.writeText(snippet.data)}>Copy</button>}
          </div>
          <pre><code>{snippet.data ?? snippet.error?.message ?? 'Loading…'}</code></pre>
        </>
      )}
    </div>
  )
}
