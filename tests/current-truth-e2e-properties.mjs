// Schema 4, P3-B — the user flows on the current-truth contract, end to end, on throwaway mines built the
// way the skills say (init's steps, gather's material shape, map's change files):
//   1 a new mine, made by init's steps, is born schema 4 and validates clean; after gather the new
//     material is cleanup debt (unmapped, no fact, a source lead only) — never an answer
//   2 the shipped example change file (templates/truth-change.json) runs as written
//   3 a correction 7 → 14 through map's correction review: the correcting material stops the 7 from
//     answering; the review skeleton applied unread writes nothing; the decided review replaces it; ask's
//     lookup answers 14 only; the history restores 7 and the ruling
//   4 a value only an evidence quote holds is not an answer; search --sources finds it as a lead
//   5 plan: a section's range read with list, its must: facts in required_truths, every gate — malformed,
//     doubled, unsynced, out of scope, required and ineligible, required and uncited
//   6 a conflict ruling is ONE truth apply (the fact and the entry together), its history keeps the
//     ruling and the change log keeps the rejected candidate whole (what map's "a rejected value comes
//     back" reads)
//   7 after migrate v4: the worklist judged against the mine now — a reviewed correction closes its item,
//     a heuristic item closes only by a recorded v4-cleanup line
//   8 both harnesses: the skill copies are identical, every runtime call a skill spells is a real command
//     and mode, the pointer blocks agree and point at current facts
//   9 a judged pair (record, bind) travels with the fact as relations and related sides; verify.md is in
//     the snapshot
// Exact totals at the end are the vacuity guard.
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
let nf = 0
const file = (root, text) => { const p = join(root, '..', `e2e-${process.pid}-${nf++}`); writeFileSync(p, text); temps.push(p); return p }
const apply = (root, obj) => wd(root, 'truth', 'apply', file(root, JSON.stringify(obj)))
const alloc = root => /t[0-9]{3,}/.exec(wd(root, 'alloc', 'truth').out)[0]
const vjson = root => { const r = wd(root, 'validate', '--json'); return { rc: r.rc, ...JSON.parse(r.stdout) } }
const codes = v => v.diagnostics.map(d => d.code)
const wcodes = v => v.warnings.map(d => d.code)
const tree = root => {
  const out = []
  const walk = d => { for (const n of readdirSync(join(root, d), { withFileTypes: true })) { const p = d ? `${d}/${n.name}` : n.name; if (p === '.weavedoc' || n.name.endsWith('.lock')) continue; if (n.isDirectory()) { out.push(`${p}/`); walk(p) } else out.push(`${p} ${sha(readFileSync(join(root, p)))}`) } }
  walk('')
  return out.sort().join('\n')
}
const T = p => readFileSync(join(REPO, '.weavedoc', 'templates', p), 'utf8')

