// Schema 4, P2 — `weavedoc truth apply`, the one write path for current facts (current-truth plan
// §9.3), on throwaway mines (not git repositories: the history must hold the past by itself):
//   1 create / replace / delete through the command; validate stays clean; history keeps the exact
//     prior bytes; uncommitted 7→10→14 keeps 10; A→B→A is two changes
//   2 idempotence on the whole effect: same key + same payload, same key + another payload, a new key
//     for a change the mine already carries, an expectation the mine no longer meets (a third state)
//   3 ids: a new id must be granted; a deleted id is never reused; replaced_by must exist after
//   4 evidence operations and rebind (a recorded judgment: why, still-sealed quote, reviewed
//     corrections bound to their revision), the card mirror following set-primary
//   5 effects: a currency review closed with no card byte changed (history still records it), a
//     line_sha that moved, conflicts removed, documents whose ground was touched marked stale
//   6 fault injection at every step: the marker holds the cards; resume ends byte-identical to an
//     uninterrupted run; abort only before anything landed; a third state is never overwritten;
//     a damaged marker is never guessed at; migration and truth apply exclude each other
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, unlinkSync, writeFileSync, appendFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..')
let cases = 0; let groups = 0
const failed = []
const check = (cond, msg, input = '') => {
  cases++
  if (process.env.WD_PROP_COLLECT && !cond) { failed.push(`${msg}\n  INPUT=${JSON.stringify(input).slice(0, 500)}`); return }
  assert.ok(cond, `${msg}\nINPUT=${typeof input === 'string' ? input : JSON.stringify(input).slice(0, 2000)}`)
}
const sha = b => createHash('sha256').update(b).digest('hex')
const temps = []
process.on('exit', () => { for (const t of temps) { try { rmSync(t, { recursive: true, force: true }) } catch {} } })

const BODY1 = '# 계약\n\n## 납기\n\n배송은 영업일 기준 7일 이내다.\n\n배송은 영업일 기준 10일 이내다.\n\n배송은 영업일 기준 14일 이내다.\n\n## 대금\n\n대금은 계약 후 30일 안에 지급한다.\n'
const BODY2 = '# 회의\n\n## 결정\n\n배송은 영업일 기준 14일 이내다.\n'
const material = (id, body, extra = {}) => '---\n' + Object.entries({ id, title: `자료 ${id}`, origin: 'file', role: '회의록', topics: '[시험]', format: 'md', source_path: `inbox/${id}.md`, added: '2026-11-16', status: 'converted', summary: '시험 자료', ...extra }).map(([k, v]) => `${k}: ${v}`).join('\n') + '\n---\n' + body

