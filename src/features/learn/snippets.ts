// Every snippet is cut from the REAL source file, between "#region name" and "#endregion name"
const files = import.meta.glob(['/src/**/*.{ts,tsx}', '/index.html', '/Dockerfile', '/nginx.conf', '/CONTRIBUTING.md'], {
  query: '?raw',
  import: 'default',
}) as Record<string, () => Promise<string>>

export function extractRegion(source: string, region: string): string | null {
  const lines = source.split(/\r?\n/)
  const marker = (kind: string) => new RegExp(`#${kind} ${region}(?![\\w-])`)
  const start = lines.findIndex((l) => marker('region').test(l))
  const end = lines.findIndex((l) => marker('endregion').test(l))
  if (start < 0 || end <= start) return null

  const body = lines.slice(start + 1, end).filter((l) => !/#(end)?region /.test(l))
  const indent = Math.min(...body.filter((l) => l.trim()).map((l) => l.length - l.trimStart().length))
  return body.map((l) => l.slice(indent)).join('\n')
}

export async function loadSnippet(file: string, region: string): Promise<string> {
  const load = files[`/${file}`]
  const code = load ? extractRegion(await load(), region) : null
  if (code === null) throw new Error(`Snippet "${region}" not found in ${file}`)
  return code
}