// init's steps (weavedoc-init §3): the templates, then version 4 in both, the three state files and
// propagation.json, the four folders with their markers, reindex.
function initMine () {
  const root = mkdtempSync(join(tmpdir(), 'wd-e2e-'))
  temps.push(root)
  cpSync(join(REPO, '.weavedoc'), join(root, '.weavedoc'), { recursive: true, filter: s => !s.endsWith('mine.lock') })
  writeFileSync(join(root, '.weavedoc', 'config.yaml'), T('config.yaml').replace(/^version: 3$/m, 'version: 4'))
  writeFileSync(join(root, 'project.md'), T('project.md').replace(/^version: 3$/m, 'version: 4').replace('{ko|en}', 'ko').replace('{one-line placeholder — filled in as the mine grows}', '시험 원천.'))
  mkdirSync(join(root, '.weavedoc-state'))
  writeFileSync(join(root, '.weavedoc-state', 'conflicts.json'), '{\n  "version": 1,\n  "open": []\n}\n')
  writeFileSync(join(root, '.weavedoc-state', 'id-sequences.json'), '{\n  "version": 1,\n  "next": {\n    "conflict": 1,\n    "material": 1,\n    "truth": 1\n  }\n}\n')
  writeFileSync(join(root, '.weavedoc-state', 'currency-review.json'), '{\n  "version": 1,\n  "pending": []\n}\n')
  writeFileSync(join(root, '.weavedoc-state', 'propagation.json'), '{\n  "version": 1,\n  "materials": {},\n  "displaced": []\n}\n')
  for (const d of ['inbox', 'materials', 'truths', 'documents']) { mkdirSync(join(root, d)); writeFileSync(join(root, d, '.gitkeep'), '') }
  wd(root, 'reindex')
  return root
}
// gather's material shape (the template filled, schema 4: no answer_basis line)
function gather (root, body, extra = {}) {
  const id = /m[0-9]{3,}/.exec(wd(root, 'alloc', 'material').out)[0]
  let t = T('material.md').replace(/^answer_basis:.*\n/m, '')
    .replace('{m<NNN>}', id).replace('{human-readable name}', `자료 ${id}`).replace('{file|user-answer|prior-doc|conversation|research}', 'file')
    .replace('{one of project.md roles}', '회의록').replace('[{topic}, {topic}]', '[시험]').replace('{pdf|docx|xlsx|image|md|...}', 'md')
    .replace('{where the original came from}', `inbox/${id}.md`).replace('{YYYY-MM-DD}', '2026-11-17').replace('{collected|converted|verified|used|retracted}', 'converted')
    .replace('{2-3 line summary}', '시험 자료')
  t = t.replace(/\n---\n[\s\S]*$/, '\n---\n')   // the template's own comment body goes; the conversion follows
  for (const [k, v] of Object.entries(extra)) t = t.replace(/\n---\n$/, `\n${k}: ${v}\n---\n`)
  mkdirSync(join(root, 'materials', id))
  writeFileSync(join(root, 'materials', id, 'converted.md'), t + body)
  const cat = join(root, 'catalog.md')
  if (!existsSync(cat)) writeFileSync(cat, '| id | title | role | origin | status |\n|---|---|---|---|---|\n')
  appendFileSync(cat, `| ${id} | 자료 ${id} | 회의록 | file | converted |\n`)
  // gather appends a new role to project.md roles silently
  const pj = join(root, 'project.md'); const pt = readFileSync(pj, 'utf8')
  if (/^roles: \[\]/m.test(pt)) writeFileSync(pj, pt.replace(/^roles: \[\]/m, 'roles: [회의록]'))
  return id
}
const lineOf = (root, mid, text) => readFileSync(join(root, 'materials', mid, 'converted.md'), 'utf8').split('\n').indexOf(text) + 1
const L7 = '배송은 영업일 기준 7일 이내다.'; const L14 = '배송은 영업일 기준 14일 이내다.'; const LINST = '설치는 배송 다음 날 2일 안에 끝낸다.'

// ---- 1. a new mine, then a new material -----------------------------------------------------------------
{
  groups++
  const root = initMine()
  const v0 = vjson(root)
  check(v0.rc === 0 && v0.schema_version === 4 && codes(v0).length === 0, 'a mine made by init\'s steps is schema 4 and validates clean', v0.diagnostics)
  check(/capabilities:.*current-truth/.test(wd(root, 'version').out), 'the runtime advertises current-truth')
  const m = gather(root, `# 계약\n\n## 납기\n\n${L7}\n`)
  const c = wd(root, 'census')
  check(/unmapped/.test(c.out) && c.out.includes(m), 'after gather the material is unmapped work (cleanup debt)', c.out)
  const s = wdj(root, 'search', '--json', '배송')
  check(s.j.ok && s.j.facts.length === 0 && s.j.none_found, 'it is not an answer: search finds no fact', s.j)
  const src = wdj(root, 'search', '--sources', '--json', '배송')
  check(src.j.hits.some(h => h.kind === 'material-line' && h.material === m), 'search --sources finds it as a cleanup lead', src.j)
  check(/current truths \(standard\): 0 of 0 eligible/.test(wd(root, 'status').out), 'status says nothing is adopted yet')
  check(vjson(root).rc === 0, 'and the mine still validates')
}

