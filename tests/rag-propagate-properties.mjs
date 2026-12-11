// Material-level propagation to documents (`weavedoc propagate`). 0.12.0: the mine is schema
// 4, and a document's ground is its cited ∪ required facts — so what marks it is a change to the
// EVIDENCE materials of those facts (primary, corroborating, legacy). A new material with no card
// grounds no document and marks none: 0.11's "every document impact-unknown" branch was the fragments
// answer path, which schema 4 does not have. Pinned on throwaway schema-4 mines:
//   1 the record, the no-op, and a new material that marks nothing (but is listed as a change)
//   2 certain staleness: re-conversion, retraction, a correction of a cited material — only the
//     documents resting on it
//   3 the interrupted hand-over resumes; an absent record marks every document once; a damaged record
//     blocks validate and the run
//   4 what propagation never touches; the capabilities
//   5 an activation (collected → converted, retracted → converted) of a cited material is certain; a
//     second reason stays valid UTF-8
// 0.11's displacement and release groups left with displace (refused on schema 4). Exact totals at the
// end are the vacuity guard.
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { lib, makeMine, material, wd } from './v4-fixture.mjs'

let cases = 0; let groups = 0
const failed = []
const check = (cond, msg, input = '') => {
  cases++
  if (process.env.WD_PROP_COLLECT && !cond) { failed.push(`${msg}\n  INPUT=${JSON.stringify(input).slice(0, 600)}`); return }
  assert.ok(cond, `${msg}\nINPUT=${typeof input === 'string' ? input : JSON.stringify(input).slice(0, 2000)}`)
}
const plan = (id, cited, tags = []) => `---\ndoc_id: ${id}\ndoc_type: report\ntone: 보고체\nstatus: drafting\ncited_truths: [${cited.join(', ')}]\nscope_tags: [${tags.join(', ')}]\n---\n# ${id}\n`
const MATS = { m001: { body: '# 계약\n\n납기는 9월 30일이다.\n' }, m002: { body: '# 회의\n\n배터리 교체 주기는 6개월이다.\n' } }
const CARDS = { t001: { claim: '납기는 9월 30일이다', source: 'm001', location: '§계약', quote: '납기는 9월 30일이다.', tags: ['납기'] }, t002: { claim: '배터리 교체 주기는 6개월이다', source: 'm002', location: '§회의', quote: '배터리 교체 주기는 6개월이다.', tags: ['배터리'] } }
function mk ({ record = true } = {}) {
  const root = makeMine(MATS, CARDS)
  // init creates the record before anything else exists; a run with no documents only records.
  if (record) wd(root, 'propagate')
  for (const [d, cited, tags] of [['d1', ['t001'], ['납기']], ['d2', ['t002'], ['배터리']]]) { mkdirSync(join(root, 'documents', d)); writeFileSync(join(root, 'documents', d, 'plan.md'), plan(d, cited, tags)) }
  return root
}
const prop = (root, ...a) => JSON.parse(wd(root, 'propagate', '--json', ...a).stdout)
const planOf = (root, d) => readFileSync(join(root, 'documents', d, 'plan.md'), 'utf8')
const resetPlans = root => { for (const [d, c, t] of [['d1', ['t001'], ['납기']], ['d2', ['t002'], ['배터리']]]) writeFileSync(join(root, 'documents', d, 'plan.md'), plan(d, c, t)) }
// gather's shape: the conversion and its catalog row (status mirrored)
const setMat = (root, id, body, extra = {}) => {
  mkdirSync(join(root, 'materials', id), { recursive: true }); writeFileSync(join(root, 'materials', id, 'converted.md'), material(id, body, extra))
  const cat = join(root, 'catalog.md'); const rows = readFileSync(cat, 'utf8').split('\n').filter(l => !l.startsWith(`| ${id} |`) && l !== '')
  writeFileSync(cat, [...rows, `| ${id} | 자료 ${id} | 회의록 | file | ${extra.status ?? 'converted'} |`].join('\n') + '\n')
}