function wd (root, ...args) {
  const r = spawnSync('node', [join(root, '.weavedoc', 'bin', 'weavedoc.mjs'), ...args], { cwd: root, encoding: 'utf8' })
  return { rc: r.status, out: (r.stdout ?? '') + (r.stderr ?? '') }
}
const lib = async (root, mod) => import(pathToFileURL(join(root, '.weavedoc', 'bin', 'lib', mod)).href)
async function makeMine (mats = { m001: { body: BODY1 }, m002: { body: BODY2 } }) {
  const root = mkdtempSync(join(tmpdir(), 'wd-ta-'))
  temps.push(root)
  cpSync(join(REPO, '.weavedoc'), join(root, '.weavedoc'), { recursive: true, filter: s => !s.endsWith('mine.lock') })
  writeFileSync(join(root, '.weavedoc', 'config.yaml'), readFileSync(join(REPO, '.weavedoc', 'templates', 'config.yaml'), 'utf8').replace(/^version: 3/m, 'version: 4'))
  mkdirSync(join(root, '.weavedoc-state'))
  writeFileSync(join(root, '.weavedoc-state', 'conflicts.json'), '{\n  "version": 1,\n  "open": []\n}\n')
  writeFileSync(join(root, '.weavedoc-state', 'id-sequences.json'), JSON.stringify({ version: 1, next: { conflict: 1, material: 10, truth: 1 } }, null, 2) + '\n')
  writeFileSync(join(root, '.weavedoc-state', 'currency-review.json'), '{\n  "version": 1,\n  "pending": []\n}\n')
  for (const d of ['inbox', 'materials', 'truths', 'documents']) mkdirSync(join(root, d))
  writeFileSync(join(root, 'project.md'), '---\nversion: 4\nlanguage: ko\nroles: [회의록]\n---\n시험 원천.\n')
  const rows = ['| id | title | role | origin | status |', '|---|---|---|---|---|']
  for (const [id, { body, extra }] of Object.entries(mats)) {
    mkdirSync(join(root, 'materials', id))
    writeFileSync(join(root, 'materials', id, 'converted.md'), material(id, body, extra))
    rows.push(`| ${id} | 자료 ${id} | 회의록 | file | ${extra?.status ?? 'converted'} |`)
  }
  writeFileSync(join(root, 'catalog.md'), rows.join('\n') + '\n')
  // no coverage.md: coverage is map's hand-written judgment record, which truth apply never writes
  return root
}
const alloc = root => /t[0-9]{3,}/.exec(wd(root, 'alloc', 'truth').out)[0]
let nf = 0
const changeFile = (root, obj) => { const p = join(root, '..', `chg-${process.pid}-${nf++}.json`); writeFileSync(p, JSON.stringify(obj)); temps.push(p); return p }
const apply = (root, obj) => wd(root, 'truth', 'apply', changeFile(root, obj))
const unit = async (root, id) => { const tm = await lib(root, 'truth-model.mjs'); const mm = await lib(root, 'mine.mjs'); return tm.unitDigestV4(mm.openMine(join(root, '.weavedoc', 'bin'), root), id) ?? 'absent' }
const model = async root => (await lib(root, 'truth-model.mjs')).openModel((await lib(root, 'mine.mjs')).openMine(join(root, '.weavedoc', 'bin'), root))
const history = (root, id) => { try { return readFileSync(join(root, 'truths', 'history', `${id}.jsonl`), 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l)) } catch { return [] } }
const vjson = root => { const r = spawnSync('node', [join(root, '.weavedoc', 'bin', 'weavedoc.mjs'), 'validate', '--json'], { cwd: root, encoding: 'utf8' }); return { rc: r.status, ...JSON.parse(r.stdout) } }
const codes = v => v.diagnostics.map(d => d.code)
const lineOf = (root, mid, text) => readFileSync(join(root, 'materials', mid, 'converted.md'), 'utf8').split('\n').indexOf(text) + 1
const put = (key, id, expect, claim, evidence, extra = {}) => ({ key, reason: '시험 변경', ops: [{ op: 'put', truth: id, expect, card: { claim, tags: ['일정'], ...extra }, evidence }] })
const L7 = '배송은 영업일 기준 7일 이내다.'; const L10 = '배송은 영업일 기준 10일 이내다.'; const L14 = '배송은 영업일 기준 14일 이내다.'
const treeShas = root => {
  const out = {}
  const walk = d => { for (const n of readdirSync(join(root, d), { withFileTypes: true })) { const p = `${d}/${n.name}`; if (n.isDirectory()) walk(p); else if (!n.name.endsWith('.lock')) out[p] = sha(readFileSync(join(root, p))) } }
  for (const d of ['truths', '.weavedoc-state', 'documents']) if (existsSync(join(root, d))) walk(d)
  return out
}

