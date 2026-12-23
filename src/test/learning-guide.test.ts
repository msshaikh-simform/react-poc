import { expect, it } from 'vitest'
import { concepts, sessions, type SessionId } from '../features/learn/concepts'

// docs/LEARNING-GUIDE.md is generated from the same data as the app, so the two cannot disagree.
// After changing concepts.ts run:  npm run docs
function guide() {
  const parts = [
    '# Learning guide',
    '',
    'Every topic with its exact steps. Generated from `src/features/learn/concepts.ts`; do not edit by hand (`npm run docs`).',
    '',
    'Start the app, sign in as **Admin**, and use **Learning map > Start** to jump to any topic.',
  ]
  for (const id of Object.keys(sessions) as SessionId[]) {
    parts.push('', `## ${sessions[id]}`)
    for (const c of concepts.filter((x) => x.session === id)) {
      parts.push('', `### ${c.title}`, '', c.what, '', ...c.steps.map((s, i) => `${i + 1}. ${s}`), '',
        `**You should see:** ${c.expect}`, '', `Screen \`${c.screen}\` · Code [\`${c.file}\`](../${c.file}) (region \`${c.region}\`)`)
      if (c.dotnet) parts.push('', `.NET view: ${c.dotnet}`)
    }
  }
  // escape raw tags so GitHub shows them as text
  return parts.join('\n').replace(/DataTable<T>/g, 'DataTable&lt;T&gt;') + '\n'
}

it('docs/LEARNING-GUIDE.md matches the app', async () => {
  await expect(guide()).toMatchFileSnapshot('../../docs/LEARNING-GUIDE.md')
})