// group 1 — the record, the no-op, a new material that marks nothing.
{
  groups++
  const root = mk()
  check(existsSync(join(root, '.weavedoc-state', 'propagation.json')), 'the first run on a mine records the state', '')
  check(/status: drafting/.test(planOf(root, 'd1')), 'the first run with a record started fresh marks nothing — it had nothing earlier to compare', planOf(root, 'd1'))
  check(wd(root, 'propagate').out.includes('nothing changed'), 'a run with no material change marks nothing', '')
  setMat(root, 'm003', '# 신규\n\n배터리는 리튬 전지를 쓴다.\n')
  const c = prop(root, '--check')
  check(c.ok && c.check && c.changes.includes('m003') && c.marked.length === 0, 'a new material with no card is a change of the mine and marks no document — it grounds none', c)
  const r = prop(root)
  check(r.ok && r.marked.length === 0 && /status: drafting/.test(planOf(root, 'd1')) && /status: drafting/.test(planOf(root, 'd2')), 'the run records it and leaves every plan as it was', r)
  check(!wd(root, 'status').out.includes('propagation owed') && wd(root, 'propagate').out.includes('nothing changed'), 'after the run nothing is owed, and running again changes nothing', '')
  check(wd(root, 'validate').rc === 0, 'the mine validates', wd(root, 'validate').out)
}