// ---- 1. create, replace, delete; the past held without Git --------------------------------------
{
  groups++
  const root = await makeMine()
  const t1 = alloc(root)
  const r1 = apply(root, put('user:t001:create', t1, 'absent', '배송은 영업일 기준 7일 이내다', [{ role: 'primary', material: 'm001', location: '§납기', lines: `${lineOf(root, 'm001', L7)}-${lineOf(root, 'm001', L7)}` }]))
  check(r1.rc === 0, 'put creates a card and its evidence through the one write path', r1.out)
  wd(root, 'reindex')
  const v = vjson(root)
  check(v.rc === 0 && v.examined.sealed === 1, 'the written card validates and its quote seals', v.diagnostics)
  const card1 = readFileSync(join(root, 'truths', `${t1}.md`))
  const ev1 = JSON.parse(readFileSync(join(root, 'truths', 'evidence', `${t1}.json`), 'utf8'))
  check(ev1.evidence[0].quote === L7 && ev1.evidence[0].rev_basis === 'seal' && ev1.evidence[0].anchor.path.join('/') === '계약/납기', 'the quote is copied by code from the material lines, bound and anchored', ev1)
  check(!/\n[^\n-][^\n]*$/.test(card1.toString('utf8').replace(/\n$/, '')) && card1.toString('utf8').endsWith('---\n'), 'the card is frontmatter only (no body)')
  const h1 = history(root, t1)
  check(h1.length === 1 && h1[0].before_digest === 'absent' && h1[0].after_digest === await unit(root, t1), 'creation is one history line, absent → the unit', h1)
  // 7 → 10 → 14, never committed anywhere
  const u7 = await unit(root, t1)
  check(apply(root, put('correction:m001@a', t1, u7, '배송은 영업일 기준 10일 이내다', [{ role: 'primary', material: 'm001', location: '§납기', quote: L10 }])).rc === 0, '7 → 10 in place')
  const u10 = await unit(root, t1)
  check(apply(root, put('correction:m001@b', t1, u10, '배송은 영업일 기준 14일 이내다', [{ role: 'primary', material: 'm001', location: '§납기', quote: L14 }])).rc === 0, '10 → 14 in place')
  const h3 = history(root, t1)
  const prior = h3.map(e => e.before_card === null ? null : Buffer.from(e.before_card, 'base64').toString('utf8'))
  check(h3.length === 3 && prior[1].includes('10') === false && prior[1].includes('7일') && prior[2].includes('10일'), 'the history holds each prior card exactly — the uncommitted 10 is not lost', prior)
  check(Buffer.from(h3[1].before_card, 'base64').equals(card1), 'the prior bytes are the bytes, not a summary')
  check(JSON.parse(Buffer.from(h3[2].before_evidence, 'base64').toString('utf8')).evidence[0].quote === L10, 'and the prior evidence with its quote')
  const tm = await lib(root, 'truth-model.mjs')
  check(tm.historyChain(h3, await unit(root, t1)).ok, 'the chain ends at the current unit')
  const mo = await model(root)
  check(mo.card(t1).claim.includes('14') && !mo.card(t1).claim.includes('7'), 'the current set holds 14 only; 7 lives in the history alone')
  // A → B → A: two decisions, two keys
  const u14 = await unit(root, t1)
  check(apply(root, put('user:t001:back-to-10', t1, u14, '배송은 영업일 기준 10일 이내다', [{ role: 'primary', material: 'm001', location: '§납기', quote: L10 }])).rc === 0 && history(root, t1).length === 4 && await unit(root, t1) === u10, 'A→B→A is a new change with its own key, landing on the same unit as before')
  check(vjson(root).rc === 0, 'and the mine still validates (no HISTORY-CHAIN warning needed)', vjson(root).warnings.map(w => w.code))
  // delete with replaced_by
  const t2 = alloc(root)
  check(apply(root, put('user:t002:create', t2, 'absent', '배송은 영업일 기준 14일 이내다', [{ role: 'primary', material: 'm002', location: '§결정', quote: L14 }])).rc === 0, 'a second card')
  const r4 = apply(root, { key: 'verify:1:1', reason: '교체 판정', ruling: { kind: 'verify', ref: 'run 1' }, ops: [{ op: 'delete', truth: t1, expect: await unit(root, t1), replaced_by: t2 }] })
  check(r4.rc === 0 && !existsSync(join(root, 'truths', `${t1}.md`)) && !existsSync(join(root, 'truths', 'evidence', `${t1}.json`)), 'delete removes the card and its evidence', r4.out)
  const hd = history(root, t1).pop()
  check(hd.after_digest === 'deleted' && hd.replaced_by === t2 && hd.before_card !== null, 'the deletion is recorded with what replaced it and the deleted bytes')
  wd(root, 'reindex')
  check(vjson(root).rc === 0, 'a deleted card leaves a valid mine (its history stays, no orphan)')
  const re = apply(root, put('user:t001:revive', t1, 'absent', '배송은 영업일 기준 7일 이내다', [{ role: 'primary', material: 'm001', location: '§납기', quote: L7 }]))
  check(re.rc === 2 && /never reused/.test(re.out), 'a deleted id is never reused', re.out)
}