// ---- 2. the shipped example change file runs as written ------------------------------------------------------
{
  groups++
  const root = initMine()
  const m = gather(root, '# 계약서\n\n## 위약\n\n제7조 위약금은 10%로 한다.\n')
  check(m === 'm001' && alloc(root) === 't001', 'the example names m001 and t001 — a fresh mine grants exactly those')
  const ex = join(REPO, '.weavedoc', 'templates', 'truth-change.json')
  const r = wd(root, 'truth', 'apply', ex)
  check(r.rc === 0, 'templates/truth-change.json applies through truth apply', r.out)
  const f = wdj(root, 'search', '--json', '위약금').j.facts[0]
  check(f?.id === 't001' && f.claim === '위약금은 계약 금액의 10%다' && f.cite.location === '제7조', 'and its fact answers', f)
  wd(root, 'reindex')
  writeFileSync(join(root, 'truths', 'coverage.md'), '## m001\n- 제7조 → t001\n')
  const v = vjson(root)
  check(v.rc === 0, 'the mine validates after it', v.diagnostics)
}

// ---- 3. a correction 7 → 14 through the correction review ----------------------------------------------------
{
  groups++
  const root = initMine()
  const m1 = gather(root, `# 계약\n\n## 납기\n\n${L7}\n\n## 대금\n\n대금은 계약 후 30일 안에 지급한다.\n`)
  const t1 = alloc(root); const t2 = alloc(root)
  check(apply(root, { key: `user:${t1}:create`, reason: '납기', ops: [{ op: 'put', truth: t1, expect: 'absent', card: { claim: '배송은 영업일 기준 7일 이내다', tags: ['일정'] }, evidence: [{ role: 'primary', material: m1, location: '§납기', lines: `${lineOf(root, m1, L7)}-${lineOf(root, m1, L7)}` }] }] }).rc === 0, 'a fact made the way map makes it (lines copied by code)')
  check(apply(root, { key: `user:${t2}:create`, reason: '대금', ops: [{ op: 'put', truth: t2, expect: 'absent', card: { claim: '대금은 계약 후 30일 안에 지급한다', tags: ['대금'] }, evidence: [{ role: 'primary', material: m1, location: '§대금', quote: '대금은 계약 후 30일 안에 지급한다.' }] }] }).rc === 0, 'and a second one outside the corrected section')
  check(wdj(root, 'search', '--json', '배송').j.facts[0]?.claim.includes('7일'), 'before the correction: 7')
  const m2 = gather(root, `# 정정\n\n## 납기 변경\n\n${L14}\n`, { corrects: `[${m1} §납기]` })
  const s1 = wdj(root, 'search', '--json', '배송').j
  check(s1.facts.length === 0 && s1.blocked.some(r => r.id === t1 && r.category === 'uncurated'), 'the correction stops the 7 from answering at once (uncurated), with no byte of it changed', s1)
  check(wdj(root, 'search', '--json', '대금').j.facts.some(f => f.id === t2), 'a fact outside the corrected section keeps answering')
  const rv = wdj(root, 'truth', 'corrections', m2, '--json').j
  check(rv.ok && rv.facts.length === 1 && rv.facts[0].id === t1 && rv.facts[0].entries[0].verdict === 'unreviewed' && rv.skeleton.ops[0].op === 'rebind' && rv.skeleton.ops[0].why === '', 'the review lists the reached fact and a skeleton with an empty why', rv)
  const before = tree(root)
  const blind = wd(root, 'truth', 'apply', file(root, JSON.stringify(rv.skeleton)))
  check(blind.rc !== 0 && tree(root) === before, 'the skeleton applied unread writes nothing — nothing is approved in bulk', blind.out)
  const decided = { ...rv.skeleton, reason: '정정 자료 검토: 납기가 14일로 바뀜', ruling: { kind: 'user', said: '이제 14일이야' }, ops: [{ op: 'put', truth: t1, expect: rv.facts[0].unit, card: { claim: '배송은 영업일 기준 14일 이내다', tags: ['일정'] }, evidence: [{ role: 'primary', material: m2, location: '§납기 변경', lines: `${lineOf(root, m2, L14)}-${lineOf(root, m2, L14)}` }] }] }
  check(apply(root, decided).rc === 0, 'the decided review replaces the fact (same id, grounded on the correction)')
  const s2 = wdj(root, 'search', '--json', '배송').j
  check(s2.facts.length === 1 && s2.facts[0].id === t1 && s2.facts[0].claim.includes('14일') && !JSON.stringify(s2).includes('7일'), 'ask\'s lookup answers 14 only', s2)
  check(wdj(root, 'truth', 'corrections', m2, '--json').j.counts.unreviewed === 0, 'the review has nothing left')
  const h = wdj(root, 'truth', 'history', t1, '--json').j
  const last = h.entries.at(-1)
  check(last.key === rv.skeleton.key && last.before_card.includes('7일') && last.ruling?.said === '이제 14일이야' && last.state === 'committed', 'the history restores the 7 and the ruling, under the correction\'s key', last)
  wd(root, 'reindex')
  writeFileSync(join(root, 'truths', 'coverage.md'), `## ${m1}\n- 납기 → (정정됨)\n- 대금 → ${t2}\n\n## ${m2}\n- 납기 변경 → ${t1}\n`)
  const v = vjson(root)
  check(v.rc === 0, 'the mine validates after the review', v.diagnostics)
}