// group 2 — certain staleness: re-conversion, retraction, correction — only the documents resting on it.
{
  groups++
  const root = mk()
  setMat(root, 'm001', '# 계약\n\n납기는 9월 30일이다.\n\n지체상금은 0.05%이다.\n')
  check(wd(root, 'status').out.includes('propagation owed'), 'status names the owed propagation', '')
  let r = prop(root)
  check(r.marked.length === 1 && r.marked[0].doc === 'd1' && r.marked[0].certain && /cited evidence changed: m001 re-converted/.test(r.marked[0].reason), 'a re-converted evidence material makes the document resting on it stale with certainty — and only that one', r.marked)
  check(/status: stale\nstale_reason: "\d{4}-\d{2}-\d{2} cited evidence changed: m001 re-converted/.test(planOf(root, 'd1')) && /status: drafting/.test(planOf(root, 'd2')), 'the plan carries status stale and the reason; the other plan is untouched', planOf(root, 'd1'))
  resetPlans(root)
  setMat(root, 'm002', '# 회의\n\n배터리 교체 주기는 6개월이다.\n', { status: 'retracted' })
  r = prop(root)
  check(r.marked.length === 1 && r.marked[0].doc === 'd2' && r.marked[0].certain && /m002 retracted/.test(r.marked[0].reason), 'a retraction is certain for the documents resting on it', r.marked)
  resetPlans(root)
  setMat(root, 'm002', '# 회의\n\n배터리 교체 주기는 6개월이다.\n')
  prop(root); resetPlans(root)
  setMat(root, 'm004', '# 정정\n\n배터리 교체 주기는 12개월이다.\n', { corrects: '[m002 §회의]' })
  r = prop(root)
  check(r.marked.length === 1 && r.marked[0].doc === 'd2' && r.marked[0].certain && /corrected by m004/.test(r.marked[0].reason), 'a correction material is certain for the documents resting on what it corrects, and touches no other', r.marked)
}

// group 3 — the interrupted hand-over resumes; an absent record marks everything once; a damaged record blocks.
{
  groups++
  const root = mk()
  setMat(root, 'm001', '# 계약\n\n납기는 9월 30일이다.\n\n추가 문장이다.\n')
  const { openMine } = await lib(root, 'mine.mjs')
  const { propagate } = await lib(root, 'cmd-propagate.mjs')
  const m = openMine(join(root, '.weavedoc', 'bin'), root)
  const before = readFileSync(join(root, '.weavedoc-state', 'propagation.json'), 'utf8')
  let threw = false
  try { propagate(m, {}, { beforeRecord: () => { throw new Error('stop') } }) } catch { threw = true }
  check(threw && /status: stale/.test(planOf(root, 'd1')) && readFileSync(join(root, '.weavedoc-state', 'propagation.json'), 'utf8') === before, 'a stop after marking leaves the record unchanged', '')
  check(wd(root, 'status').out.includes('propagation owed'), 'the stop is visible as owed propagation', '')
  const again = prop(root)
  check(again.ok && again.marked.length === 1 && /stale_reason: "[^"]*m001[^"]*"/.test(planOf(root, 'd1')) && !/·.*m001 re-converted.*·.*m001 re-converted/.test(planOf(root, 'd1')), 'the resumed run marks the same document and records the state, without doubling the reason', planOf(root, 'd1'))
  check(readFileSync(join(root, '.weavedoc-state', 'propagation.json'), 'utf8') !== before && wd(root, 'propagate').out.includes('nothing changed'), 'after the resume the record is current', '')
  const fresh = mk({ record: false })
  const r = prop(fresh)
  check(r.record === 'absent' && r.marked.length === 2 && r.marked.every(x => /no propagation record yet/.test(x.reason)), 'with no record and documents present, every document is marked once', r)
  check(existsSync(join(fresh, '.weavedoc-state', 'propagation.json')), 'and the record is created', '')
  writeFileSync(join(fresh, '.weavedoc-state', 'propagation.json'), '{"version":1}')
  check(wd(fresh, 'validate').out.includes('[STATE-MALFORMED]') && prop(fresh).ok === false, 'a damaged record blocks validate and the run', '')
}

// group 4 — what propagation never touches; the capabilities.
{
  groups++
  const root = mk()
  const { openMine } = await lib(root, 'mine.mjs')
  const { contextDigestFor } = await lib(root, 'truth-model.mjs')
  const m = openMine(join(root, '.weavedoc', 'bin'), root)
  const cd = contextDigestFor(m, 'd1')
  const card = readFileSync(join(root, 'truths', 't001.md'), 'utf8'); const ev = readFileSync(join(root, 'truths', 'evidence', 't001.json'), 'utf8')
  setMat(root, 'm001', '# 계약\n\n납기는 9월 30일이다.\n\n추가 문장이다.\n')
  wd(root, 'propagate')
  check(/status: stale/.test(planOf(root, 'd1')), 'precondition: d1 was marked')
  writeFileSync(join(root, 'materials', 'm001', 'converted.md'), material('m001', '# 계약\n\n납기는 9월 30일이다.\n'))
  check(contextDigestFor(m, 'd1') === cd, 'the stale stamp and its reason do not move the document\'s contextDigest', '')
  check(!existsSync(join(root, 'documents', 'd1', 'review.md')) && !existsSync(join(root, 'truths', 'verify.md')), 'no review and no verify is run or written', '')
  check(readFileSync(join(root, 'truths', 't001.md'), 'utf8') === card && readFileSync(join(root, 'truths', 'evidence', 't001.json'), 'utf8') === ev && !existsSync(join(root, 'truths', 't003.md')), 'no card or evidence is extracted or touched', '')
  const v = JSON.parse(wd(root, 'version', '--json').stdout)
  check(['search', 'selected-map', 'propagate', 'current-truth'].every(c => v.capabilities.includes(c)) && !v.capabilities.includes('displaced'), 'version advertises what ships — and no longer displaced (displace has no schema-4 role)', v)
}

// group 5 — an activation of a cited material is certain; a second reason stays UTF-8.
{
  groups++
  const root = mk()
  setMat(root, 'm002', '# 회의\n\n배터리 교체 주기는 6개월이다.\n', { status: 'collected' })
  prop(root); resetPlans(root)
  setMat(root, 'm002', '# 회의\n\n배터리 교체 주기는 6개월이다.\n')
  let r = prop(root, '--check')
  check(r.changes.includes('m002') && r.marked.length === 1 && r.marked[0].doc === 'd2' && r.marked[0].certain && /m002 activated: collected → converted/.test(r.marked[0].reason), 'collected → converted (same body) of a cited material is certain for the document resting on it', r)
  prop(root); resetPlans(root)
  setMat(root, 'm002', '# 회의\n\n배터리 교체 주기는 6개월이다.\n', { status: 'retracted' })
  prop(root); resetPlans(root)
  setMat(root, 'm002', '# 회의\n\n배터리 교체 주기는 6개월이다.\n')
  r = prop(root, '--check')
  check(r.marked.length === 1 && r.marked[0].doc === 'd2' && r.marked[0].certain && /m002 activated: retracted → converted/.test(r.marked[0].reason), 'retracted → converted is an activation too', r.marked)
  // R6 — a second, different reason on an already-stale document keeps the file valid UTF-8.
  const { _forTests } = await lib(root, 'cmd-propagate.mjs')
  const once = _forTests.staleFrontmatter(Buffer.from(plan('d9', [])).toString('latin1'), '2026-11-07 first material change')
  const twice = _forTests.staleFrontmatter(once, '2026-11-07 두 번째 변경')
  let decoded = null
  try { decoded = new TextDecoder('utf-8', { fatal: true }).decode(Buffer.from(twice, 'latin1')) } catch {}
  check(decoded !== null && decoded.includes('first material change · 2026-11-07 두 번째 변경'), 'the joined reason decodes as UTF-8 with its separator', decoded ?? twice)
}

if (failed.length) { for (const f of failed) console.log(`FAIL ${f}`); process.exitCode = 1 }
console.log(`rag-propagate-properties: groups=${groups} cases=${cases}`)