// ---- 2. idempotence on the whole effect ---------------------------------------------------------
{
  groups++
  const root = await makeMine()
  const t = alloc(root)
  const c1 = put('user:t001:create', t, 'absent', '배송은 영업일 기준 7일 이내다', [{ role: 'primary', material: 'm001', location: '§', quote: L7 }])
  check(apply(root, c1).rc === 0, 'create')
  const again = apply(root, c1)
  check(again.rc === 0 && /already carries/.test(again.out) && history(root, t).length === 1, 'the same change again (same key) writes nothing', again.out)
  const other = apply(root, { ...c1, key: 'user:t001:create-again' })
  check(other.rc === 0 && /already carries/.test(other.out) && history(root, t).length === 1, 'the same change under a NEW key writes nothing either — the whole effect is already there', other.out)
  const u = await unit(root, t)
  const clash = apply(root, put('user:t001:create', t, u, '배송은 영업일 기준 10일 이내다', [{ role: 'primary', material: 'm001', location: '§', quote: L10 }]))
  check(clash.rc === 2 && /one key names one decision/.test(clash.out), 'the same key with another change is refused', clash.out)
  const before = treeShas(root)
  const stale = apply(root, put('user:t001:to-10', t, 'a'.repeat(64), '배송은 영업일 기준 10일 이내다', [{ role: 'primary', material: 'm001', location: '§', quote: L10 }]))
  check(stale.rc === 2 && /not in the state this change was decided against/.test(stale.out) && JSON.stringify(treeShas(root)) === JSON.stringify(before), 'an expectation the mine no longer meets is refused and nothing moves', stale.out)
  const badq = apply(root, put('user:t001:bad', t, u, '배송은 영업일 기준 9일 이내다', [{ role: 'primary', material: 'm001', location: '§', quote: '배송은 영업일 기준 9일 이내다.' }]))
  check(badq.rc === 2 && /not a sound grounding/.test(badq.out), 'a quote the seal would reject is never written', badq.out)
  const nokey = apply(root, { reason: 'x', ops: [] })
  check(nokey.rc === 2, 'a change without a key is refused')
}

// ---- 3 + 4. evidence operations, rebind, the mirror -----------------------------------------------
{
  groups++
  const root = await makeMine({ m001: { body: BODY1 }, m002: { body: BODY2 } })
  const t = alloc(root)
  apply(root, put('user:c', t, 'absent', '배송은 영업일 기준 14일 이내다', [{ role: 'primary', material: 'm001', location: '§납기', quote: L14 }]))
  check(apply(root, { key: 'user:add', reason: '보조 근거', ops: [{ op: 'evidence-add', truth: t, expect: await unit(root, t), entry: { material: 'm002', location: '§결정', quote: L14 } }] }).rc === 0, 'evidence-add appends a corroborating entry')
  let ev = JSON.parse(readFileSync(join(root, 'truths', 'evidence', `${t}.json`), 'utf8'))
  check(ev.evidence.length === 2 && ev.evidence[1].id === 'e2' && ev.evidence[1].role === 'corroborating', 'as e2')
  check(apply(root, { key: 'user:prim', reason: '주 근거 변경', ops: [{ op: 'set-primary', truth: t, expect: await unit(root, t), entry: 'e2' }] }).rc === 0, 'set-primary')
  check(/source: m002/.test(readFileSync(join(root, 'truths', `${t}.md`), 'utf8')), 'the card source follows the primary (the mirror never lies)')
  check(apply(root, { key: 'user:rm', reason: '정리', ops: [{ op: 'evidence-remove', truth: t, expect: await unit(root, t), entry: 'e1' }] }).rc === 0, 'evidence-remove')
  ev = JSON.parse(readFileSync(join(root, 'truths', 'evidence', `${t}.json`), 'utf8'))
  check(ev.evidence.length === 1 && ev.evidence[0].id === 'e2', 'the removed entry is gone, ids are not renumbered')
  check(apply(root, { key: 'user:rm2', reason: '정리', ops: [{ op: 'evidence-remove', truth: t, expect: await unit(root, t), entry: 'e2' }] }).rc === 2, 'the primary cannot be removed')
  // rebind after the material moved
  wd(root, 'attest', 'verified', '1', 'one-pass', t)
  appendFileSync(join(root, 'materials', 'm002', 'converted.md'), '\n덧붙인 메모.\n')
  let a = (await model(root)).assess(t)
  check(a.S.state === 'check', 'a moved material makes the fact check')
  check(apply(root, { key: `rebind:${t}:m002@x`, reason: '문맥 확인', ops: [{ op: 'rebind', truth: t, expect: await unit(root, t), entries: 'all' }] }).rc === 2, 'a rebind without "why" is refused — it is a judgment, not a refresh')
  const rb = apply(root, { key: `rebind:${t}:m002@x`, reason: '문맥 확인', ops: [{ op: 'rebind', truth: t, expect: await unit(root, t), entries: 'all', why: '덧붙인 메모는 납기와 무관함을 읽고 확인' }] })
  check(rb.rc === 0, 'rebind with why', rb.out)
  a = (await model(root)).assess(t)
  ev = JSON.parse(readFileSync(join(root, 'truths', 'evidence', `${t}.json`), 'utf8'))
  check(a.S.state === 'ok' && ev.evidence[0].rev_basis === 'rebind' && a.V.state === 'unverified' && a.V.prior_verdict === 'verified', 'rebound: S ok, rev_basis rebind, and the verification is owed again (the unit changed)', { S: a.S, V: a.V })
  check(history(root, t).pop().reason === '문맥 확인', 'the judgment is in the history')
  // a correction aimed at the anchor's section, reviewed through rebind
  mkdirSync(join(root, 'materials', 'm003'))
  writeFileSync(join(root, 'materials', 'm003', 'converted.md'), material('m003', '# 정정\n\n결정 절을 정정한다.\n', { corrects: '[m002 §결정]' }))
  check((await model(root)).assess(t).S.state === 'check', 'a new correction aimed at the fact: check')
  check(apply(root, { key: 'rebind:x:wrong', reason: '정정 검토', ops: [{ op: 'rebind', truth: t, expect: await unit(root, t), entries: ['e2'], why: '읽음', reviewed: ['m001'] }] }).rc === 2, 'only an actual correction can be recorded as reviewed')
  check(apply(root, { key: 'rebind:x:m003', reason: '정정 검토', ops: [{ op: 'rebind', truth: t, expect: await unit(root, t), entries: ['e2'], why: '정정 문구를 읽었고 납기 값과 무관', reviewed: ['m003'] }] }).rc === 0, 'the review recorded through rebind')
  check((await model(root)).assess(t).S.state === 'ok', 'the reviewed correction closes the check')
  // a quote gone from its material cannot be rebound — re-ground instead
  const p = join(root, 'materials', 'm002', 'converted.md')
  writeFileSync(p, readFileSync(p, 'utf8').replace(L14, '배송은 영업일 기준 15일 이내다.'))
  const r2 = apply(root, { key: 'rebind:x:gone', reason: '문맥', ops: [{ op: 'rebind', truth: t, expect: await unit(root, t), entries: 'all', why: '확인' }] })
  check(r2.rc === 2 && /re-ground/.test(r2.out), 'a quote no longer in the material cannot be rebound', r2.out)
}