// ---- 4. a value only an evidence quote holds ---------------------------------------------------------------------
{
  groups++
  const root = initMine()
  const m1 = gather(root, `# 계약\n\n## 납기\n\n${L7}\n${LINST}\n`)
  const t1 = alloc(root)
  apply(root, { key: `user:${t1}:create`, reason: '납기', ops: [{ op: 'put', truth: t1, expect: 'absent', card: { claim: '배송은 영업일 기준 7일 이내다', tags: ['일정'] }, evidence: [{ role: 'primary', material: m1, location: '§납기', quote: `${L7}\n${LINST}` }] }] })
  const s = wdj(root, 'search', '--json', '설치').j
  check(s.facts.length === 0, 'the installation value sits in the quote, not in any claim: no fact', s)
  const src = wdj(root, 'search', '--sources', '--json', '설치').j
  check(src.hits.some(h => h.kind === 'evidence-quote' && h.truth === t1) && src.hits.every(h => /cleanup lead/.test(h.label)), 'search --sources finds it — as a cleanup lead (map re-atomizes it)', src)
}

// ---- 5. plan: the range, must:, and every gate --------------------------------------------------------------------
{
  groups++
  const root = initMine()
  const m1 = gather(root, `# 계약\n\n## 납기\n\n${L7}\n\n## 예외\n\n천재지변 때는 납기를 연장한다.\n\n## 대금\n\n대금은 계약 후 30일 안에 지급한다.\n`)
  const ids = []
  for (const [claim, q, tags] of [['배송은 영업일 기준 7일 이내다', L7, ['일정']], ['천재지변 때는 납기를 연장한다', '천재지변 때는 납기를 연장한다.', ['일정', '예외']], ['대금은 계약 후 30일 안에 지급한다', '대금은 계약 후 30일 안에 지급한다.', ['대금']]]) {
    const t = alloc(root); ids.push(t)
    apply(root, { key: `user:${t}:create`, reason: '시험', ops: [{ op: 'put', truth: t, expect: 'absent', card: { claim, tags }, evidence: [{ role: 'primary', material: m1, location: '§', quote: q }] }] })
  }
  const [tDue, tExc, tPay] = ids
  wd(root, 'reindex')
  writeFileSync(join(root, 'truths', 'coverage.md'), `## ${m1}\n- 본문 → ${ids.join(', ')}\n`)
  const range = wdj(root, 'list', '--json', '--tags', '일정').j
  check(range.summary.total === 2 && range.summary.eligible === 2 && range.items.every(i => i.category === 'eligible'), 'a section\'s range is read with list: two eligible facts under 일정', range.summary)
  mkdirSync(join(root, 'documents', 'd1'))
  const plan = (required, notes) => writeFileSync(join(root, 'documents', 'd1', 'plan.md'), `---\ndoc_id: d1\ndoc_type: report\ntone: 담백하게\nstatus: planned\ncited_truths: []\nscope_tags: [일정, 대금]\nrequired_truths: [${required.join(', ')}]\n---\n\n${notes}\n`)
  const note = (title, tags, must) => `# ${title}\n\n<!-- purpose: 시험 | tags: ${tags} | required${must !== null ? ` | must: ${must}` : ''} -->\n`
  plan([tExc], note('납기', '일정', tExc) + note('대금', '대금', null))
  const ok = vjson(root)
  check(ok.rc === 0 && !wcodes(ok).some(c => c.startsWith('PLAN-')), 'a plan whose section must: names the exception and whose required_truths holds it validates clean', ok.diagnostics.concat(ok.warnings))
  plan([], note('납기', '일정', tExc))
  check(codes(vjson(root)).includes('PLAN-MUST-NOT-REQUIRED'), 'a must: fact missing from required_truths is refused (the gate, the digest and propagation read required_truths)')
  plan([tExc], note('납기', '일정', `${tExc} x99`))
  check(codes(vjson(root)).includes('PLAN-MUST-NOT-ID'), 'a must: entry that is not a truth id is refused')
  plan([tExc], note('납기', '일정', `${tExc} ${tExc}`))
  check(codes(vjson(root)).includes('PLAN-MUST-DUP'), 'a must: id named twice in one note is refused')
  plan([tExc, tExc], note('납기', '일정', tExc))
  check(codes(vjson(root)).includes('PLAN-REQUIRED-DUP'), 'a required_truths id named twice is refused')
  plan([tPay], note('납기', '일정', tPay))
  check(wcodes(vjson(root)).includes('PLAN-MUST-OUT-OF-SCOPE'), 'a must: fact carrying none of the section\'s tags is warned')
  plan([tExc, tPay], note('납기', '일정', tExc))
  check(wcodes(vjson(root)).includes('PLAN-REQUIRED-NO-SECTION'), 'a required fact no section names is warned')
  plan([tExc], note('납기', '일정', tExc))
  check(wd(root, 'conflict', 'add', file(root, JSON.stringify({ targets: [tExc], candidates: [{ claim: '예외 없음', source: m1 }], created: '2026-11-17' }))).rc === 0, 'a disagreement on the required fact, recorded through the CLI')
  const inel = vjson(root)
  check(codes(inel).includes('PLAN-REQUIRED-INELIGIBLE'), 'a required fact that became contested is a separate blocking — never "requirement met"', inel.diagnostics)
  check(wdj(root, 'list', '--json', '--tags', '일정').j.summary.pending === 1, 'and list shows it pending in the section\'s range')
  check(apply(root, { key: 'conflict:c001', reason: '사용자 판정: 예외 유지', ruling: { kind: 'user', said: '예외는 그대로야' }, effects: { conflicts_remove: ['c001'] } }).rc === 0, 'the ruling lands')
  writeFileSync(join(root, 'documents', 'd1', 'final.md'), `# 납기\n\n${L7}<!-- t:${tDue} -->\n`)
  const p = readFileSync(join(root, 'documents', 'd1', 'plan.md'), 'utf8').replace('cited_truths: []', `cited_truths: [${tDue}]`)
  writeFileSync(join(root, 'documents', 'd1', 'plan.md'), p)
  check(codes(vjson(root)).includes('PLAN-REQUIRED-UNCITED'), 'a final that leaves out a required fact is refused')
}

