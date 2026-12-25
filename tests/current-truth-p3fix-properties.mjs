// Schema 4, P3 fix (Codex P3 review, docs/design/current-truth-p3-review-2026-11-17.md) — the
// counterexamples, pinned before the fix, on throwaway v4 mines built through truth apply:
//   R1  the config and schema are inputs of every answer: an authority changed mid-read is read again,
//       a change on every read refuses, and a list cursor from before the change is refused
//   R2  k counts ELIGIBLE facts in the semantic lane too: no pre-cut hides the first eligible match
//   R3  the human search and pull carry the judged pairs: the tighter side of a bind, the other side
//       of a record (and whether it may be used), a scoped pair's scope
//   R4  a verify.md that exists but cannot be read leaves no answer standing on a lost condition — every
//       reader refuses; a verify.md that truly does not exist is a normal mine
//   R5  a material no card cites and no coverage record names is material cleanup debt on every list
//       (its tag range is unknown), apart from the cards' own evidence-review debt
//   R6  conflict references cut from a list page are reachable to the end through `list --conflicts`
//   R7  a plan's section notes are read from the live Markdown only (never a fenced example), and a
//       control field written twice in one note is a problem, not a silent first pick
//   R11 a correction reviewed in two batches: each batch is its own change; the saved file retried
//       is a no-op
//   R12 a cleanup decision line closes its item only when it IS a decision (not "left open", not a
//       fenced example, not a malformed line); the latest line for an item wins
//   R13 a recorded key is never reused for a new change: retag A→B→A→B (same day and next day) and a
//       documents-only retag are independent changes, the history parses, an immediate retry is a no-op
//   R8  a pair awaiting a re-judgment is read and judged whatever its cards' verification (verified, carried,
//       mixed with owed cards, whole and swept): scope names it apart from V, readset writes the judge's input
//       (currency.jsonl: the review whole, each card's evidence), an applies built from it alone lands and
//       closes the review, the next readset ends; an unreadable ledger refuses
//   R9  an unsettled current value judged `ask` keeps both sides out of the answers (synthetic flow);
//       the verify text narrows record (a text check — the runtime proves no meaning)
//   R10 the close attests the live, read cards: the pre-judgment list is refused whole and named as
//       deleted; the list minus the deleted attests (whole and swept, to `nothing in scope`)
//   R12 (residual) the latest record of an item decides even when it is no valid decision; an unclosed
//       comment hiding it leaves the item unknown, a closed comment or fence changes nothing
// Every refusal checks the whole tree unchanged where the command could write. Totals at the end.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { appendFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..')
let cases = 0; let groups = 0
const failed = []
const check = (cond, msg, input = '') => {
  cases++
  if (process.env.WD_PROP_COLLECT && !cond) { failed.push(`${msg}\n  INPUT=${JSON.stringify(input).slice(0, 700)}`); return }
  assert.ok(cond, `${msg}\nINPUT=${typeof input === 'string' ? input : JSON.stringify(input).slice(0, 2000)}`)
}
const sha = b => createHash('sha256').update(b).digest('hex')
const today = (() => { const d = new Date(); const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}` })()
const temps = []
process.on('exit', () => { for (const t of temps) { try { rmSync(t, { recursive: true, force: true }) } catch {} } })
function wd (root, ...args) {
  const r = spawnSync('node', [join(root, '.weavedoc', 'bin', 'weavedoc.mjs'), ...args], { cwd: root, encoding: 'utf8' })
  return { rc: r.status, out: (r.stdout ?? '') + (r.stderr ?? ''), stdout: r.stdout ?? '' }
}
const wdj = (root, ...args) => { const r = wd(root, ...args); let j = null; try { j = JSON.parse(r.stdout) } catch {} return { ...r, j } }
const lib = async (root, mod) => import(pathToFileURL(join(root, '.weavedoc', 'bin', 'lib', mod)).href)
let nf = 0
const file = (root, text) => { const p = join(root, '..', `p3f-${process.pid}-${nf++}`); writeFileSync(p, text); temps.push(p); return p }
const material = (id, body, extra = {}) => '---\n' + Object.entries({ id, title: `자료 ${id}`, origin: 'file', role: '회의록', topics: '[시험]', format: 'md', source_path: `inbox/${id}.md`, added: '2026-11-17', status: 'converted', summary: '시험 자료', ...extra }).map(([k, v]) => `${k}: ${v}`).join('\n') + '\n---\n' + body
const BODY = '# 계약\n\n## 납기\n\n배송은 영업일 기준 14일 이내다.\n\n배송은 영업일 기준 7일 이내다.\n\n## 대금\n\n대금은 계약 후 30일 안에 지급한다.\n\n## 발언\n\n담당자는 기한이 없다고 말했다.\n'
function makeMine ({ authority = 'standard', mats = { m001: BODY }, required = [] } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'wd-p3f-'))
  temps.push(root)
  cpSync(join(REPO, '.weavedoc'), join(root, '.weavedoc'), { recursive: true, filter: s => !s.endsWith('mine.lock') })
  writeFileSync(join(root, '.weavedoc', 'config.yaml'), readFileSync(join(REPO, '.weavedoc', 'templates', 'config.yaml'), 'utf8').replace(/^version: 3/m, 'version: 4').replace(/^authority: [a-z]+/m, `authority: ${authority}`))
  mkdirSync(join(root, '.weavedoc-state'))
  writeFileSync(join(root, '.weavedoc-state', 'conflicts.json'), '{\n  "version": 1,\n  "open": []\n}\n')
  writeFileSync(join(root, '.weavedoc-state', 'id-sequences.json'), JSON.stringify({ version: 1, next: { conflict: 1, material: 10, truth: 1 } }, null, 2) + '\n')
  writeFileSync(join(root, '.weavedoc-state', 'currency-review.json'), '{\n  "version": 1,\n  "pending": []\n}\n')
  for (const d of ['inbox', 'materials', 'truths', 'documents']) mkdirSync(join(root, d))
  writeFileSync(join(root, 'project.md'), `---\nversion: 4\nlanguage: ko\nroles: [회의록]\n${required.length ? `required_tags: [${required.join(', ')}]\n` : ''}---\n시험 원천.\n`)
  const rows = ['| id | title | role | origin | status |', '|---|---|---|---|---|']
  for (const [id, body] of Object.entries(mats)) { mkdirSync(join(root, 'materials', id)); writeFileSync(join(root, 'materials', id, 'converted.md'), Array.isArray(body) ? material(id, body[0], body[1]) : material(id, body)); rows.push(`| ${id} | 자료 ${id} | 회의록 | file | converted |`) }
  writeFileSync(join(root, 'catalog.md'), rows.join('\n') + '\n')
  return root
}
const alloc = root => /t[0-9]{3,}/.exec(wd(root, 'alloc', 'truth').out)[0]
const apply = (root, obj) => wd(root, 'truth', 'apply', file(root, JSON.stringify(obj)))
const newCard = (root, claim, q, tags = ['일정'], mid = 'm001') => { const t = alloc(root); const r = apply(root, { key: `user:${t}:create`, reason: '시험', ops: [{ op: 'put', truth: t, expect: 'absent', card: { claim, tags }, evidence: [{ role: 'primary', material: mid, location: '§', quote: q }] }] }); assert.equal(r.rc, 0, r.out); return t }
const unit = root => async id => (await lib(root, 'truth-model.mjs')).unitDigestV4((await lib(root, 'mine.mjs')).openMine(join(root, '.weavedoc', 'bin'), root), id)
const mineOf = async root => (await lib(root, 'mine.mjs')).openMine(join(root, '.weavedoc', 'bin'), root)
const tree = root => {
  const out = []
  const walk = d => { for (const n of readdirSync(join(root, d), { withFileTypes: true })) { const p = d ? `${d}/${n.name}` : n.name; if (p === '.weavedoc' || n.name.endsWith('.lock')) continue; if (n.isDirectory()) { out.push(`${p}/`); walk(p) } else out.push(`${p} ${sha(readFileSync(join(root, p)))}`) } }
  walk('')
  return out.sort().join('\n')
}
const LEDGER_HEADER = '# machine-owned verification ledger — append-only; LAST row per id wins. Written by `weavedoc attest`.\n# id\tsha256\tverdict\tround\tstandard\tdate\n'
const verifyMd = extra => `---\nstatus: in-progress\nround: 1\nverified_at: ${today}\n---\n\n## Verified units\n\n## Human queue\n- (없음)\n\n## Adjudications\n${extra}`
const L14 = '배송은 영업일 기준 14일 이내다.'; const L7 = '배송은 영업일 기준 7일 이내다.'; const LPAY = '대금은 계약 후 30일 안에 지급한다.'; const LSAY = '담당자는 기한이 없다고 말했다.'

// ---- R1. config and schema are inputs of the answer -------------------------------------------------------
{
  groups++
  const root = makeMine()
  const t = newCard(root, '배송은 영업일 기준 14일 이내다', L14)
  const C = await lib(root, 'current-truth.mjs'); const m = await mineOf(root)
  const cf = join(root, '.weavedoc', 'config.yaml'); const cb = readFileSync(cf, 'utf8')
  const toStrict = () => writeFileSync(cf, cb.replace(/^authority: standard/m, 'authority: strict'))
  const r = C.searchCurrent(m, '배송', {}, { afterRead: k => { if (k === 0) toStrict() } })
  check(r.ok && r.retried === 1 && r.authority === 'strict' && r.facts.length === 0 && r.blocked.some(x => x.id === t && x.category === 'unverified'), 'R1: an authority changed mid-read is read again — the answer is the new authority\'s (no unverified fact at strict)', r)
  writeFileSync(cf, cb)
  const r2 = C.searchCurrent(await mineOf(root), '배송', {}, { afterRead: k => writeFileSync(cf, cb + `# ${k}\n`) })
  check(!r2.ok && r2.error === 'mine-changed' && r2.changed.some(x => x.endsWith('config.yaml')), 'R1: a config changing on every read refuses, naming it', r2)
  writeFileSync(cf, cb)
  const fixed = C.searchCurrent(await mineOf(root), '배송', {}, {})
  check(fixed.ok && fixed.retried === 0 && fixed.authority === 'standard', 'R1: a fixed config needs no extra read')
  const l1 = wdj(root, 'list', '--json', '--page-size', '1')
  newCard(root, '대금은 계약 후 30일 안에 지급한다', LPAY, ['대금'])
  const l1b = wdj(root, 'list', '--json', '--page-size', '1').j
  writeFileSync(cf, cb.replace(/^authority: standard/m, 'authority: strict'))
  const l2 = wdj(root, 'list', '--json', '--page-size', '1', '--cursor', l1b.page.next_cursor)
  check(l1.j.ok && l2.rc === 1 && l2.j.error === 'cursor-stale', 'R1: a list cursor from before a config change is refused', l2.j)
  writeFileSync(cf, cb)
  const sp = join(root, '.weavedoc', 'schema'); const sb = readFileSync(sp)
  const r3 = C.searchCurrent(await mineOf(root), '배송', {}, { afterRead: k => { if (k === 0) writeFileSync(sp, Buffer.concat([sb, Buffer.from('# a comment\n')])) } })
  check(r3.ok && r3.retried === 1, 'R1: the schema is an input too', r3)
  writeFileSync(sp, sb)
  const pc = C.contentOf(await mineOf(root), t, {})
  check(!pc.ok && pc.error === 'not-an-artifact', '(content runs through the same reader)')
}

// ---- R2. the semantic lane never pre-cuts below the first eligible fact --------------------------------------
{
  groups++
  const body = Array.from({ length: 51 }, (_, i) => `- 항목 ${String(i + 1).padStart(3, '0')}번은 별도 검토 대상이다.`).join('\n')
  const root = makeMine({ mats: { m001: `# 목록\n\n${body}\n` } })
  const ids = []
  for (let i = 0; i < 51; i++) ids.push(newCard(root, `항목 ${String(i + 1).padStart(3, '0')}번은 별도 검토 대상이다`, `- 항목 ${String(i + 1).padStart(3, '0')}번은 별도 검토 대상이다.`, ['목록']))
  writeFileSync(join(root, 'truths', 'verify-ledger.tsv'), LEDGER_HEADER)
  const u = unit(root)
  for (const id of ids.slice(0, 50)) appendFileSync(join(root, 'truths', 'verify-ledger.tsv'), `${id}\t${await u(id)}\tfailed\t1\tone-pass\t${today}\n`)
  const fake = join(root, '..', `p3f-fake-${process.pid}.cjs`); temps.push(fake)
  writeFileSync(fake, "const fs=require('fs');for(const l of fs.readFileSync(0,'utf8').split('\\n').filter(Boolean)){const a=JSON.parse(l);process.stdout.write(JSON.stringify({id:a.id,model:'fake',revision:'r1',dim:2,vector:[1,0]})+'\\n')}")
  writeFileSync(join(root, '.weavedoc-retrieval.json'), JSON.stringify({ embed: { command: [process.execPath, fake], model: 'fake', revision: 'r1', dim: 2 } }))
  check(wd(root, 'search', '--prepare').rc === 0, 'the fake local provider prepares every current text')
  const s = wdj(root, 'search', '--json', '--k', '1', 'zzqq').j
  check(s.ok && s.lanes.semantic.state === 'ran' && s.facts.length === 1 && s.facts[0].id === ids[50], 'R2: k=1 still finds the one eligible fact ranked 51st by the semantic lane', s)
}

// ---- R3. human search and pull carry the judged pairs --------------------------------------------------------
{
  groups++
  const root = makeMine()
  const a = newCard(root, '배송은 영업일 기준 14일 이내다', L14)
  const b = newCard(root, '배송은 영업일 기준 7일 이내다', L7)
  const c = newCard(root, '담당자는 기한이 없다고 말했다', LSAY, ['발언'])
  const d = newCard(root, '대금은 계약 후 30일 안에 지급한다', LPAY, ['대금'])
  writeFileSync(join(root, 'truths', 'verify.md'), verifyMd(`- [bind] ${a} ↔ ${b} — 두 기한이 함께 적용된다 (tighter: ${b}) (${today}, run 1)\n- [record] ${a} ↔ ${c} — 담당자의 말과 계약이 다르다 (${today}, run 1)\n- [scoped] ${a} ↔ ${d} — 납기와 대금은 다른 범위다 (${today}, run 1)\n`))
  const h = wd(root, 'search', '--k', '1', '14일')
  check(h.rc === 0 && h.out.includes(`tighter: ${b}`) && h.out.includes('배송은 영업일 기준 7일 이내다'), 'R3: human search shows the bind and the tighter side\'s claim, though it is outside k', h.out)
  check(h.out.includes(`record with ${c}`) && h.out.includes('담당자는 기한이 없다고 말했다'), 'R3: and the other side of the record with its claim', h.out)
  check(h.out.includes(`scoped with ${d}`), 'R3: and the scoped pair\'s scope', h.out)
  const p = wd(root, 'pull', '14일')
  check(p.rc === 0 && p.out.includes(`tighter: ${b}`) && p.out.includes('배송은 영업일 기준 7일 이내다') && p.out.includes(`record with ${c}`), 'R3: pull carries the same pairs', p.out)
  writeFileSync(join(root, '.weavedoc-state', 'conflicts.json'), JSON.stringify({ version: 1, open: [{ id: 'c001', targets: [b], candidates: [{ claim: '7일 아님', source: 'm001' }], created: '2026-11-17' }] }, null, 2) + '\n')
  writeFileSync(join(root, '.weavedoc-state', 'id-sequences.json'), JSON.stringify({ version: 1, next: { conflict: 2, material: 10, truth: 5 } }, null, 2) + '\n')
  const h2 = wd(root, 'search', '--k', '1', '14일')
  check(h2.out.includes(`${b} [pending`) && !h2.out.includes('배송은 영업일 기준 7일 이내다 ·'), 'R3: when the tighter side may not be used it is named as such, never stated as a fact', h2.out)
  const j = wdj(root, 'search', '--json', '--k', '1', '14일').j
  check(j.related.some(x => x.id === b && x.not_a_fact && x.via.verdict === 'bind'), 'R3: the JSON says the same')
}

// ---- R4. a verify.md that cannot be read: no answer stands on a lost condition ----------------------------------
{
  groups++
  const root = makeMine()
  const a = newCard(root, '배송은 영업일 기준 14일 이내다', L14)
  const b = newCard(root, '배송은 영업일 기준 7일 이내다', L7)
  check(wdj(root, 'search', '--json', '14일').j?.facts.length === 1, 'R4: with no verify.md at all the mine answers (verification simply has not run)')
  const vp = join(root, 'truths', 'verify.md')
  writeFileSync(vp, verifyMd(`- [bind] ${a} ↔ ${b} — 두 기한 (tighter: ${b}) (${today}, run 1)\n`))
  check(wdj(root, 'search', '--json', '14일').j?.facts[0]?.relations?.length === 1, '(a readable verify.md carries the bind)')
  for (const [why, bytes] of [['empty', ''], ['no Adjudications section', '---\nstatus: passed\nround: 1\n---\n\n## Verified units\n'], ['an unterminated comment hiding its lines', verifyMd(`<!-- \n- [bind] ${a} ↔ ${b} — 두 기한 (tighter: ${b}) (${today}, run 1)\n`)]]) {
    writeFileSync(vp, bytes)
    const s = wdj(root, 'search', '--json', '14일'); const l = wdj(root, 'list', '--json'); const p = wd(root, 'pull', '14일')
    check(s.rc === 1 && s.j.error === 'relations-unreadable' && l.j.error === 'relations-unreadable' && p.rc === 1 && /relations-unreadable|cannot be read/.test(p.out), `R4: verify.md ${why} — search, list and pull refuse (the judged pairs are unknown, not none)`, [s.j, l.j, p.out])
  }
  mkdirSync(join(root, 'truths', 'vx'))
  writeFileSync(vp, '')
  const st = wd(root, 'status')
  check(/current truths: unknown/.test(st.out), 'R4: status says the current-truth count is unknown', st.out)
}

// ---- R5. material cleanup debt on every list --------------------------------------------------------------------
{
  groups++
  const root = makeMine()
  const l0 = wdj(root, 'list', '--json').j
  check(l0.ok && l0.summary.total === 0 && l0.summary.materials?.unmapped === 1 && l0.warnings.some(w => w.code === 'UNMAPPED-MATERIALS'), 'R5: a mine with a material and no card says the material is unmapped cleanup debt', l0)
  check(!JSON.stringify(l0).includes('배송은 영업일'), 'R5: without putting a source line in the packet')
  const t = newCard(root, '배송은 영업일 기준 14일 이내다', L14)
  writeFileSync(join(root, 'truths', 'coverage.md'), `## m001\n- 납기 → ${t}\n`)
  mkdirSync(join(root, 'materials', 'm002')); writeFileSync(join(root, 'materials', 'm002', 'converted.md'), material('m002', '# 회의\n\n## 결정\n\n설치는 2일 안에 끝낸다.\n'))
  const l1 = wdj(root, 'list', '--json', '--tags', '일정').j
  check(l1.summary.total === 1 && l1.summary.materials?.unmapped === 1 && l1.summary.materials?.unmapped_ids?.includes('m002') && l1.warnings.some(w => w.code === 'UNMAPPED-MATERIALS' && /tag range is unknown/.test(w.message)), 'R5: a new material beside an existing fact is debt even under a tag filter — its range is unknown', l1)
  check(l1.summary.uncurated === 0, 'R5: material debt is not card review debt (uncurated stays the cards\')')
  mkdirSync(join(root, 'materials', 'm003')); writeFileSync(join(root, 'materials', 'm003', 'converted.md'), material('m003', '# 철회\n\n철회된 자료다.\n', { status: 'retracted' }))
  check(!wdj(root, 'list', '--json').j?.summary?.materials?.unmapped_ids?.includes('m003'), 'R5: a retracted material is no debt')
  const C = await lib(root, 'current-truth.mjs')
  const r = C.listCurrent(await mineOf(root), {}, { afterRead: k => { if (k === 0) { mkdirSync(join(root, 'materials', 'm004')); writeFileSync(join(root, 'materials', 'm004', 'converted.md'), material('m004', '# 새\n\n새 자료다.\n')) } } })
  check(r.ok && r.retried === 1 && r.summary.materials?.unmapped_ids?.includes('m004'), 'R5: a material added mid-read is read again', r)
  const p1 = wdj(root, 'list', '--json', '--page-size', '1').j
  mkdirSync(join(root, 'materials', 'm005')); writeFileSync(join(root, 'materials', 'm005', 'converted.md'), material('m005', '# 또\n\n또 새 자료다.\n'))
  check(p1.page.end_of_list || wdj(root, 'list', '--json', '--page-size', '1', '--cursor', p1.page.next_cursor).j?.error === 'cursor-stale', 'R5: a material added between pages stales the cursor')
}

// ---- R6. cut conflict references are reachable to the end ----------------------------------------------------------
{
  groups++
  const root = makeMine()
  newCard(root, '배송은 영업일 기준 14일 이내다', L14)
  const open = Array.from({ length: 51 }, (_, i) => ({ id: `c${String(i + 1).padStart(3, '0')}`, targets: [], candidates: [{ claim: `후보 ${i + 1}`, source: 'm001', tags: ['일정'] }], created: '2026-11-17' }))
  writeFileSync(join(root, '.weavedoc-state', 'conflicts.json'), JSON.stringify({ version: 1, open }, null, 2) + '\n')
  writeFileSync(join(root, '.weavedoc-state', 'id-sequences.json'), JSON.stringify({ version: 1, next: { conflict: 52, material: 10, truth: 2 } }, null, 2) + '\n')
  const l = wdj(root, 'list', '--json', '--tags', '일정').j
  check(l.summary.conflicts === 51 && l.conflicts.length === 50 && l.conflicts_truncated && /list --conflicts/.test(l.conflicts_next ?? ''), 'R6: a cut conflict list says where the rest is', l.conflicts_next)
  const seen = []; let cur = null; let pages = 0
  do {
    const p = wdj(root, 'list', '--json', '--tags', '일정', '--conflicts', '--page-size', '20', ...(cur ? ['--cursor', cur] : [])).j
    if (!p?.ok) break
    pages++; seen.push(...p.items.map(x => x.id)); cur = p.page.next_cursor
  } while (cur)
  check(pages === 3 && seen.length === 51 && seen.includes('c051') && new Set(seen).size === 51, 'R6: list --conflicts pages to c051, each once', seen.slice(-3))
  const main = wdj(root, 'list', '--json', '--tags', '일정', '--page-size', '20').j
  check(wdj(root, 'list', '--json', '--tags', '일정', '--conflicts', '--page-size', '20', '--cursor', main.page.next_cursor ?? 'x').j?.error !== undefined, 'R6: a cursor of the fact list does not page the conflict list (another filter)')
}

// ---- R7. plan section notes are live Markdown only; a doubled control field is a problem ---------------------------
{
  groups++
  const root = makeMine()
  const t = newCard(root, '배송은 영업일 기준 14일 이내다', L14)
  wd(root, 'reindex')
  writeFileSync(join(root, 'truths', 'coverage.md'), `## m001\n- 납기 → ${t}\n`)
  mkdirSync(join(root, 'documents', 'd1'))
  const plan = body => writeFileSync(join(root, 'documents', 'd1', 'plan.md'), `---\ndoc_id: d1\ndoc_type: report\ntone: 담백하게\nstatus: planned\ncited_truths: []\nscope_tags: [일정]\nrequired_truths: [${t}]\n---\n\n${body}`)
  const codes = () => { const r = wd(root, 'validate', '--json'); const j = JSON.parse(r.stdout); return [...j.diagnostics, ...j.warnings].map(d => d.code) }
  plan(`# 납기\n\n<!-- purpose: 시험 | tags: 일정 | required | must: ${t} -->\n\n예시:\n\n\`\`\`markdown\n# 예제 절\n\n<!-- purpose: example | tags: shipping | must: t999 -->\n\`\`\`\n`)
  const c1 = codes()
  check(!c1.includes('PLAN-MUST-NOT-REQUIRED') && !c1.includes('PLAN-MUST-NOT-ID'), 'R7: a note inside a fenced example is not a section declaration', c1)
  plan(`# 납기\n\n<!-- purpose: 시험 | tags: 일정 | required | must: ${t} | must: t999 -->\n`)
  check(codes().includes('PLAN-NOTE-FIELD-DUP'), 'R7: must: written twice in one note is a problem, not a silent first pick')
  plan(`# 납기\n\n<!-- purpose: 시험 | tags: 일정 | tags: 대금 | required | must: ${t} -->\n`)
  check(codes().includes('PLAN-NOTE-FIELD-DUP'), 'R7: so is tags: written twice')
  plan(`<!--\n  a planning comment block that quotes a note:\n  <!-- purpose: x | tags: y | must: t999 -->\n-->\n\n# 납기\n\n<!-- purpose: 시험 | tags: 일정 | required | must: ${t} -->\n`)
  const c4 = codes()
  check(!c4.includes('PLAN-MUST-NOT-REQUIRED') && !c4.includes('PLAN-NOTE-FIELD-DUP'), 'R7: a note quoted inside a larger comment block is not a declaration either', c4)
  plan(`# 납기\n\n<!-- purpose: 시험 | tags: 일정 | required | must: ${t} -->\n`)
  const c5 = codes()
  check(!c5.some(c => c.startsWith('PLAN-MUST') || c === 'PLAN-NOTE-FIELD-DUP' || c === 'PLAN-REQUIRED-NO-SECTION'), 'R7: an ordinary note still reads as before', c5)
}

// ---- R11. a correction reviewed in two batches ------------------------------------------------------------------
{
  groups++
  const root = makeMine({ mats: { m001: BODY, m002: ['# 정정\n\n## 납기 정정\n\n배송 기한은 다시 확인한다.\n', { corrects: '[m001 §납기]' }] } })
  const a = newCard(root, '배송은 영업일 기준 14일 이내다', L14)
  const b = newCard(root, '배송은 영업일 기준 7일 이내다', L7)
  const rv1 = wdj(root, 'truth', 'corrections', 'm002', '--json').j
  check(rv1.counts.unreviewed === 2, 'two facts reached')
  const first = { ...rv1.skeleton, reason: '1차 검토', ops: rv1.skeleton.ops.filter(o => o.truth === a).map(o => ({ ...o, why: '정정은 확인 문구일 뿐 14일 값을 바꾸지 않는다' })) }
  const ff = file(root, JSON.stringify(first))
  check(wd(root, 'truth', 'apply', ff).rc === 0, 'the first batch (one fact) lands')
  const rv2 = wdj(root, 'truth', 'corrections', 'm002', '--json').j
  check(rv2.counts.unreviewed === 1 && rv2.skeleton.key !== rv1.skeleton.key && rv2.skeleton.key.startsWith('correction:m002@'), 'R11: the second batch gets its own key (same material and revision, another review)', [rv1.skeleton.key, rv2.skeleton.key])
  const second = { ...rv2.skeleton, reason: '2차 검토', ops: rv2.skeleton.ops.map(o => ({ ...o, why: '정정은 7일 값도 바꾸지 않는다' })) }
  const r2 = apply(root, second)
  check(r2.rc === 0 && wdj(root, 'truth', 'corrections', 'm002', '--json').j?.counts.unreviewed === 0, 'R11: the second batch lands; nothing left', r2.out)
  const before = tree(root)
  const again = wd(root, 'truth', 'apply', ff)
  check(again.rc === 0 && tree(root) === before, 'R11: the saved first file retried is a no-op', again.out)
}

// ---- R12. a cleanup line closes its item only when it is a decision -----------------------------------------------
{
  groups++
  const root = makeMine()
  newCard(root, '담당자는 기한이 없다고 말했다', LSAY, ['발언'])
  writeFileSync(join(root, '.weavedoc-state', 'migration-v4-worklist.json'), JSON.stringify({ version: 1, created: today, from_schema: 3, to_schema: 4, counts: {}, items: { attribution_or_history_claims: ['t001'] }, notes: [] }, null, 2) + '\n')
  const cl = join(root, 'truths', 'changelog.md')
  const state = () => wdj(root, 'migrate', 'v4', '--worklist', '--json').j?.kinds.find(k => k.kind === 'attribution_or_history_claims')
  writeFileSync(cl, `## ${today} map v4-cleanup attribution_or_history_claims\n- v4-cleanup attribution_or_history_claims t001: left open — need further review\n`)
  check(state()?.open === 1, 'R12: "left open" is not a decision', state())
  writeFileSync(cl, `## ${today} map\n\n\`\`\`\n- v4-cleanup attribution_or_history_claims t001: kept — 예시 줄\n\`\`\`\n`)
  check(state()?.open === 1, 'R12: an example line in a fence closes nothing')
  writeFileSync(cl, `- v4-cleanup attribution_or_history_claims t001: maybe — 뜻이 없는 결정\n`)
  check(state()?.open === 1, 'R12: an unknown decision word closes nothing')
  writeFileSync(cl, `- v4-cleanup attribution_or_history_claims t001: kept\n`)
  check(state()?.open === 1, 'R12: a decision without its why closes nothing')
  writeFileSync(cl, `- v4-cleanup attribution_or_history_claims t001: kept — 발언 자체가 기록 대상\n`)
  check(state()?.open === 0, 'R12: a real decision closes it')
  appendFileSync(cl, `- v4-cleanup attribution_or_history_claims t001: left open — 다시 보니 애매하다\n`)
  check(state()?.open === 1, 'R12: the latest line for the item wins')
  // 0.12.9: an item whose card is gone (deleted or replaced) has nothing left to clean — closed with no line
  writeFileSync(join(root, '.weavedoc-state', 'migration-v4-worklist.json'), JSON.stringify({ version: 1, created: today, from_schema: 3, to_schema: 4, counts: {}, items: { attribution_or_history_claims: ['t001', 't999'] }, notes: [] }, null, 2) + '\n')
  const gone = state()
  check(gone?.total === 2 && gone?.open === 1 && gone.open_ids.join() === 't001', 'R12: a heuristic item naming a card that no longer exists closes; the live one stays open', gone)
}

// ---- R13. a recorded key is never reused for a new change ------------------------------------------------------------
{
  groups++
  const root = makeMine({ required: ['일정'] })
  const t = newCard(root, '배송은 영업일 기준 14일 이내다', L14, ['일정'])
  const hist = () => wdj(root, 'truth', 'history', t, '--json').j
  check(wd(root, 'retag', '일정', '납기').rc === 0 && wd(root, 'retag', '납기', '일정').rc === 0, 'A→B→A')
  const r3 = wd(root, 'retag', '일정', '납기')
  check(r3.rc === 0, 'R13: A→B again (same day) is a new change', r3.out)
  const h = hist()
  check(h.ok && h.entries?.length === 4 && new Set(h.entries?.map(e => e.key)).size === 4, 'R13: the history parses and holds four distinct changes', h)
  const log = readFileSync(join(root, 'truths', 'history', 'changes.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l))
  check(new Set(log.map(e => e.key)).size === log.length, 'R13: no key appears twice in the change log')
  const before = tree(root)
  check(wd(root, 'retag', '일정', '납기').rc === 0 && tree(root) === before, 'R13: an immediate retry finds nothing to rename and writes nothing')
  // next day: a copy of the runtime whose today() is tomorrow
  const wf = join(root, '.weavedoc', 'bin', 'lib', 'write.mjs'); const ws = readFileSync(wf, 'utf8')
  writeFileSync(wf, ws.replace('const d = new Date()', "const d = new Date(Date.now() + 86400000)"))
  check(wd(root, 'retag', '납기', '일정').rc === 0 && wd(root, 'retag', '일정', '납기').rc === 0, 'R13: the cycle again the next day')
  writeFileSync(wf, ws)
  const h2 = hist()
  check(h2.ok && h2.entries?.length === 6 && new Set(h2.entries?.map(e => e.key)).size === 6, 'R13: still parses, six distinct changes, each with its own date', h2.entries?.map(e => [e.key, e.date]))
  // each rename's record holds the card it replaced: 일정 before the odd ones, 납기 before the even ones
  check(h2.entries?.slice(1).every((e, i) => e.before_card && e.before_card.includes(i % 2 === 0 ? '일정' : '납기') && !e.before_card.includes(i % 2 === 0 ? '납기' : '일정')), 'R13: every rename\'s record restores the card it replaced', h2.entries?.map(e => e.before_card))
  // documents only: no card carries the tag
  const r2 = makeMine({ required: ['문서'] })
  newCard(r2, '대금은 계약 후 30일 안에 지급한다', LPAY, ['대금'])
  mkdirSync(join(r2, 'documents', 'd1'))
  writeFileSync(join(r2, 'documents', 'd1', 'plan.md'), '---\ndoc_id: d1\ndoc_type: report\ntone: 담백하게\nstatus: planned\nscope_tags: [문서]\n---\n\n# 개요\n')
  for (const [o, n] of [['문서', '보고'], ['보고', '문서'], ['문서', '보고']]) check(wd(r2, 'retag', o, n).rc === 0, `R13: documents-only retag ${o}→${n}`)
  const l2 = readFileSync(join(r2, 'truths', 'history', 'changes.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l)).filter(e => e.key.startsWith('retag:'))
  check(l2.length === 3 && new Set(l2.map(e => e.key)).size === 3 && l2.every(e => e.files.some(f => f.path === 'documents/d1/plan.md' && f.before_sha && f.after_sha)), 'R13: three documents-only changes, three keys, each with its before/after bytes recorded', l2.map(e => e.key))
  // interrupted: a retag that stops after its first file resumes under the same key and completes
  const r4 = makeMine({ required: ['일정'] })
  const t4 = newCard(r4, '배송은 영업일 기준 14일 이내다', L14, ['일정'])
  check(wd(r4, 'retag', '일정', '납기').rc === 0 && wd(r4, 'retag', '납기', '일정').rc === 0, 'A→B→A (before the interrupted one)')
  const drv = join(r4, '..', `p3f-retag-stop-${process.pid}.mjs`); temps.push(drv)
  writeFileSync(drv, `import { openMine } from ${JSON.stringify(pathToFileURL(join(r4, '.weavedoc', 'bin', 'lib', 'mine.mjs')).href)}
import { cmdRetag, realOps } from ${JSON.stringify(pathToFileURL(join(r4, '.weavedoc', 'bin', 'lib', 'cmd-retag.mjs')).href)}
const m = openMine(${JSON.stringify(join(r4, '.weavedoc', 'bin'))}, ${JSON.stringify(r4)})
process.exit(cmdRetag(m, s => process.stdout.write(s + '\\n'), s => process.stderr.write(s + '\\n'), ['일정', '납기'], () => 0, () => 0, { ...realOps, at: s => { if (s === 'file:1') process.exit(9) } }))
`)
  const stop = spawnSync('node', [drv], { cwd: r4, encoding: 'utf8' })
  check(stop.status === 9 && existsSync(join(r4, '.weavedoc-state', 'truth-apply.inflight.json')), 'the third rename stops mid-write, its marker standing', stop.stdout + stop.stderr)
  const marker = JSON.parse(readFileSync(join(r4, '.weavedoc-state', 'truth-apply.inflight.json'), 'utf8')).key
  const res = wd(r4, 'truth', 'resume')
  check(res.rc === 0 && !existsSync(join(r4, '.weavedoc-state', 'truth-apply.inflight.json')), 'R13: truth resume completes it', res.out)
  const l4 = readFileSync(join(r4, 'truths', 'history', 'changes.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l)).filter(e => e.key.startsWith('retag:'))
  const h4 = wdj(r4, 'truth', 'history', t4, '--json').j
  check(l4.length === 3 && l4[2].key === marker && new Set(l4.map(e => e.key)).size === 3 && h4?.ok && h4.entries.length === 4 && readFileSync(join(r4, 'truths', `${t4}.md`), 'utf8').includes('납기'), 'R13: under the key it started with — three renames, three keys, the history parses', [l4.map(e => e.key), marker, h4?.error])
  // the central path: a key already recorded cannot write a new change
  const r3m = makeMine()
  const u = newCard(r3m, '배송은 영업일 기준 14일 이내다', L14)
  const un = unit(r3m)
  const e1 = await un(u)
  const eid = JSON.parse(readFileSync(join(r3m, 'truths', 'evidence', `${u}.json`), 'utf8')).evidence[0].id
  const ch = k => ({ key: k, reason: '시험', ops: [{ op: 'put', truth: u, expect: e1, card: { claim: '배송은 영업일 기준 14일 이내다', tags: ['납기'] }, evidence: [{ keep: eid, role: 'primary' }] }] })
  check(apply(r3m, ch('user:flip')).rc === 0, 'a change')
  check(apply(r3m, { key: 'user:flip-back', reason: '시험', ops: [{ op: 'put', truth: u, expect: await un(u), card: { claim: '배송은 영업일 기준 14일 이내다', tags: ['일정'] }, evidence: [{ keep: eid, role: 'primary' }] }] }).rc === 0 && await un(u) === e1, 'and back (the unit returns to its first bytes)')
  const before3 = tree(r3m)
  const reuse = apply(r3m, ch('user:flip'))
  check(reuse.rc === 2 && /already recorded/.test(reuse.out) && tree(r3m) === before3, 'R13: the first key applied again to the returned state is refused — a recorded key names one finished change', reuse.out)
}

// ---- R8. a pair awaiting a re-judgment reaches the reading and the judge, verified or carried ---------------------
// the judge's input for such a pair is readset's currency.jsonl: the review (id, old verdict, line_sha, the
// user's words, the old line) and each card's evidence — what an `applies` or a replacing quote is built from
const FILL = Array.from({ length: 9 }, (_, i) => `- 보조 항목 ${i + 1}번은 별도의 점검 일정과 담당 부서를 두고 분기마다 결과를 보고한다.`)
const FILLBODY = `# 보조\n\n${FILL.join('\n')}\n`
const currencyMine = async ({ carried = false, fillers = false } = {}) => {
  const root = makeMine({ mats: fillers ? { m001: BODY, m002: FILLBODY } : { m001: BODY } })
  const a = newCard(root, '배송은 영업일 기준 14일 이내다', L14)
  const b = newCard(root, '배송은 영업일 기준 7일 이내다', L7)
  const fill = fillers ? FILL.map(l => newCard(root, l.slice(2, -1), l, ['보조'], 'm002')) : []
  const line = `- [record] ${a} ↔ ${b} — 담당자의 기한 발언과 계약 문구가 다르다 (2026-10-01, run 1) (사용자: "7일은 옛 값이고 14일이 지금 기한이다")`
  writeFileSync(join(root, 'truths', 'verify.md'), verifyMd(`${line}\n`))
  const u = unit(root)
  let rows = LEDGER_HEADER
  for (const id of [a, ...fill]) rows += `${id}\t${await u(id)}\tverified\t1\tone-pass\t${today}\n`
  rows += carried ? `${b}\t${await u(b)}\tverified\t1\tv4-carry:0123456789ab\t${today}\n` : `${b}\t${await u(b)}\tverified\t1\tone-pass\t${today}\n`
  writeFileSync(join(root, 'truths', 'verify-ledger.tsv'), rows)
  writeFileSync(join(root, '.weavedoc-state', 'currency-review.json'), JSON.stringify({ version: 1, pending: [{ id: 'r001', verdict: 'record', cards: [a, b], line_sha: sha(Buffer.from(line, 'utf8')), said: '7일은 옛 값이고 14일이 지금 기한이다' }] }, null, 2) + '\n')
  wd(root, 'reindex')
  return { root, a, b, line, fill }
}
const tdir = () => { const d = mkdtempSync(join(tmpdir(), 'wd-p3f-rs-')); temps.push(d); rmSync(d, { recursive: true, force: true }); return d }
const jl = p => existsSync(p) ? readFileSync(p, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : null
{
  groups++
  const { root, a, b, line } = await currencyMine({ carried: true })
  const sc = wdj(root, 'scope', '--json').j?.truths
  check(sc && sc.owed.length === 0 && sc.carried === 1 && sc.verified_bound === 2, 'precondition: one verified, one carried, nothing owed for verification', sc)
  check(sc?.currency?.state === 'ok' && sc.currency.pending === 1 && sc.currency.cards.join(' ') === [a, b].join(' '), 'R8: scope names the pair awaiting a re-judgment on its own axis (C), apart from V', sc?.currency)
  const d1 = tdir()
  const r = wd(root, 'readset', d1)
  check(r.rc === 0 && /whole/.test(r.out) && /scope 2 card/.test(r.out) && /awaiting a re-judgment/.test(r.out), 'R8: readset reads them (whole) — "nothing in scope" is not the answer while a review is pending', r.out)
  const cj = jl(join(d1, 'currency.jsonl'))
  const c = cj?.[0]
  check(cj?.length === 1 && c.kind === 'currency' && c.cards.join(' ') === [a, b].join(' ') && c.review.id === 'r001' && c.review.verdict === 'record' && c.review.line_sha === sha(Buffer.from(line, 'utf8')) && c.review.said === '7일은 옛 값이고 14일이 지금 기한이다' && c.review.was === line, 'R8: the judge input carries the review whole — id, old verdict, line_sha, the user\'s words, the old line', c)
  check(c?.evidence?.[a]?.[0]?.quote === L14 && c?.evidence?.[b]?.[0]?.quote === L7 && c.evidence[a][0].material === 'm001', 'R8: and each card\'s evidence (role, material, location, quote) — the spans a verdict may cite', c?.evidence)
  check(c?.group === 1 && typeof c.issue === 'string' && c.issue.includes(a) && c.issue.includes(b), 'R8: one finding per review, in its group, naming both sides')
  // the judge builds an `applies` from that input alone, and adjudicate takes it
  const findings = file(root, (cj ?? [{}]).map(x => JSON.stringify(x)).join('\n') + '\n')
  const verdicts = file(root, JSON.stringify({ verdict: 'replaced', cards: [a, b], from: b, to: a, issue: '사용자 결정대로 7일은 옛 값, 14일이 현재다', applies: { review: c?.review?.id ?? "r001", line_sha: c?.review?.line_sha ?? "0".repeat(64), reading: '사용자 말이 이미 7일을 옛 값, 14일을 지금 기한으로 정했다' } }) + '\n')
  const ad = wd(root, 'adjudicate', verdicts, '--findings', findings)
  check(ad.rc === 0 && !existsSync(join(root, 'truths', `${b}.md`)) && JSON.parse(readFileSync(join(root, '.weavedoc-state', 'currency-review.json'), 'utf8')).pending.length === 0, 'R8: the applies verdict built from currency.jsonl alone is applied — the carried side replaced, the review closed', ad.out)
  wd(root, 'reindex')
  const d2 = tdir()
  const r2 = wd(root, 'readset', d2)
  check(r2.rc === 0 && /nothing in scope/.test(r2.out) && !existsSync(join(d2, 'currency.jsonl')), 'R8: once judged, the pair is not read again — the run ends', r2.out)
  // a ledger that cannot be read: unknown, never zero
  writeFileSync(join(root, '.weavedoc-state', 'currency-review.json'), '{ not json')
  const r3 = wd(root, 'readset', tdir())
  check(r3.rc === 1 && /currency-review/.test(r3.out), 'R8: an unreadable currency ledger refuses readset (pending re-judgments unknown, not none)', r3.out)
}
{
  groups++
  // mixed with ordinary owed cards, and swept: the pair is in the Scope of a read, its finding in that group
  const { root, a, b, fill } = await currencyMine({ fillers: true })
  const c = newCard(root, '대금은 계약 후 30일 안에 지급한다', LPAY, ['대금'])
  wd(root, 'reindex')
  const w = wd(root, 'readset', tdir())
  check(w.rc === 0 && /scope 3 card/.test(w.out), 'R8: an owed card and the pair together — scope 3', w.out)
  const d = tdir()
  const s = wd(root, 'readset', '--kb', '1', d)
  const g1 = existsSync(join(d, 'groups.txt')) ? readFileSync(join(d, 'groups.txt'), 'utf8').split('\n')[0].split(' ') : []
  const reads = existsSync(d) ? readdirSync(d).filter(n => /^read-/.test(n)).map(n => readFileSync(join(d, n), 'utf8')) : []
  const scopeOf = t => t.split('## Mine')[0]
  check(s.rc === 0 && /read\(s\)/.test(s.out) && [a, b, c].every(id => reads.some(t => scopeOf(t).includes(`- ${id}: `))) && fill.every(id => !reads.some(t => scopeOf(t).includes(`- ${id}: `))), 'R8: swept — the pair\'s cards are Scope cards of a read; verified cards with no review are not', s.out)
  const cj = jl(join(d, 'currency.jsonl'))
  check(cj?.length === 1 && cj[0].group >= 1 && [a, b].some(id => (readFileSync(join(d, 'groups.txt'), 'utf8').split('\n')[cj[0].group - 1] ?? '').split(' ').includes(id)), 'R8: the finding sits with the group that holds its cards', [cj, g1])
}
{
  groups++
  // the skill text: the routing, the reading and the judge's input name the pair, both harnesses alike
  const v = readFileSync(join(REPO, '.claude', 'skills', 'weavedoc-verify', 'SKILL.md'), 'utf8')
  check(v === readFileSync(join(REPO, '.agents', 'skills', 'weavedoc-verify', 'SKILL.md'), 'utf8'), 'verify: both harnesses identical')
  check(/truths `scope` owes, a pair awaits a re-judgment \(`scope --json` `truths\.currency`\)/.test(v), 'R8 (text): auto-routing takes a pending re-judgment to truths mode', '')
  check(v.includes('`currency.jsonl`') && v.includes('one verdict per review') && /never on the do-not-raise list/.test(v), 'R8 (text): the reading and judge steps hand currency.jsonl over, one verdict per review, never as already raised', '')
  check(/an `applies` names only a review the judge was given/.test(v) && /a quote only from the evidence it was given/.test(v), 'R8 (text): the judge builds applies and quotes only from its input', '')
  // R9: record narrowed
  check(/\*\*record\*\* — the statement or belief itself is what the project studies/.test(v) && !v.includes('hearsay or a hedge against a document, a plan that may not fit a scope, an identity the sources cannot settle'), 'R9 (text): record only when the statement or belief is itself the subject', '')
  check(/an open current value is never a `record`/i.test(v), 'R9 (text): an unsettled current value is not approved as a record', '')
  // R10: the close attests the live cards
  check(/never the ids as they stood before the judge/.test(v) && /`adjudicate` printed as replaced/.test(v), 'R10 (text): the close drops the cards the judgment deleted', '')
}

// ---- R9. an unsettled current value judged under the new contract stays out of the answers --------------------------
{
  groups++
  const root = makeMine()
  const a = newCard(root, '배송은 영업일 기준 14일 이내다', L14)
  const b = newCard(root, '배송은 영업일 기준 7일 이내다', L7)
  writeFileSync(join(root, 'truths', 'verify.md'), verifyMd(''))
  wd(root, 'reindex')
  // the reader's finding; the judge, under the narrowed record, cannot settle which deadline is current → ask
  const findings = file(root, JSON.stringify({ issue: '배송 기한이 14일과 7일로 다르다', kind: 'contradiction', cards: [a, b] }) + '\n')
  const verdicts = file(root, JSON.stringify({ verdict: 'ask', cards: [a, b], issue: '배송 기한의 현재 값이 14일인지 7일인지 정해지지 않았다' }) + '\n')
  const ad = wd(root, 'adjudicate', verdicts, '--findings', findings)
  const s = wdj(root, 'search', '--json', '배송').j
  check(ad.rc === 0 && s?.facts.length === 0 && s.pending.length === 2 && s.conflicts.length === 1, 'R9 (synthetic flow): an open current value goes to the ledger — neither deadline answers until the user rules', [ad.out, s])
}

// ---- R10. the close attests the cards that are alive and were read, never the pre-judgment id list ----------------
{
  groups++
  const root = makeMine()
  const a = newCard(root, '배송은 영업일 기준 14일 이내다', L14)
  const b = newCard(root, '배송은 영업일 기준 7일 이내다', L7)
  const c = newCard(root, '대금은 계약 후 40일 안에 지급한다', LPAY, ['대금'])   // misstates its own quote → artifact
  writeFileSync(join(root, 'truths', 'verify.md'), verifyMd(''))
  wd(root, 'reindex')
  const scope0 = wdj(root, 'scope', '--json').j.truths.owed
  check(scope0.join(' ') === [a, b, c].join(' '), 'precondition: three cards owed')
  const findings = file(root, [{ issue: '배송 기한 14일과 7일', kind: 'contradiction', cards: [a, b] }, { issue: '대금 40일은 인용의 30일과 다르다', kind: 'contradiction', cards: [c, a] }].map(x => JSON.stringify(x)).join('\n') + '\n')
  const verdicts = file(root, [{ verdict: 'replaced', cards: [a, b], from: b, to: a, issue: '7일은 14일로 바뀌었다', said: '14일이 맞다' }, { verdict: 'artifact', cards: [c], fix: c, issue: '대금 카드가 인용의 30일을 40일로 잘못 적었다' }].map(x => JSON.stringify(x)).join('\n') + '\n')
  const ad = wd(root, 'adjudicate', verdicts, '--findings', findings)
  check(ad.rc === 0 && !existsSync(join(root, 'truths', `${b}.md`)), 'the judge\'s replaced deleted one card', ad.out)
  // the artifact goes through map's correction path (a put with the corrected claim)
  check(apply(root, { key: `user:${c}:artifact`, reason: '인용대로 고침', ops: [{ op: 'put', truth: c, expect: await unit(root)(c), card: { claim: '대금은 계약 후 30일 안에 지급한다', tags: ['대금'] }, evidence: [{ keep: JSON.parse(readFileSync(join(root, 'truths', 'evidence', `${c}.json`), 'utf8')).evidence[0].id, role: 'primary' }] }] }).rc === 0, 'artifact corrected')
  const ledger = join(root, 'truths', 'verify-ledger.tsv'); const lb = existsSync(ledger) ? readFileSync(ledger) : null
  const stale = wd(root, 'attest', 'verified', '1', 'one-pass', ...scope0)
  check(stale.rc === 2 && /deleted/.test(stale.out) && /replaced by/.test(stale.out) && (existsSync(ledger) ? readFileSync(ledger) : null)?.equals?.(lb ?? Buffer.alloc(0)) !== false, 'R10: the pre-judgment id list is refused whole (a deleted card is never attested) — and the refusal says it was deleted, by what', stale.out)
  // the close as the skill says it: the scope minus what adjudicate printed as replaced, minus the artifact
  const gone = [...ad.out.matchAll(/(t[0-9]+) replaced by (t[0-9]+)/g)].map(x => x[1])
  const live = scope0.filter(id => !gone.includes(id) && id !== c)
  const close = wd(root, 'attest', 'verified', '1', 'one-pass', ...live)
  const after = wdj(root, 'scope', '--json').j.truths
  check(gone.join(' ') === b && close.rc === 0 && after.owed.join(' ') === c, 'R10: the live, read cards attest; the corrected artifact stays owed for the next reading', [close.out, after.owed])
  check(wdj(root, 'truth', 'history', b, '--json').j?.entries?.some(e => e.replaced_by === a), 'R10: the deleted card keeps its history, naming its replacement')
}
{
  groups++
  // swept: groups.txt line 1 after a replaced — the close takes the line minus the deleted ids
  const { root, a, b, fill } = await currencyMine({ fillers: true })
  // make every card owed: drop the ledger
  writeFileSync(join(root, 'truths', 'verify-ledger.tsv'), LEDGER_HEADER)
  writeFileSync(join(root, '.weavedoc-state', 'currency-review.json'), '{\n  "version": 1,\n  "pending": []\n}\n')
  writeFileSync(join(root, 'truths', 'verify.md'), verifyMd(''))
  wd(root, 'reindex')
  const d = tdir()
  check(wd(root, 'readset', '--kb', '1', d).rc === 0, 'swept')
  const line1 = readFileSync(join(d, 'groups.txt'), 'utf8').split('\n')[0].split(' ')
  check(line1.includes(a) && line1.includes(b), 'precondition: the pair is in group 1', line1)
  const findings = file(root, JSON.stringify({ issue: '배송 기한 14일과 7일', kind: 'contradiction', cards: [a, b] }) + '\n')
  const ad = wd(root, 'adjudicate', file(root, JSON.stringify({ verdict: 'replaced', cards: [a, b], from: b, to: a, issue: '7일은 14일로 바뀌었다', said: '14일이 맞다' }) + '\n'), '--findings', findings)
  const gone = [...ad.out.matchAll(/(t[0-9]+) replaced by (t[0-9]+)/g)].map(x => x[1])
  check(wd(root, 'attest', 'verified', '1', 'one-pass', ...line1).rc === 2, 'R10: groups.txt line 1 as it stood is refused')
  check(wd(root, 'attest', 'verified', '1', 'one-pass', ...line1.filter(id => !gone.includes(id))).rc === 0, 'R10: line 1 minus the deleted attests')
  wd(root, 'reindex')
  // finish the run group by group until nothing is in scope
  let rounds = 0
  for (;;) {
    const dd = tdir(); const r = wd(root, 'readset', '--kb', '1', dd)
    if (/nothing in scope/.test(r.out)) break
    if (r.rc !== 0 || ++rounds > 6) break
    wd(root, 'attest', 'verified', '1', 'one-pass', ...readFileSync(join(dd, 'groups.txt'), 'utf8').split('\n')[0].split(' '))
  }
  check(rounds <= 6 && /nothing in scope/.test(wd(root, 'readset', '--kb', '1', tdir()).out) && fill.every(id => wdj(root, 'scope', '--json').j.truths.owed.indexOf(id) < 0), 'R10: the swept run closes — every group attested, nothing left in scope', rounds)
}

// ---- R12 (residual). the latest record of an item decides, even when it is not a valid decision -----------------
{
  groups++
  const root = makeMine()
  newCard(root, '담당자는 기한이 없다고 말했다', LSAY, ['발언'])
  writeFileSync(join(root, '.weavedoc-state', 'migration-v4-worklist.json'), JSON.stringify({ version: 1, created: today, from_schema: 3, to_schema: 4, counts: {}, items: { attribution_or_history_claims: ['t001'] }, notes: [] }, null, 2) + '\n')
  const cl = join(root, 'truths', 'changelog.md')
  const state = () => wdj(root, 'migrate', 'v4', '--worklist', '--json').j?.kinds?.find(k => k.kind === 'attribution_or_history_claims')
  const kept = '- v4-cleanup attribution_or_history_claims t001: kept — 발언 자체가 기록 대상\n'
  writeFileSync(cl, kept + '- v4-cleanup attribution_or_history_claims t001: left open\n')
  check(state()?.closed === 0, 'R12: kept, then a later "left open" with no why — not closed (the latest record is not a decision)', state())
  writeFileSync(cl, kept + '- v4-cleanup attribution_or_history_claims t001: unresolved — 다시 볼 것\n')
  check(state()?.closed === 0, 'R12: kept, then an unknown decision word — not closed', state())
  writeFileSync(cl, kept + '<!--\n- v4-cleanup attribution_or_history_claims t001: left open — 다시 볼 것\n')
  const u = state()
  check(u?.closed === 0 && u.unknown === 1, 'R12: kept, then an unclosed comment hiding the rest — unknown, never the earlier closure', u)
  writeFileSync(cl, kept + '<!-- 예시: - v4-cleanup attribution_or_history_claims t001: left open — 예시 -->\n\n```\n- v4-cleanup attribution_or_history_claims t001: left open — 예시\n```\n')
  check(state()?.closed === 1, 'R12: a closed comment or fenced example after it changes nothing', state())
}

// ---- Codex P3 re-review residuals (R1, R4, R5, R8) --------------------------------------------------------------
// R1 the schema SELECTION is an input: the mine's own .weavedoc/schema appearing or vanishing (over the
//    runtime's fallback) is read again, a change on every read refuses
// R4 a relation line outside ## Adjudications, or one whose structure does not parse (separator, side,
//    tighter), refuses every reader — never "no relation"; closed comments, fences and lines naming a
//    deleted card stay legal
// R5 an evidence file with no card grounds nothing: the material it names stays unmapped debt
// R8 a review naming material sides only reaches the judge — with no owed card, whole and swept — once,
//    in a real group, with the needed span; judged, the run ends
{
  groups++
  const root = makeMine()
  const t = newCard(root, '배송은 영업일 기준 14일 이내다', L14)
  const u = await unit(root)(t)
  writeFileSync(join(root, 'truths', 'verify-ledger.tsv'), LEDGER_HEADER + `${t}\t${u}\tverified\t1\tone-pass\t${today}\n`)
  writeFileSync(join(root, 'truths', 'other.tsv'), LEDGER_HEADER + `${t}\t${u}\tfailed\t1\tone-pass\t${today}\n`)
  const local = join(root, '.weavedoc', 'schema'); const sb = readFileSync(local, 'utf8')
  rmSync(local)   // the mine runs on the runtime's own schema (the fallback beside the bin it is run with)
  const R = async mod => import(pathToFileURL(join(REPO, '.weavedoc', 'bin', 'lib', mod)).href)
  const C = await R('current-truth.mjs'); const M = await R('mine.mjs')
  const open = () => M.openMine(join(REPO, '.weavedoc', 'bin'), root)
  const other = sb.replace(/^verify\.ledger\.file: .*$/m, 'verify.ledger.file: other.tsv')
  check(C.searchCurrent(open(), '배송', {}, {}).facts.length === 1, 'precondition: on the fallback schema the fact is verified and answers')
  const r1 = C.searchCurrent(open(), '배송', {}, { afterRead: k => { if (k === 0) writeFileSync(local, other) } })
  check(r1.ok && r1.retried === 1 && r1.facts.length === 0 && r1.blocked.some(x => x.id === t), 'R1: the mine\'s own schema appearing mid-read changes the selection — read again on it (the other ledger: failed)', r1)
  const r2 = C.searchCurrent(open(), '배송', {}, { afterRead: k => { if (k === 0) rmSync(local) } })
  check(r2.ok && r2.retried === 1 && r2.facts.length === 1, 'R1: and vanishing — read again on the fallback', r2)
  const r3 = C.searchCurrent(open(), '배송', {}, { afterRead: k => { if (existsSync(local)) rmSync(local); else writeFileSync(local, other) } })
  check(!r3.ok && r3.error === 'mine-changed', 'R1: a selection changing on every read refuses', r3)
  if (existsSync(local)) rmSync(local)
  const r4 = C.searchCurrent(open(), '배송', {}, {})
  check(r4.ok && r4.retried === 0 && r4.facts.length === 1, 'R1: a fixed fallback needs no extra read')
}
{
  groups++
  const root = makeMine()
  const a = newCard(root, '배송은 영업일 기준 14일 이내다', L14)
  const b = newCard(root, '배송은 영업일 기준 7일 이내다', L7)
  const vp = join(root, 'truths', 'verify.md')
  const bind = `- [bind] ${a} ↔ ${b} — 두 기한이 함께 적용된다 (tighter: ${b}) (${today}, run 1)`
  const refused = why => { const s = wdj(root, 'search', '--json', '14일'); const l = wdj(root, 'list', '--json'); const p = wd(root, 'pull', '14일'); return s.j?.error === 'relations-unreadable' && l.j?.error === 'relations-unreadable' && p.rc === 1 }
  const codes = () => { const v = JSON.parse(wd(root, 'validate', '--json').stdout); return v.diagnostics.map(d => d.code) }
  for (const [why, body] of [
    ['a bind line moved under another section', verifyMd('') + `\n## Notes\n${bind}\n`],
    ['a bind line whose separator is not " — "', verifyMd(bind.replace(' — ', ' - ') + '\n')],
    ['a bind line whose other side is not an id', verifyMd(bind.replace(` ↔ ${b}`, ' ↔ garbled') + '\n')],
    ['a bind line with no tighter', verifyMd(bind.replace(` (tighter: ${b})`, '') + '\n')],
    ['a bind line whose tighter is not one of its sides', verifyMd(bind.replace(`(tighter: ${b})`, '(tighter: t777)') + '\n')]
  ]) {
    writeFileSync(vp, body)
    check(refused(why), `R4: ${why} — search, list and pull refuse (the pair is unknown, not none)`, wdj(root, 'search', '--json', '14일').j)
    check(codes().includes('ADJ-RELATION-MALFORMED'), `R4: validate names it (${why})`, codes())
  }
  for (const [why, body] of [
    ['a closed comment holding an example', verifyMd(`<!-- ${bind.replace(' — ', ' - ')} -->\n${bind}\n`)],
    ['a fenced example', verifyMd('```\n' + bind.replace(' ↔ ', ' ↔ garbled ↔ ') + '\n```\n' + bind + '\n')],
    ['a line naming a card deleted since (history)', verifyMd(`${bind}\n- [record] ${a} ↔ t099 — 지워진 카드와의 옛 판정 (2026-10-01, run 1)\n`)]
  ]) {
    writeFileSync(vp, body)
    const s = wdj(root, 'search', '--json', '14일').j
    check(s?.ok && s.facts[0]?.relations.some(r => r.verdict === 'bind' && r.tighter === b) && !codes().includes('ADJ-RELATION-MALFORMED'), `R4: ${why} stays legal — the real bind still travels`, s)
  }
  // a legitimate replacement afterwards: the replaced card's old line stays, the survivor still answers
  writeFileSync(vp, verifyMd(`${bind}\n`))
  const ad = wd(root, 'adjudicate', file(root, JSON.stringify({ verdict: 'replaced', cards: [a, b], from: b, to: a, issue: '7일은 14일로 바뀌었다', said: '14일이 맞다' }) + '\n'), '--findings', file(root, JSON.stringify({ issue: 'x', kind: 'contradiction', cards: [a, b] }) + '\n'))
  const s2 = wdj(root, 'search', '--json', '14일').j
  check(ad.rc === 0 && s2?.ok && s2.facts[0]?.id === a, 'R4: after a legitimate replaced the old bind line naming the deleted card is history — the survivor answers', [ad.out, s2])
}
{
  groups++
  const root = makeMine({ mats: { m001: BODY, m002: '# 회의\n\n## 납기\n\n설치는 2일 안에 끝낸다.\n' } })
  const t = newCard(root, '배송은 영업일 기준 14일 이내다', L14)
  writeFileSync(join(root, 'truths', 'coverage.md'), `## m001\n- 납기 → ${t}\n`)
  const ev = readFileSync(join(root, 'truths', 'evidence', `${t}.json`), 'utf8')
  writeFileSync(join(root, 'truths', 'evidence', 't999.json'), ev.split(t).join('t999').split('"m001"').join('"m002"'))
  const l = wdj(root, 'list', '--json').j
  check(l?.summary?.materials?.unmapped_ids?.includes('m002'), 'R5: an evidence file with no card grounds nothing — the material it names is still unmapped debt', l?.summary?.materials)
  const C = await lib(root, 'current-truth.mjs')
  const r = C.listCurrent(await mineOf(root), {}, { afterRead: k => { if (k === 0) rmSync(join(root, 'truths', 'evidence', 't999.json')) } })
  check(r.ok && r.summary.materials.unmapped_ids.includes('m002'), 'R5: removing that orphan mid-read changes nothing the answer rested on', r.summary?.materials)
  const st = wd(root, 'status')
  check(/1 material\(s\) with no coverage record and no card: m002/.test(st.out), 'R5: status reads the same population', st.out)
}
const sideMine = async ({ owed = false } = {}) => {
  const M2 = '# 회의\n\n## 납기\n\n배송은 영업일 기준 10일 이내라고 들었다.\n\n## 기타\n\n다른 이야기.\n'
  const { root, fill } = await currencyMine({ fillers: true })
  mkdirSync(join(root, 'materials', 'm002'), { recursive: true })
  writeFileSync(join(root, 'materials', 'm002', 'converted.md'), material('m002', M2))
  // the pair: two material sections, no card (a pre-v4 record kept as such by migration)
  const line = '- [record] m001 §납기 ↔ m002 §납기 — 계약서와 회의록의 납기 문장이 다르다 (2026-10-01, run 1)'
  writeFileSync(join(root, 'truths', 'verify.md'), verifyMd(`${line}\n`).replace('round: 1', 'round: 2'))   // this run is 2; the pre-v4 line is run 1's
  writeFileSync(join(root, '.weavedoc-state', 'currency-review.json'), JSON.stringify({ version: 1, pending: [{ id: 'r001', verdict: 'record', cards: [], sides: [{ material: 'm001', location: '납기' }, { material: 'm002', location: '납기' }], line_sha: sha(Buffer.from(line, 'utf8')), said: null }] }, null, 2) + '\n')
  if (owed) newCard(root, '대금은 계약 후 30일 안에 지급한다', LPAY, ['대금'])
  wd(root, 'reindex')
  return { root, line, fill }
}
{
  groups++
  for (const [owed, kb] of [[false, null], [false, '1'], [true, null], [true, '1']]) {
    const { root, line } = await sideMine({ owed })
    const d = tdir()
    const r = wd(root, 'readset', ...(kb ? ['--kb', kb] : []), d)
    const cj = jl(join(d, 'currency.jsonl'))
    const c = cj?.[0]
    const groupsN = existsSync(join(d, 'groups.txt')) ? readFileSync(join(d, 'groups.txt'), 'utf8').split('\n').filter(Boolean).length : 0
    check(r.rc === 0 && !/nothing in scope/.test(r.out) && cj?.length === 1 && Number.isInteger(c.group) && c.group >= 1 && (groupsN === 0 ? c.group === 1 : c.group <= groupsN), `R8: a review with material sides only reaches the judge — owed ${owed}, ${kb ? 'swept' : 'whole'} — in a real group`, [r.out, c?.group, groupsN])
    check(c?.cards.length === 0 && c.review.was === line && c.sides?.length === 2 && c.sides.every(s => typeof s.span === 'string') && c.sides[0].span.includes(L14) && c.sides[1].span.includes('10일') && !c.sides[1].span.includes('다른 이야기'), `R8: with each side's needed span only (owed ${owed}, ${kb ? 'swept' : 'whole'})`, c?.sides)
    if (!owed) check(/judge only|no card to read/.test(r.out) && !existsSync(join(d, 'read-1.md')), 'R8: with no card to read, no reading is written — the judge takes currency.jsonl alone', r.out)
    // judged from that input alone, the review closes and the run ends
    const q = s => String(s.span ?? '').split('\n').find(l => /배송/.test(l)) ?? ''
    const v = { verdict: 'compatible', cards: [], lines: (c?.sides ?? []).map(s => ({ material: s.material, location: s.location, quote: q(s) })), issue: '계약 기한과 회의록의 전언은 함께 기록된다' }
    const ad = wd(root, 'adjudicate', file(root, JSON.stringify(v) + '\n'), '--findings', file(root, JSON.stringify(c) + '\n'))
    check(ad.rc === 0 && JSON.parse(readFileSync(join(root, '.weavedoc-state', 'currency-review.json'), 'utf8')).pending.length === 0, `R8: a verdict built from the spans closes the review (owed ${owed}, ${kb ? 'swept' : 'whole'})`, ad.out)
    if (!owed) check(/nothing in scope/.test(wd(root, 'readset', ...(kb ? ['--kb', kb] : []), tdir()).out), 'R8: and the next readset has nothing to read')
  }
  const v = readFileSync(join(REPO, '.claude', 'skills', 'weavedoc-verify', 'SKILL.md'), 'utf8')
  check(/`judge only`/.test(v) && /material sides only/.test(v), 'R8 (text): the skill handles readset\'s judge-only answer', '')
}

// ---- R4 (writer compatibility): free text that quotes "(tighter: …)" is not the line's tail -----------------------
// adjudicate writes `- [v] <sides> — <issue>[ (tighter: tNNN)] (<date>, run <n>)[ (사용자: "<said>")]`; the issue and
// the user's words are free text and may quote a control field. Only the structural tail decides.
{
  groups++
  const root = makeMine()
  const a = newCard(root, '배송은 영업일 기준 14일 이내다', L14)
  const b = newCard(root, '배송은 영업일 기준 7일 이내다', L7)
  writeFileSync(join(root, 'truths', 'verify.md'), verifyMd(''))
  wd(root, 'reindex')
  const judge = v => wd(root, 'adjudicate', file(root, JSON.stringify(v) + '\n'), '--findings', file(root, JSON.stringify({ issue: 'x', kind: 'contradiction', cards: v.cards }) + '\n'))
  // a record whose user words quote an old tighter annotation
  const r1 = judge({ verdict: 'record', cards: [a, b], issue: '담당자 발언과 계약이 다르다', said: `예전 주석 (tighter: ${a})은 발언으로만 남긴다` })
  const s1 = wdj(root, 'search', '--json', '14일').j
  check(r1.rc === 0 && s1?.ok && s1.facts[0]?.relations.some(r => r.verdict === 'record' && r.tighter === null && r.with.includes(b)), 'R4 (writer): a record whose said quotes "(tighter: …)" is a record — not a damaged line', [r1.out, s1])
  // a bind whose issue quotes an old tighter; the real tighter is the writer's tail
  writeFileSync(join(root, 'truths', 'verify.md'), verifyMd(''))
  const r2 = judge({ verdict: 'bind', cards: [a, b], tighter: b, issue: `옛 주석 (tighter: ${a})은 7일 한도로 대체됐다` })
  const line = readFileSync(join(root, 'truths', 'verify.md'), 'utf8').split('\n').find(l => l.startsWith('- [bind]'))
  const s2 = wdj(root, 'search', '--json', '14일').j
  const rel = s2?.facts[0]?.relations.find(r => r.verdict === 'bind')
  check(r2.rc === 0 && line?.endsWith(`(tighter: ${b}) (${today}, run 1)`) && rel?.tighter === b, 'R4 (writer): a bind\'s tighter is its tail — never a "(tighter: …)" its issue quotes', [line, rel])
  check(rel?.issue === `옛 주석 (tighter: ${a})은 7일 한도로 대체됐다`, 'R4 (writer): the shown issue is the parsed issue, its quotes kept whole', rel)
  const h = wd(root, 'search', '--k', '1', '14일').out
  check(h.includes(`bind with ${b} (tighter: ${b})`) && h.includes(`옛 주석 (tighter: ${a})은`), 'R4 (writer): the human line shows the real tighter and the issue as written', h)
  check(!JSON.parse(wd(root, 'validate', '--json').stdout).diagnostics.some(d => d.code === 'ADJ-RELATION-MALFORMED'), 'R4 (writer): validate finds nothing wrong with lines the writer wrote')
}

// ---- R4 (grammar per verdict): a record/scoped line has no tighter field — its issue keeps whatever it ends with ---
// adjudicate writes a tighter only on a bind. On a record or scoped line a trailing "(tighter: …)" is the issue's own
// text (byte-identical to a misplaced field, so it cannot be told apart): the issue keeps it, tighter is null.
{
  groups++
  const root = makeMine()
  const a = newCard(root, '배송은 영업일 기준 14일 이내다', L14)
  const b = newCard(root, '배송은 영업일 기준 7일 이내다', L7)
  wd(root, 'reindex')
  for (const verdict of ['record', 'scoped']) {
    writeFileSync(join(root, 'truths', 'verify.md'), verifyMd(''))
    const issue = `옛 주석은 (tighter: ${a})`
    const r = wd(root, 'adjudicate', file(root, JSON.stringify({ verdict, cards: [a, b], issue }) + '\n'), '--findings', file(root, JSON.stringify({ issue: 'x', kind: 'contradiction', cards: [a, b] }) + '\n'))
    const line = readFileSync(join(root, 'truths', 'verify.md'), 'utf8').split('\n').find(l => l.startsWith(`- [${verdict}]`))
    const s = wdj(root, 'search', '--json', '14일').j
    const rel = s?.facts?.[0]?.relations.find(x => x.verdict === verdict)
    check(r.rc === 0 && line?.endsWith(`— ${issue} (${today}, run 1)`) && s?.ok && rel?.tighter === null && rel.issue === issue, `R4 (grammar): a ${verdict} whose issue ends in "(tighter: …)" reads as written — the issue whole, no tighter`, [line, s?.error ?? rel])
    check(!JSON.parse(wd(root, 'validate', '--json').stdout).diagnostics.some(d => d.code === 'ADJ-RELATION-MALFORMED'), `R4 (grammar): validate finds nothing wrong with the ${verdict} line the writer wrote`)
  }
}

if (failed.length) { console.log(failed.join('\n---\n')); console.log(`FAILED ${failed.length}`); process.exit(1) }
console.log(`current-truth-p3fix-properties: groups=${groups} cases=${cases}`)
