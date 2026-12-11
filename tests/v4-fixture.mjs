// A throwaway SCHEMA-4 mine for the property suites (0.12.0) — built the way init, gather and
// map leave one: the templates (version 4), the three state files init creates, materials written in
// gather's shape, and every card written by ONE `truth apply` change (card, evidence, history, change
// log — never by hand). The suites that pinned 0.11's fragment answers on v3 mines were moved onto
// this; the v3 shapes they needed are migration fixtures now (migrate-properties). Nothing is created
// under the repository.
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

export const REPO = join(dirname(fileURLToPath(import.meta.url)), '..')
export const sha = b => createHash('sha256').update(b).digest('hex')
export const today = (() => { const d = new Date(); const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}` })()
const temps = []
process.on('exit', () => { for (const t of temps) { try { rmSync(t, { recursive: true, force: true }) } catch {} } })
export const track = p => { temps.push(p); return p }

export function material (id, body, extra = {}) {
  const f = { id, title: `자료 ${id}`, origin: 'file', role: '회의록', topics: '[시험]', format: 'md', source_path: `inbox/${id}.md`, added: '2026-11-17', status: 'converted', summary: '시험 자료', ...extra }
  return '---\n' + Object.entries(f).filter(([, v]) => v !== null && v !== undefined).map(([k, v]) => `${k}: ${v}`).join('\n') + '\n---\n' + body
}
export function wd (root, ...args) {
  const r = spawnSync('node', [join(wd.bin ?? root, '.weavedoc', 'bin', 'weavedoc.mjs'), ...args], { cwd: wd.cwd ?? root, encoding: 'utf8', env: { ...process.env, ...(wd.env ?? {}) } })
  return { rc: r.status, out: (r.stdout ?? '') + (r.stderr ?? ''), stdout: r.stdout ?? '' }
}
export const wdj = (root, ...args) => { const r = wd(root, ...args); let j = null; try { j = JSON.parse(r.stdout) } catch {} return { ...r, j } }
export const lib = async (root, mod) => import(pathToFileURL(join(root, '.weavedoc', 'bin', 'lib', mod)).href)
export const tmpFile = (root, name, text) => { const p = join(root, '..', `${name}-${Math.random().toString(36).slice(2)}`); writeFileSync(p, text); temps.push(p); return p }
export const catalog = (root, mats) => writeFileSync(join(root, 'catalog.md'), ['| id | title | role | origin | status |', '|---|---|---|---|---|', ...Object.entries(mats).map(([id, m]) => `| ${id} | 자료 ${id} | 회의록 | file | ${m.extra?.status ?? 'converted'} |`)].join('\n') + '\n')

// makeMine({ m001: { body, extra } }, { t001: { claim, source, quote, location?, tags?, more?: [{ material, quote, location?, role? }], meaning? } })
// The cards' ids must be below the allocator's next truth id (50); they are written in one change.
export function makeMine (mats, cards = {}, { at = null, authority = null, required = [], coverage = null, apply = true } = {}) {
  const root = at ?? mkdtempSync(join(tmpdir(), 'wd-v4-'))
  if (at) mkdirSync(at, { recursive: true })
  temps.push(root)
  cpSync(join(REPO, '.weavedoc'), join(root, '.weavedoc'), { recursive: true, filter: s => !s.endsWith('mine.lock') })
  let cfg = readFileSync(join(REPO, '.weavedoc', 'templates', 'config.yaml'), 'utf8')
  if (authority) cfg = cfg.replace(/^authority: [a-z]+/m, `authority: ${authority}`)
  writeFileSync(join(root, '.weavedoc', 'config.yaml'), cfg)
  mkdirSync(join(root, '.weavedoc-state'))
  writeFileSync(join(root, '.weavedoc-state', 'conflicts.json'), JSON.stringify({ version: 1, open: [] }, null, 2) + '\n')
  writeFileSync(join(root, '.weavedoc-state', 'id-sequences.json'), JSON.stringify({ version: 1, next: { conflict: 1, material: 20, truth: 50 } }, null, 2) + '\n')
  writeFileSync(join(root, '.weavedoc-state', 'currency-review.json'), JSON.stringify({ version: 1, pending: [] }, null, 2) + '\n')
  for (const d of ['inbox', 'materials', 'truths', 'documents']) { mkdirSync(join(root, d)); writeFileSync(join(root, d, '.gitkeep'), '') }
  writeFileSync(join(root, 'project.md'), `---\nversion: 4\nlanguage: ko\nroles: [회의록]\n${required.length ? `required_tags: [${required.join(', ')}]\n` : ''}---\n시험 원천.\n`)
  for (const [id, { body, extra }] of Object.entries(mats)) { mkdirSync(join(root, 'materials', id)); writeFileSync(join(root, 'materials', id, 'converted.md'), material(id, body, extra)) }
  catalog(root, mats)
  if (coverage !== null) writeFileSync(join(root, 'truths', 'coverage.md'), coverage)
  const ops = Object.entries(cards).map(([id, c]) => ({
    op: 'put', truth: id, expect: 'absent',
    card: { claim: c.claim, tags: c.tags ?? ['시험'], ...(c.meaning ?? {}) },
    evidence: [{ role: 'primary', material: c.source, location: c.location ?? '§', quote: c.quote }, ...(c.more ?? []).map(e => ({ role: e.role ?? 'corroborating', material: e.material, location: e.location ?? '§', quote: e.quote }))]
  }))
  if (ops.length && apply) {
    const r = wd(root, 'truth', 'apply', tmpFile(root, 'mk.json', JSON.stringify({ key: `fixture:${Object.keys(cards).join(',')}`, reason: 'fixture', ops })))
    if (r.rc !== 0) throw new Error(`fixture truth apply failed: ${r.out}`)
  }
  wd(root, 'reindex')
  return root
}
// the unit digest a verification row binds (card + evidence), through the runtime's own function
export async function unitOf (root, id) {
  const tm = await lib(root, 'truth-model.mjs'); const mm = await lib(root, 'mine.mjs')
  return tm.unitDigestV4(mm.openMine(join(root, '.weavedoc', 'bin'), root), id)
}
export const LEDGER_HEADER = '# machine-owned verification ledger — append-only; LAST row per id wins. Written by `weavedoc attest`.\n# id\tsha256\tverdict\tround\tstandard\tdate\n'
export const ledgerRow = (id, dg, word = 'verified') => `${id}\t${dg}\t${word}\t1\tone-pass\t${today}\n`
export const verifyMd = (adj, { status = 'passed', round = 1 } = {}) => `---\nstatus: ${status}\nround: ${round}\nverified_at: ${today}\n---\n\n## Verified units\n\n## Human queue\n- (없음)\n\n## Adjudications\n${adj}`