// ---- 6. a conflict ruling is one change; the rejected value is kept for the next time -------------------------------
{
  groups++
  const root = initMine()
  const m1 = gather(root, `# 계약\n\n## 납기\n\n${L7}\n`)
  const m2 = gather(root, `# 회의\n\n## 결정\n\n${L14}\n`)
  const t1 = alloc(root)
  apply(root, { key: `user:${t1}:create`, reason: '납기', ops: [{ op: 'put', truth: t1, expect: 'absent', card: { claim: '배송은 영업일 기준 7일 이내다', tags: ['일정'] }, evidence: [{ role: 'primary', material: m1, location: '§납기', quote: L7 }] }] })
  const entry = file(root, JSON.stringify({ targets: [t1], candidates: [{ claim: '배송은 영업일 기준 7일 이내다', source: m1, location: '§납기', quote: L7, tags: ['일정'] }, { claim: '배송은 영업일 기준 14일 이내다', source: m2, location: '§결정', quote: L14, tags: ['일정'] }], created: '2026-11-17', note: '납기 불일치' }))
  check(wd(root, 'conflict', 'add', entry).rc === 0, 'map records the disagreement through the CLI')
  check(wdj(root, 'search', '--json', '배송').j.pending.some(r => r.id === t1), 'while it is open the fact is pending, never an answer')
  const unit = wdj(root, 'truth', 'evidence', t1, '--json').j.unit
  const ruling = { key: 'conflict:c001', reason: '사용자 판정: 현재값 유지', ruling: { kind: 'user', said: '7일이 맞아' }, effects: { conflicts_remove: ['c001'] } }
  check(apply(root, ruling).rc === 0, 'keep-the-current-value: one change carrying only the effect')
  check(wdj(root, 'search', '--json', '배송').j.facts.some(f => f.id === t1) && JSON.parse(readFileSync(join(root, '.weavedoc-state', 'conflicts.json'), 'utf8')).open.length === 0, 'the fact answers again and the entry is gone — together')
  const log = readFileSync(join(root, 'truths', 'history', 'changes.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l)).find(e => e.key === 'conflict:c001')
  check(log && log.ruling.said === '7일이 맞아' && log.effects.conflicts_remove[0].entry?.candidates?.some(c => c.claim.includes('14일')), 'the change log keeps the ruling and the rejected candidate whole — what a re-collection is compared with', log)
  check(wdj(root, 'truth', 'history', t1, '--json').j.entries.some(e => e.key === 'conflict:c001' && e.ruling?.said === '7일이 맞아'), 'and the fact\'s own history names the ruling')
  check(typeof unit === 'string' && /^[0-9a-f]{64}$/.test(unit), 'truth evidence carries the unit a change expects')
}

// ---- 7. after migrate v4: the worklist -------------------------------------------------------------------------------
{
  groups++
  const root = initMine()
  // the same mine as schema 3, the way a v3 mine looks before the move: the materials gathered (the
  // allocator still runs while it is v4), the v3 cards written, then both version records set to 3 —
  // and no ordinary command after that: this runtime refuses a v3 mine toward migrate v4 (0.12.0 gate)
  const m1 = gather(root, `# 계약\n\n## 납기\n\n${L7}\n\n## 대금\n\n대금은 60일이라고 했다.\n`)
  const m2 = gather(root, `# 정정\n\n## 납기\n\n${L14}\n`, { corrects: `[${m1} §납기]` })
  writeFileSync(join(root, 'truths', 't001.md'), `---\nid: t001\nclaim: "배송은 영업일 기준 7일 이내다"\nsource: ${m1}\nlocation: "§납기"\ntags: [일정]\n---\n\n${L7}\n`)
  writeFileSync(join(root, 'truths', 't002.md'), `---\nid: t002\nclaim: "대금은 60일이라고 했다"\nsource: ${m1}\nlocation: "§대금"\ntags: [대금]\n---\n\n대금은 60일이라고 했다.\n`)
  writeFileSync(join(root, '.weavedoc-state', 'id-sequences.json'), '{\n  "version": 1,\n  "next": {\n    "conflict": 1,\n    "material": 3,\n    "truth": 3\n  }\n}\n')
  writeFileSync(join(root, 'truths', 'coverage.md'), `## ${m1}\n- 본문 → t001, t002\n\n## ${m2}\n- skipped: 본문 — 정정 문구뿐\n`)
  writeFileSync(join(root, '.weavedoc', 'config.yaml'), readFileSync(join(root, '.weavedoc', 'config.yaml'), 'utf8').replace(/^version: 4$/m, 'version: 3'))
  writeFileSync(join(root, 'project.md'), readFileSync(join(root, 'project.md'), 'utf8').replace(/^version: 4$/m, 'version: 3'))
  check(/migrate v4/.test(wd(root, 'scope').out), 'the v3 mine is refused toward migrate v4 before the move')
  const mg = wd(root, 'migrate', 'v4', '--apply')
  check(mg.rc === 0, 'the v3 mine moves', mg.out)
  const w0 = wdj(root, 'migrate', 'v4', '--worklist', '--json').j
  const kind = (w, k) => w.kinds.find(x => x.kind === k)
  check(w0.ok && kind(w0, 'corrections_to_review').open === 1 && kind(w0, 'attribution_or_history_claims').open === 1 && kind(w0, 'attribution_or_history_claims').heuristic, 'the worklist names the correction to review and the attribution-shaped claim (heuristic)', w0.kinds)
  const rv = wdj(root, 'truth', 'corrections', m2, '--json').j
  const decided = { ...rv.skeleton, reason: '전환 후 정정 검토', ops: [{ op: 'put', truth: 't001', expect: rv.facts[0].unit, card: { claim: '배송은 영업일 기준 14일 이내다', tags: ['일정'] }, evidence: [{ role: 'primary', material: m2, location: '§납기', quote: L14 }] }] }
  check(apply(root, decided).rc === 0, 'the correction review decides it')
  const w1 = wdj(root, 'migrate', 'v4', '--worklist', '--json').j
  check(kind(w1, 'corrections_to_review').open === 0 && kind(w1, 'attribution_or_history_claims').open === 1, 'its item closes from the files; the heuristic one does not close by itself', w1.kinds)
  appendFileSync(join(root, 'truths', 'changelog.md'), `\n## ${today} map v4-cleanup attribution_or_history_claims\n- v4-cleanup attribution_or_history_claims t002: kept — 무엇을 말했는지 자체가 기록 대상\n`)
  const w2 = wdj(root, 'migrate', 'v4', '--worklist', '--json').j
  check(kind(w2, 'attribution_or_history_claims').open === 0 && /never a census/.test(w2.note), 'a recorded decision closes the heuristic item — and the note says a heuristic list is not a census', w2)
}

// ---- 8. both harnesses, and the calls the skills spell ----------------------------------------------------------------
{
  groups++
  const skills = readdirSync(join(REPO, '.claude', 'skills')).filter(n => n.startsWith('weavedoc-'))
  check(skills.length === 10, 'ten skills')
  for (const s of skills) check(readFileSync(join(REPO, '.claude', 'skills', s, 'SKILL.md')).equals(readFileSync(join(REPO, '.agents', 'skills', s, 'SKILL.md'))), `${s}: the Claude and Codex copies are identical`)
  check(readFileSync(join(REPO, '.claude/skills/weavedoc-review/references/reviewers.md')).equals(readFileSync(join(REPO, '.agents/skills/weavedoc-review/references/reviewers.md'))), 'reviewers.md is identical in both')
  const disp = new Set([...readFileSync(join(REPO, '.weavedoc', 'bin', 'weavedoc.mjs'), 'utf8').matchAll(/case '([a-z-]+)':/g)].map(x => x[1]))
  const TRUTH = ['apply', 'resume', 'abort', 'content', 'evidence', 'history', 'corrections']
  const MIGRATE = ['--check', '--apply', '--rollback', '--worklist']
  const bad = []
  let n = 0
  for (const s of skills) {
    const t = readFileSync(join(REPO, '.claude', 'skills', s, 'SKILL.md'), 'utf8')
    for (const m of t.matchAll(/weavedoc\.mjs" ([a-z-]+)(?: ([a-z0-9-]+))?(?: ([a-z-]+))?/g)) {
      n++
      if (!disp.has(m[1])) bad.push(`${s}: ${m[0]}`)
      if (m[1] === 'truth' && m[2] && !TRUTH.includes(m[2])) bad.push(`${s}: ${m[0]}`)
      if (m[1] === 'migrate' && m[2] === 'v4' && m[3] && !MIGRATE.includes(`--${m[3].replace(/^--/, '')}`)) bad.push(`${s}: ${m[0]}`)
    }
    for (const m of t.matchAll(/`truth ([a-z]+)/g)) if (!TRUTH.includes(m[1]) && !['content|evidence|history'].includes(m[1])) bad.push(`${s}: \`truth ${m[1]}`)
  }
  check(n >= 15 && bad.length === 0, 'every runtime call the skills spell is a real command and mode', bad)
  const blk = T('claude-block.md')
  check(blk === T('agents-block.md') && /current facts/.test(blk) && !/material lines/.test(blk) && /current facts/.test(T('consumer-block.md')), 'the pointer blocks agree and point at current facts, not material lines')
  const read = readFileSync(join(REPO, '.weavedoc', 'READ.md'), 'utf8')
  check(/protocol 2/.test(read) && /current-truth/.test(read) && !/may_answer/.test(read), 'READ.md is the schema-4 protocol and names the capability a reader needs')
  for (const s of ['weavedoc-ask', 'weavedoc-map', 'weavedoc-plan', 'weavedoc-write', 'weavedoc-review']) {
    const t = readFileSync(join(REPO, '.claude', 'skills', s, 'SKILL.md'), 'utf8')
    check(!/may_answer/.test(t) && !/Answer from the card's \*\*body\*\*/.test(t) && !/weavedoc\.mjs" displace/.test(t), `${s} carries no fragment-answer, body-canon or displace rule`)
  }
}

// ---- 9. judged pairs travel with the fact (output contract rule 5, no verify.md read) ---------------------------
{
  groups++
  const root = initMine()
  const m1 = gather(root, `# 규정\n\n## 기한\n\n신청은 10일 안에 한다.\n\n## 예외\n\n신청은 7일 안에 한다.\n\n## 발언\n\n담당자는 신청 기한이 없다고 말했다.\n`)
  const mk = (claim, q, tags) => { const t = alloc(root); apply(root, { key: `user:${t}:create`, reason: '시험', ops: [{ op: 'put', truth: t, expect: 'absent', card: { claim, tags }, evidence: [{ role: 'primary', material: m1, location: '§', quote: q }] }] }); return t }
  const a = mk('신청은 10일 안에 한다', '신청은 10일 안에 한다.', ['신청'])
  const b = mk('신청은 7일 안에 한다', '신청은 7일 안에 한다.', ['신청'])
  const c = mk('담당자는 신청 기한이 없다고 말했다', '담당자는 신청 기한이 없다고 말했다.', ['발언'])
  writeFileSync(join(root, 'truths', 'verify.md'), `---\nstatus: in-progress\nround: 1\nverified_at: ${today}\n---\n\n## Verified units\n\n## Human queue\n- (없음)\n\n## Adjudications\n`)
  const vf = file(root, [JSON.stringify({ verdict: 'bind', cards: [a, b], issue: '두 기한이 함께 적용된다', tighter: b }), JSON.stringify({ verdict: 'record', cards: [c, a], issue: '담당자의 말과 규정이 다르다' })].join('\n') + '\n')
  const adj = wd(root, 'adjudicate', vf)
  check(adj.rc === 0 && /\[bind\]/.test(readFileSync(join(root, 'truths', 'verify.md'), 'utf8')), 'verify\'s judge records a bind and a record (adjudicate, through truth apply)', adj.out)
  const s = wdj(root, 'search', '--json', '--k', '1', '10일 안에').j
  const f = s.facts[0]
  check(!('relations_known' in s) && f?.id === a && f.relations.some(r => r.verdict === 'bind' && r.with.includes(b) && r.tighter === b) && f.relations.some(r => r.verdict === 'record' && r.with.includes(c)), 'the fact carries its bind (with the tighter side) and its record', f)
  check(s.related.some(x => x.id === b && x.via.verdict === 'bind') && s.related.some(x => x.id === c && x.via.verdict === 'record' && x.claim.includes('담당자')), 'the other sides ride along as related facts, whatever their rank', s.related)
  const l = wdj(root, 'list', '--json', '--tags', '신청').j
  check(!('relations_known' in l) && l.items.find(i => i.id === b)?.relations.some(r => r.verdict === 'bind' && r.tighter === b), 'list items carry the same relations')
  const m = await import(pathToFileURL(join(root, '.weavedoc', 'bin', 'lib', 'current-truth.mjs')).href)
  const mm = (await import(pathToFileURL(join(root, '.weavedoc', 'bin', 'lib', 'mine.mjs')).href)).openMine(join(root, '.weavedoc', 'bin'), root)
  const vp = join(root, 'truths', 'verify.md'); const vb = readFileSync(vp, 'utf8')
  const r = m.searchCurrent(mm, '10일', {}, { afterRead: k => { if (k === 0) writeFileSync(vp, vb.replace('## Adjudications\n', '## Adjudications\n- [scoped] ' + a + ' ↔ ' + c + ' — 시험 (' + today + ', run 1)\n')) } })
  check(r.ok && r.retried === 1, 'verify.md is in the snapshot: a judged pair added mid-read is caught and read again', r)
}

if (failed.length) { console.log(failed.join('\n---\n')); console.log(`FAILED ${failed.length}`); process.exit(1) }
console.log(`current-truth-e2e-properties: groups=${groups} cases=${cases}`)