// ---- 5. effects: currency review closed, conflicts removed, documents marked ------------------------
{
  groups++
  const root = await makeMine()
  const t1 = alloc(root); const t2 = alloc(root)
  apply(root, put('user:a', t1, 'absent', '배송은 영업일 기준 7일 이내다', [{ role: 'primary', material: 'm001', location: '§', quote: L7 }]))
  apply(root, put('user:b', t2, 'absent', '배송은 영업일 기준 14일 이내다', [{ role: 'primary', material: 'm002', location: '§', quote: L14 }]))
  const LS = 'b'.repeat(64)
  writeFileSync(join(root, '.weavedoc-state', 'currency-review.json'), JSON.stringify({ version: 1, pending: [{ id: 'r001', verdict: 'scoped', cards: [t1, t2], line_sha: LS, said: null }] }, null, 2) + '\n')
  mkdirSync(join(root, 'documents', 'd1'))
  writeFileSync(join(root, 'documents', 'd1', 'plan.md'), `---\ndoc_id: d1\ndoc_type: report\ntone: 담백하게\nstatus: planned\ncited_truths: [${t2}]\n---\n\n# 개요\n`)
  const u1 = await unit(root, t1); const u2 = await unit(root, t2)
  check(apply(root, { key: 'currency:r001', reason: '재판정: 병행 유효', effects: { currency_remove: [{ id: 'r001', line_sha: 'c'.repeat(64) }] } }).rc === 2, 'a review that moved since the decision (line_sha) is refused')
  const r = apply(root, { key: 'currency:r001', reason: '재판정: 병행 유효', effects: { currency_remove: [{ id: 'r001', line_sha: LS }] } })
  check(r.rc === 0 && JSON.parse(readFileSync(join(root, '.weavedoc-state', 'currency-review.json'), 'utf8')).pending.length === 0, 'the review closes with no card byte changed', r.out)
  check(await unit(root, t1) === u1 && await unit(root, t2) === u2, 'the cards are untouched')
  const h = history(root, t1)
  check(h.length === 2 && h[1].key === 'currency:r001' && h[1].before_digest === h[1].after_digest, 'and the decision is in both cards\' history (before = after)', h)
  check((await model(root)).assess(t1).C.state === 'settled', 'C is settled again')
  check(/status: stale/.test(readFileSync(join(root, 'documents', 'd1', 'plan.md'), 'utf8')), 'a document whose ground the change touched is marked stale')
  check(apply(root, { key: 'currency:r001', reason: '재판정: 병행 유효', effects: { currency_remove: [{ id: 'r001', line_sha: LS }] } }).rc === 0 && history(root, t1).length === 2, 'applying it again is a no-op')
  check(apply(root, { key: 'currency:r001', reason: '다른 내용', effects: { currency_remove: [{ id: 'r001', line_sha: LS }] } }).rc === 2, 'the same key with another change is refused even after the entry is gone')
  writeFileSync(join(root, '.weavedoc-state', 'conflicts.json'), JSON.stringify({ version: 1, open: [{ id: 'c001', targets: [t1], candidates: [{ claim: '배송은 14일', source: 'm002' }], created: '2026-11-16' }] }, null, 2) + '\n')
  const rc = apply(root, { key: 'conflict:c001', reason: '사용자 판정: 14일', ruling: { kind: 'conflict', ref: 'c001', said: '14일이 맞아' }, ops: [{ op: 'delete', truth: t1, expect: await unit(root, t1), replaced_by: t2 }], effects: { conflicts_remove: ['c001'] } })
  check(rc.rc === 0 && JSON.parse(readFileSync(join(root, '.weavedoc-state', 'conflicts.json'), 'utf8')).open.length === 0 && !existsSync(join(root, 'truths', `${t1}.md`)), 'a ruling applies the card change and removes its entry in one change', rc.out)
}

