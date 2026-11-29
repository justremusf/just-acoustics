// Offline check for the solution x space landing pages (lib/landingMatrix). Run: npm run check:matrix
// Needs no network: it applies every rule that does not need Sanity. The "real projects with a photo"
// rule is enforced at build time by matrixPageProblems() with live Sanity data.
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
// The lib files are TypeScript compiled as CommonJS by tsx, so read named exports through interop.
const unwrap = (mod) => (mod.MATRIX_PAGES || mod.structuralProblems ? mod : mod.default)
const { MATRIX_PAGES } = unwrap(await import('../lib/landingMatrix/pages.ts'))
const {
  MAX_SIMILARITY, containment, maxSimilarity, shingles, similarityText, structuralProblems, wordCount,
} = unwrap(await import('../lib/landingMatrix/guard.ts'))

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..')

// Copy of the six hand-written landers (every long string literal in their page.tsx), for overlap checks.
function landerCopy() {
  const out = []
  for (const dir of readdirSync(join(root, 'app/(site)'))) {
    let source
    try { source = readFileSync(join(root, 'app/(site)', dir, 'page.tsx'), 'utf8') } catch { continue }
    if (!source.includes('PaidSearchLandingPage')) continue
    const text = [...source.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)].map((m) => m[1]).filter((t) => t.length > 30).join(' ')
    out.push({ name: dir, shingles: shingles(text) })
  }
  return out
}

const failures = []
const landers = landerCopy()
const rows = []

for (const page of MATRIX_PAGES) {
  const problems = structuralProblems(page, MATRIX_PAGES)
  const mine = shingles(similarityText(page))
  let worstLander = { name: '-', score: 0 }
  for (const lander of landers) {
    const score = containment(mine, lander.shingles)
    if (score > worstLander.score) worstLander = { name: lander.name, score }
  }
  if (worstLander.score > MAX_SIMILARITY) {
    problems.push(`${Math.round(worstLander.score * 100)}% of the copy already appears on /${worstLander.name}`)
  }
  const other = maxSimilarity(page, MATRIX_PAGES)
  rows.push({
    slug: page.slug,
    status: page.status,
    words: wordCount(similarityText(page)),
    'max similarity': other ? `${Math.round(other.score * 100)}% (${other.slug})` : '-',
    'vs landers': `${Math.round(worstLander.score * 100)}% (${worstLander.name})`,
    problems: problems.length,
  })
  for (const problem of problems) failures.push(`${page.slug}: ${problem}`)
}

console.log(`Matrix pages: ${MATRIX_PAGES.length} (${MATRIX_PAGES.filter((p) => p.status === 'live').length} live)`)
if (rows.length) console.table(rows)

if (failures.length) {
  console.error(`\ncheck:matrix FAILED with ${failures.length} problem(s):`)
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exit(1)
}
console.log('check:matrix OK')