// ---- 6. fault injection -----------------------------------------------------------------------------
{
  groups++
  const DRIVER = join(REPO, 'tests', 'truth-apply-faultinject.mjs')
  // the change: replace t001 (7 → 14, two evidence entries), close a review, mark a document
  const setup = async () => {
    const root = await makeMine()
    const t1 = alloc(root); const t2 = alloc(root)
    apply(root, put('user:a', t1, 'absent', '배송은 영업일 기준 7일 이내다', [{ role: 'primary', material: 'm001', location: '§', quote: L7 }]))
    apply(root, put('user:b', t2, 'absent', '대금은 계약 후 30일 안에 지급한다', [{ role: 'primary', material: 'm001', location: '§', quote: '대금은 계약 후 30일 안에 지급한다.' }]))
    writeFileSync(join(root, '.weavedoc-state', 'currency-review.json'), JSON.stringify({ version: 1, pending: [{ id: 'r001', verdict: 'record', cards: [t1, t2], line_sha: 'd'.repeat(64), said: null }] }, null, 2) + '\n')
    mkdirSync(join(root, 'documents', 'd1'))
    writeFileSync(join(root, 'documents', 'd1', 'plan.md'), `---\ndoc_id: d1\ndoc_type: report\ntone: 담백하게\nstatus: planned\ncited_truths: [${t1}]\n---\n`)
    const change = { key: 'correction:m002@full', reason: '정정 반영', ops: [{ op: 'put', truth: t1, expect: await unit(root, t1), card: { claim: '배송은 영업일 기준 14일 이내다', tags: ['일정'] }, evidence: [{ role: 'primary', material: 'm002', location: '§결정', quote: L14 }, { material: 'm001', location: '§납기', quote: L14 }] }], effects: { currency_remove: [{ id: 'r001', line_sha: 'd'.repeat(64) }] } }
    return { root, t1, change }
  }
  const ref = await setup()
  check(apply(ref.root, ref.change).rc === 0, 'the uninterrupted run (reference)')
  const want = treeShas(ref.root)
  // A stop after EVERY file of the plan (Codex P2 review R1: not only at phase ends). The plan writes
  // evidence, card, two history lines, the change log, the currency ledger and the document plan — the
  // count is read off a real marker, and a step the plan does not reach fails the driver check below.
  const probe = await setup()
  spawnSync('node', [DRIVER, probe.root, changeFile(probe.root, probe.change), 'marker'], { encoding: 'utf8' })
  const nfiles = JSON.parse(readFileSync(join(probe.root, '.weavedoc-state', 'truth-apply.inflight.json'), 'utf8')).files.length
  check(nfiles === 7, 'the plan holds every file the change writes (evidence, card, 2 histories, change log, ledger, plan)', nfiles)
  const STEPS = ['marker', ...Array.from({ length: nfiles }, (_, i) => `file:${i}`)]
  for (const step of STEPS) {
    const s = await setup()
    const cf = changeFile(s.root, s.change)
    const before = treeShas(s.root)
    const k = spawnSync('node', [DRIVER, s.root, cf, step], { encoding: 'utf8' })
    check(k.status === 9, `the driver dies at ${step}`, k.stdout + k.stderr)
    check(existsSync(join(s.root, '.weavedoc-state', 'truth-apply.inflight.json')), `after a stop at ${step} the marker is there`)
    const a = (await model(s.root)).assess(s.t1)
    check(a.W.state === 'inflight', `after a stop at ${step} the card reads mid-write (W inflight), never as settled`)
    check(codes(vjson(s.root)).includes('TRUTH-APPLY-INFLIGHT'), `validate names the stop at ${step}`)
    const other = apply(s.root, { key: 'user:other', reason: 'x', effects: { conflicts_remove: ['c009'] } })
    check(other.rc !== 0 && /unfinished/.test(other.out), `another change waits while ${step} is unfinished`)
    if (step === 'marker') {
      const ab = wd(s.root, 'truth', 'abort')
      check(ab.rc === 0 && JSON.stringify(treeShas(s.root)) === JSON.stringify(before), 'abort before anything landed restores the exact prior state', ab.out)
      continue
    }
    if (step === 'file:0') check(wd(s.root, 'truth', 'abort').rc === 1, 'abort is refused once a target moved')
    const re = wd(s.root, 'truth', 'resume')
    check(re.rc === 0, `resume after ${step}`, re.out)
    const got = treeShas(s.root)
    const diff = Object.keys({ ...want, ...got }).filter(k2 => want[k2] !== got[k2] && !/verify-ledger|id-sequences/.test(k2))
    check(diff.length === 0, `resume after ${step} ends byte-identical to the uninterrupted run`, diff)
    check(history(s.root, s.t1).filter(e => e.key === 'correction:m002@full').length === 1, `no history line is doubled after ${step}`)
  }
  // a third state between a stop and its resume
  {
    const s = await setup()
    const cf = changeFile(s.root, s.change)
    spawnSync('node', [DRIVER, s.root, cf, 'marker'], { encoding: 'utf8' })
    writeFileSync(join(s.root, 'truths', `${s.t1}.md`), readFileSync(join(s.root, 'truths', `${s.t1}.md`), 'utf8').replace('7일', '8일'))
    const hand = readFileSync(join(s.root, 'truths', `${s.t1}.md`))
    const re = wd(s.root, 'truth', 'resume')
    check(re.rc === 1 && /third state/.test(re.out) && readFileSync(join(s.root, 'truths', `${s.t1}.md`)).equals(hand), 'bytes that are neither before nor after are never overwritten', re.out)
  }
  // a damaged marker
  {
    const s = await setup()
    writeFileSync(join(s.root, '.weavedoc-state', 'truth-apply.inflight.json'), '{"version":1,')
    check(wd(s.root, 'truth', 'resume').rc === 1 && wd(s.root, 'truth', 'abort').rc === 1, 'a damaged marker is never guessed at (resume and abort both refuse)')
    check((await model(s.root)).assess(s.t1).W.state === 'unknown', 'and every card reads W unknown')
  }
  // migration and truth apply exclude each other
  {
    const s = await setup()
    writeFileSync(join(s.root, '.weavedoc-state', 'migration-v4.json'), '{}')
    const r = apply(s.root, s.change)
    check(r.rc === 2 && /migration/.test(r.out), 'truth apply refuses while a migration is unfinished', r.out)
  }
}

if (failed.length) { console.log(failed.join('\n---\n')); console.log(`FAILED ${failed.length}`); process.exit(1) }
console.log(`truth-apply-properties: groups=${groups} cases=${cases}`)
