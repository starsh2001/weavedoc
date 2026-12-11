// Schema 4, P2 fix (Codex P2 review R1–R6) — the counterexamples, pinned before the fix:
//   R1 every file a change writes (cards, evidence, history, the change log, the ledgers, the plans it
//      marks) is fixed in the plan with its before and after bytes; a first run and a resume check ALL
//      of them before writing any; a third state anywhere writes nothing; abort only when nothing at
//      all landed; a targetless conflict's removal is recorded and its key cannot be reused
//   R2 a marker whose inner items do not hold together (an empty history item, a path outside the
//      managed set, a duplicate path, a digest that does not match its bytes) is refused untouched,
//      and the read model reads it as unknown
//   R3 the writer refuses meaning fields that would break the card (a newline, a quote, a wrong type)
//      and checks the whole card it built; the read model treats a card with a missing or doubled
//      required key as broken (not eligible)
//   R4 schema-4 adjudicate is one planned change: nothing (not its verify.md lines) lands when a later
//      check fails; a stop resumes into the whole effect; the same verdict file again is a no-op
//   R5 the decision itself — issue, the user's words, the replacing lines with their material
//      revision, the direction, the review it closes — and a rebind's why/reviewed are in the durable
//      record, each attributable to the op it caused
//   R6 applying an existing user decision as it stands (an explicit reference with the judge's reading)
//      needs no new question; reversing it needs the user's new words; a reference must match
//   F1–F6 (Codex re-review of the fix): a planned target that cannot be read is not absent; the marker
//      must match its own change-log line; the same applies-verdict file again is a no-op success
// Every refusal checks the WHOLE mine tree (file set and bytes) unchanged.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..')
const DRIVER = join(REPO, 'tests', 'truth-apply-faultinject.mjs')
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

const L7 = '배송은 영업일 기준 7일 이내다.'; const L14 = '배송은 영업일 기준 14일 이내다.'; const CHG = '배송 기한을 영업일 기준 14일로 변경한다.'
const BODY1 = `# 계약\n\n## 납기\n\n${L7}\n\n## 변경\n\n${CHG}\n\n${L14}\n`
const material = (id, body) => '---\n' + Object.entries({ id, title: `자료 ${id}`, origin: 'file', role: '회의록', topics: '[시험]', format: 'md', source_path: `inbox/${id}.md`, added: '2026-11-17', status: 'converted', summary: '시험 자료' }).map(([k, v]) => `${k}: ${v}`).join('\n') + '\n---\n' + body
function wd (root, ...args) {
  const r = spawnSync('node', [join(root, '.weavedoc', 'bin', 'weavedoc.mjs'), ...args], { cwd: root, encoding: 'utf8' })
  return { rc: r.status, out: (r.stdout ?? '') + (r.stderr ?? '') }
}
const lib = async (root, mod) => import(pathToFileURL(join(root, '.weavedoc', 'bin', 'lib', mod)).href)
let nf = 0
const file = (root, text) => { const p = join(root, '..', `ax-${process.pid}-${nf++}`); writeFileSync(p, text); temps.push(p); return p }
async function makeMine () {
  const root = mkdtempSync(join(tmpdir(), 'wd-ax-'))
  temps.push(root)
  cpSync(join(REPO, '.weavedoc'), join(root, '.weavedoc'), { recursive: true, filter: s => !s.endsWith('mine.lock') })
  writeFileSync(join(root, '.weavedoc', 'config.yaml'), readFileSync(join(REPO, '.weavedoc', 'templates', 'config.yaml'), 'utf8').replace(/^version: 3/m, 'version: 4'))
  mkdirSync(join(root, '.weavedoc-state'))
  writeFileSync(join(root, '.weavedoc-state', 'conflicts.json'), '{\n  "version": 1,\n  "open": []\n}\n')
  writeFileSync(join(root, '.weavedoc-state', 'id-sequences.json'), JSON.stringify({ version: 1, next: { conflict: 1, material: 10, truth: 1 } }, null, 2) + '\n')
  writeFileSync(join(root, '.weavedoc-state', 'currency-review.json'), '{\n  "version": 1,\n  "pending": []\n}\n')
  for (const d of ['inbox', 'materials', 'truths', 'documents']) mkdirSync(join(root, d))
  writeFileSync(join(root, 'project.md'), '---\nversion: 4\nlanguage: ko\nroles: [회의록]\n---\n시험 원천.\n')
  mkdirSync(join(root, 'materials', 'm001')); writeFileSync(join(root, 'materials', 'm001', 'converted.md'), material('m001', BODY1))
  writeFileSync(join(root, 'catalog.md'), '| id | title | role | origin | status |\n|---|---|---|---|---|\n| m001 | 자료 m001 | 회의록 | file | converted |\n')
  writeFileSync(join(root, 'truths', 'verify.md'), `---\nstatus: in-progress\nround: 3\nverified_at: ${today}\n---\n\n## Verified units\n\n## Human queue\n- (없음)\n\n## Adjudications\n`)
  return root
}
const alloc = root => /t[0-9]{3,}/.exec(wd(root, 'alloc', 'truth').out)[0]
const unit = async (root, id) => { const tm = await lib(root, 'truth-model.mjs'); const mm = await lib(root, 'mine.mjs'); return tm.unitDigestV4(mm.openMine(join(root, '.weavedoc', 'bin'), root), id) ?? 'absent' }
const apply = (root, obj) => wd(root, 'truth', 'apply', file(root, JSON.stringify(obj)))
const put = (key, id, claim, q, extra = {}) => ({ key, reason: '시험', ops: [{ op: 'put', truth: id, expect: 'absent', card: { claim, tags: ['일정'], ...extra }, evidence: [{ role: 'primary', material: 'm001', location: '§', quote: q }] }] })
const model = async root => (await lib(root, 'truth-model.mjs')).openModel((await lib(root, 'mine.mjs')).openMine(join(root, '.weavedoc', 'bin'), root))
const tree = root => {
  const out = {}
  const walk = d => { for (const n of readdirSync(join(root, d), { withFileTypes: true })) { const p = d ? `${d}/${n.name}` : n.name; if (p === '.weavedoc' || n.name.endsWith('.lock')) continue; if (n.isDirectory()) walk(p); else out[p] = sha(readFileSync(join(root, p))) } }
  walk('')
  return out
}
const unchanged = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const changes = root => { try { return readFileSync(join(root, 'truths', 'history', 'changes.jsonl'), 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l)) } catch { return [] } }
const history = (root, id) => { try { return readFileSync(join(root, 'truths', 'history', `${id}.jsonl`), 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l)) } catch { return [] } }
const kill = (root, input, step, mode) => spawnSync('node', [DRIVER, root, input, step, ...(mode ? [mode] : [])], { encoding: 'utf8' })
const marker = root => join(root, '.weavedoc-state', 'truth-apply.inflight.json')
const two = async () => {
  const root = await makeMine()
  const t1 = alloc(root); const t2 = alloc(root)
  apply(root, put('user:a', t1, '배송은 영업일 기준 7일 이내다', L7))
  apply(root, put('user:b', t2, '배송은 영업일 기준 14일 이내다', L14))
  return { root, t1, t2 }
}

// ---- R1 ---------------------------------------------------------------------------------------------
{
  groups++
  // a third state in a LATER file of the plan: nothing at all is written, the earlier files included
  {
    const { root, t1 } = await two()
    const ch = { key: 'user:r1a', reason: '정정', ops: [{ op: 'put', truth: t1, expect: await unit(root, t1), card: { claim: '배송은 영업일 기준 14일 이내다', tags: ['일정'] }, evidence: [{ role: 'primary', material: 'm001', location: '§변경', quote: L14 }] }] }
    const k = kill(root, file(root, JSON.stringify(ch)), 'marker')
    check(k.status === 9, 'stopped at the marker', k.stdout + k.stderr)
    writeFileSync(join(root, 'truths', `${t1}.md`), readFileSync(join(root, 'truths', `${t1}.md`), 'utf8').replace('7일', '8일'))
    const before = tree(root)
    const r = wd(root, 'truth', 'resume')
    check(r.rc !== 0 && unchanged(before, tree(root)), 'resume over a third state in any target writes NOTHING (not even the earlier evidence file)', r.out)
    check(wd(root, 'truth', 'abort').rc !== 0 && unchanged(before, tree(root)), 'abort refuses too — a target is not at its planned before bytes; nothing written')
  }
  // the ledger entry a removal was decided against changes between the stop and the resume
  {
    const { root, t1 } = await two()
    writeFileSync(join(root, '.weavedoc-state', 'conflicts.json'), JSON.stringify({ version: 1, open: [{ id: 'c001', targets: [t1], candidates: [{ claim: '7일', source: 'm001' }], created: '2026-11-17' }] }, null, 2) + '\n')
    const k = kill(root, file(root, JSON.stringify({ key: 'conflict:c001', reason: '판정', effects: { conflicts_remove: ['c001'] } })), 'marker')
    check(k.status === 9, 'stopped at the marker (conflict removal)', k.stdout + k.stderr)
    writeFileSync(join(root, '.weavedoc-state', 'conflicts.json'), JSON.stringify({ version: 1, open: [{ id: 'c001', targets: [], candidates: [{ claim: '전혀 다른 미결', source: 'm001' }, { claim: '다른 후보', source: 'm001' }], created: '2026-11-17' }] }, null, 2) + '\n')
    const before = tree(root)
    const r = wd(root, 'truth', 'resume')
    check(r.rc !== 0 && unchanged(before, tree(root)), 'a conflict entry that changed after the plan is never deleted by the resume (the ledger bytes are a planned before)', r.out)
  }
  // a targetless conflict: its removal is recorded, abort sees it landed, its key cannot be reused
  {
    const root = await makeMine()
    writeFileSync(join(root, '.weavedoc-state', 'conflicts.json'), JSON.stringify({ version: 1, open: [{ id: 'c001', targets: [], candidates: [{ claim: '7일', source: 'm001' }, { claim: '14일', source: 'm001' }], created: '2026-11-17' }] }, null, 2) + '\n')
    const ch = { key: 'conflict:c001', reason: '두 후보 모두 기각', ruling: { kind: 'conflict', ref: 'c001', said: '둘 다 아니야' }, effects: { conflicts_remove: ['c001'] } }
    const cf = file(root, JSON.stringify(ch))
    // find the file index of the conflicts ledger by stopping at every index until the ledger moved
    let stoppedAfterLedger = false
    for (let i = 0; i < 4 && !stoppedAfterLedger; i++) {
      const r0 = await makeMine()
      writeFileSync(join(r0, '.weavedoc-state', 'conflicts.json'), readFileSync(join(root, '.weavedoc-state', 'conflicts.json')))
      const k = kill(r0, cf, `file:${i}`)
      if (k.status !== 9) break
      if (JSON.parse(readFileSync(join(r0, '.weavedoc-state', 'conflicts.json'), 'utf8')).open.length === 0) {
        stoppedAfterLedger = true
        const before = tree(r0)
        const ab = wd(r0, 'truth', 'abort')
        check(ab.rc !== 0 && unchanged(before, tree(r0)), 'abort is refused once the ledger change landed (nothing is "dropped before it landed")', ab.out)
        check(wd(r0, 'truth', 'resume').rc === 0, 'resume finishes it')
        const log = changes(r0).filter(c => c.key === 'conflict:c001')
        check(log.length === 1 && log[0].effects.conflicts_remove[0].entry.candidates.length === 2 && log[0].ruling.said === '둘 다 아니야', 'the removal of a targetless conflict is in the change log with the entry it removed and the ruling', log)
        const again = apply(r0, { ...ch, reason: '다른 내용' })
        check(again.rc === 2 && /one key names one decision/.test(again.out), 'the key of a targetless change cannot be reused for another change', again.out)
      }
    }
    check(stoppedAfterLedger, 'a stop right after the ledger write was reached')
  }
}

// ---- R2 ---------------------------------------------------------------------------------------------
{
  groups++
  const prep = async () => {
    const { root, t1 } = await two()
    const ch = { key: 'user:r2', reason: '정정', ops: [{ op: 'put', truth: t1, expect: await unit(root, t1), card: { claim: '배송은 영업일 기준 14일 이내다', tags: ['일정'] }, evidence: [{ role: 'primary', material: 'm001', location: '§변경', quote: L14 }] }] }
    kill(root, file(root, JSON.stringify(ch)), 'marker')
    return { root, t1, mk: JSON.parse(readFileSync(marker(root), 'utf8')) }
  }
  const damaged = async (name, mut) => {
    const { root, t1, mk } = await prep()
    mut(mk)
    writeFileSync(marker(root), JSON.stringify(mk, null, 2) + '\n')
    const before = tree(root)
    const r = wd(root, 'truth', 'resume')
    const ab = wd(root, 'truth', 'abort')
    check(r.rc !== 0 && ab.rc !== 0 && unchanged(before, tree(root)), `${name}: resume and abort both refuse, nothing written, the marker kept`, r.out + ab.out)
    check(!existsSync(join(root, 'truths', 'history', 'undefined.jsonl')), `${name}: no stray file appears`)
    check((await model(root)).assess(t1).W.state === 'unknown', `${name}: the read model judges the same marker unknown`)
  }
  await damaged('an empty item in the file list', mk => { mk.files.push({}) })
  await damaged('a path outside the managed set', mk => { mk.files[0].path = '../outside.md' })
  await damaged('a duplicate path', mk => { mk.files.push({ ...mk.files[0] }) })
  await damaged('after bytes that do not match their digest', mk => { mk.files[0].after = Buffer.from('tampered').toString('base64') })
  await damaged('a history file whose after is not before + one line of this change', mk => {
    let h = mk.files.find(f => /^truths\/history\/t[0-9]+\.jsonl$/.test(f.path))
    if (!h) { h = { path: 'truths/history/t001.jsonl', before: null, before_sha: null }; mk.files.push(h) }
    const bad = Buffer.from(JSON.stringify({ key: 'other', payload: 'a'.repeat(64) }) + '\n')
    h.after = bad.toString('base64'); h.after_sha = sha(bad)
  })
  await damaged('cards that do not match the files', mk => { mk.cards = [] })
  await damaged('a legacy P2 marker shape (history/effects lists)', mk => { mk.history = [{}] })
}

// ---- R3 ---------------------------------------------------------------------------------------------
{
  groups++
  const root = await makeMine()
  const t1 = alloc(root)
  const before = tree(root)
  for (const [name, extra] of [
    ['as_of with a newline that would inject a key', { as_of: '2026-11-17"\nclaim: "injected claim' }],
    ['as_of with a double quote', { as_of: '11월 "중순"' }],
    ['assumptions of the wrong type', { assumptions: 7 }],
    ['an assumption with a newline', { assumptions: ['가정\n둘'] }],
    ['derived_from that is not ids', { provenance: 'derived', derived_from: ['t001\nclaim: x'] }]
  ]) {
    const r = apply(root, put(`user:r3:${name.length}`, t1, '배송은 영업일 기준 7일 이내다', L7, extra))
    check(r.rc === 2 && unchanged(before, tree(root)), `the writer refuses ${name}; nothing written`, r.out)
  }
  const ok = apply(root, put('user:r3:ok', t1, '배송은 영업일 기준 7일 이내다', L7, { as_of: '2026-11', assumptions: ['영업일 기준'] }))
  check(ok.rc === 0, 'sound optional fields are written', ok.out)
  const tm = await lib(root, 'truth-model.mjs')
  check(typeof tm.cardStructure === 'function' && tm.cardStructure(readFileSync(join(root, 'truths', `${t1}.md`)), t1, null).length === 0, 'the card the writer produced passes the shared structure check')
  // the read model: a card with a missing or doubled required key is broken, not eligible
  const p = join(root, 'truths', `${t1}.md`)
  const good = readFileSync(p, 'utf8')
  writeFileSync(p, good.replace(/^claim: .*\n/m, ''))
  let a = (await model(root)).assess(t1)
  check(a.S.state === 'broken' && !tm.eligibility(a, 'delegated').ok, 'a card with its claim line removed is broken and not eligible', a.S)
  writeFileSync(p, good.replace(/^(claim: .*\n)/m, '$1claim: "두 번째 주장"\n'))
  a = (await model(root)).assess(t1)
  check(a.S.state === 'broken' && a.S.reasons.some(x => /claim/.test(x)), 'a doubled claim is broken', a.S)
  writeFileSync(p, good.replace(/^tags: .*\n/m, 'tags: []\n'))
  check((await model(root)).assess(t1).S.state === 'broken', 'an empty required value is broken')
  writeFileSync(p, good)
  check((await model(root)).assess(t1).S.state === 'ok', 'the restored card is sound again')
}

// ---- R4 + R5 + R6 (adjudicate) --------------------------------------------------------------------------
{
  groups++
  const setPending = (root, entries) => writeFileSync(join(root, '.weavedoc-state', 'currency-review.json'), JSON.stringify({ version: 1, pending: entries }, null, 2) + '\n')
  const adjFile = (root, lines) => file(root, lines.map(l => JSON.stringify(l)).join('\n') + '\n')
  const vmd = root => readFileSync(join(root, 'truths', 'verify.md'), 'utf8')
  // R4: a later check fails → not even the verify.md line lands
  {
    const { root, t1, t2 } = await two()
    setPending(root, [{ id: 'r001', verdict: 'scoped', cards: [t1, t2], line_sha: 'a'.repeat(64), said: null }])
    writeFileSync(join(root, 'truths', 'history', `${t1}.jsonl`), '{"key":')
    const before = tree(root)
    const r = wd(root, 'adjudicate', adjFile(root, [{ verdict: 'scoped', cards: [t1, t2], issue: '시기별 기한' }]))
    check(r.rc !== 0 && unchanged(before, tree(root)), 'a damaged history of a target refuses the whole adjudication — no verify.md line, no ledger change', r.out)
  }
  // R4: a stop mid-transaction resumes into the WHOLE effect; the same file again is a no-op
  {
    const { root, t1, t2 } = await two()
    setPending(root, [{ id: 'r001', verdict: 'scoped', cards: [t1, t2], line_sha: 'a'.repeat(64), said: null }])
    const af = adjFile(root, [{ verdict: 'scoped', cards: [t1, t2], issue: '시기별 기한' }, { verdict: 'ask', cards: [t1, t2], issue: '현재 기한?' }].slice(0, 1))
    const k = kill(root, af, 'marker', 'adjudicate')
    check(k.status === 9, 'adjudicate stopped at its marker', k.stdout + k.stderr)
    check(!/\[scoped\]/.test(vmd(root)), 'nothing of it landed yet (no verify.md line before the marker\'s files)')
    check((await model(root)).assess(t1).W.state === 'inflight', 'while it is unfinished the cards read mid-write')
    const re = wd(root, 'truth', 'resume')
    check(re.rc === 0 && /\[scoped\]/.test(vmd(root)) && JSON.parse(readFileSync(join(root, '.weavedoc-state', 'currency-review.json'), 'utf8')).pending.length === 0, 'resume lands the verify.md line and the closed review together', re.out)
    const snap = tree(root)
    const again = wd(root, 'adjudicate', af)
    check(again.rc === 0 && unchanged(snap, tree(root)), 'the same verdict file applied again changes nothing at all', again.out)
  }
  // R5: the decision is in the durable record, per op
  {
    const { root, t1, t2 } = await two()
    const t3 = alloc(root)
    apply(root, put('user:c3', t3, '배송은 영업일 기준 7일 이내다(복제)', L7))
    const said = '소유자 결정 A-471: 7일을 14일로 교체'
    const r = wd(root, 'adjudicate', adjFile(root, [
      { verdict: 'replaced', cards: [t1, t2], from: t1, to: t2, issue: '7일이 14일로 바뀜', said, lines: [{ material: 'm001', location: '§변경', quote: CHG }] },
      { verdict: 'replaced', cards: [t3, t2], from: t3, to: t2, issue: '복제 카드도 교체', lines: [{ material: 'm001', location: '§변경', quote: CHG }] }
    ]))
    check(r.rc === 0, 'two replaced verdicts in one file', r.out)
    const log = changes(root).filter(c => c.key.startsWith('verify:3:'))
    const d1 = log[0]?.decisions?.find(d => d.from === t1)
    const d3 = log[0]?.decisions?.find(d => d.from === t3)
    check(log.length === 1 && d1 && d1.said === said && d1.issue === '7일이 14일로 바뀜' && d1.to === t2 && d1.lines[0].quote === CHG && /^[0-9a-f]{64}$/.test(d1.lines[0].rev) && d1.ops.includes(t1), 'the first decision keeps its issue, the user\'s words, the replacing line with its material revision, the direction and the op it caused', log)
    check(d3 && d3.ops.includes(t3) && !d3.ops.includes(t1) && d3.said === null, 'the second decision is attributable to its own op')
    const h = history(root, t1).pop()
    check(h && log[0] && h.key === log[0].key && h.op?.op === 'delete' && h.op?.replaced_by === t2, 'the card history names the change and the op')
    check(h?.op?.decision?.said === said && h.op.decision.issue === '7일이 14일로 바뀜' && !('ops' in h.op.decision), 'the decision that caused it rides in the card history too (without the batch op list)', h?.op)
    // rebind's why and reviewed
    appendFileSync2(join(root, 'materials', 'm001', 'converted.md'), '\n덧붙임.\n')
    const rb = apply(root, { key: 'rebind:t002:m001@x', reason: '문맥 재확인', ops: [{ op: 'rebind', truth: t2, expect: await unit(root, t2), entries: 'all', why: '덧붙인 줄은 기한과 무관함을 읽고 확인함' }] })
    check(rb.rc === 0, 'rebind', rb.out)
    const hb = history(root, t2).pop()
    const lb = changes(root).find(c => c.key === 'rebind:t002:m001@x')
    check(hb && lb && hb.op?.why === '덧붙인 줄은 기한과 무관함을 읽고 확인함' && lb.ops[0].why === hb.op.why, 'the rebind\'s why is in the card history and the change log, word for word')
    const mo = await model(root)
    const fact = (await lib(root, 'truth-model.mjs')).compactFact(mo.assess(t2))
    check(!JSON.stringify(fact).includes('덧붙인 줄은'), 'and it is not repeated in the compact current fact')
  }
  // R6: applying an existing user decision vs reversing it
  {
    const mk = async said => { const s = await two(); setPending(s.root, [{ id: 'r001', verdict: 'scoped', cards: [s.t1, s.t2], line_sha: 'b'.repeat(64), said }]); return s }
    {
      const { root, t1, t2 } = await mk('예전 7일 값은 이미 14일로 바뀌었어. 현재 답에는 14일만 써.')
      const r = wd(root, 'adjudicate', adjFile(root, [{ verdict: 'replaced', cards: [t1, t2], from: t1, to: t2, issue: '기존 결정 적용', applies: { review: 'r001', line_sha: 'b'.repeat(64), reading: '사용자가 이미 14일만 현재값이라고 정했다 — 그 결정을 그대로 적용' } }]))
      check(r.rc === 0 && !existsSync(join(root, 'truths', `${t1}.md`)), 'an explicit reference to the existing decision, with the judge\'s reading, applies it without a new question', r.out)
      const d = changes(root).find(c => c.key.startsWith('verify:'))?.decisions?.[0]
      check(d?.applies?.review === 'r001' && d.applies.said === '예전 7일 값은 이미 14일로 바뀌었어. 현재 답에는 14일만 써.' && /그대로 적용/.test(d.applies.reading), 'the record keeps the referenced words and the reading')
    }
    {
      const { root, t1, t2 } = await mk('둘 다 맞아, 시기가 달라')
      const before = tree(root)
      const r = wd(root, 'adjudicate', adjFile(root, [{ verdict: 'replaced', cards: [t1, t2], from: t1, to: t2, issue: '역전', lines: [{ material: 'm001', location: '§변경', quote: CHG }] }]))
      check(r.rc === 2 && /reverses|applies/.test(r.out) && unchanged(before, tree(root)), 'removing one side of a user decision with neither a reference nor new words is refused, nothing written', r.out)
      const bad = wd(root, 'adjudicate', adjFile(root, [{ verdict: 'replaced', cards: [t1, t2], from: t1, to: t2, issue: '참조 불일치', applies: { review: 'r001', line_sha: 'c'.repeat(64), reading: '읽음' } }]))
      check(bad.rc === 2 && unchanged(before, tree(root)), 'a reference that does not match the review (line_sha) is refused')
      const nr = wd(root, 'adjudicate', adjFile(root, [{ verdict: 'replaced', cards: [t1, t2], from: t1, to: t2, issue: '참조', applies: { review: 'r001', line_sha: 'b'.repeat(64) } }]))
      check(nr.rc === 2 && unchanged(before, tree(root)), 'a reference without the judge\'s reading is refused')
      const ok = wd(root, 'adjudicate', adjFile(root, [{ verdict: 'replaced', cards: [t1, t2], from: t1, to: t2, issue: '역전', lines: [{ material: 'm001', location: '§변경', quote: CHG }], said: '이제는 14일만 맞아' }]))
      check(ok.rc === 0 && !existsSync(join(root, 'truths', `${t1}.md`)), 'with the user\'s new words the reversal is applied', ok.out)
    }
  }
}
function appendFileSync2 (p, s) { writeFileSync(p, readFileSync(p, 'utf8') + s) }

// ---- Codex re-review F1 / F2 / F6 -----------------------------------------------------------------------
//   F1 a planned file that exists but cannot be read (a directory wearing a history file's name) is not
//      absent: the first run, resume and abort refuse before any byte — the whole tree, folders
//      included, unchanged
//   F2 the marker's file list must be exactly what its own change-log line records (path, before,
//      after) and must carry a history line for every op the line records — a missing, extra or
//      altered item is a damaged plan, even when the log line was edited to agree
//   F6 the same verdict file applying an existing user decision (`applies`) again is a no-op success,
//      after a first run and after a stop + resume; another file or another reference to the closed
//      review is still refused untouched
{
  groups++
  const dtree = root => {
    const out = []
    const walk = d => { for (const n of readdirSync(join(root, d), { withFileTypes: true })) { const p = d ? `${d}/${n.name}` : n.name; if (p === '.weavedoc' || n.name.endsWith('.lock')) continue; if (n.isDirectory()) { out.push(`${p}/`); walk(p) } else out.push(`${p} ${sha(readFileSync(join(root, p)))}`) } }
    walk('')
    return out.sort().join('\n')
  }
  // F1
  {
    const root = await makeMine(); const t1 = alloc(root)
    const ch = put('user:f1', t1, '배송은 영업일 기준 7일 이내다', L7)
    kill(root, file(root, JSON.stringify(ch)), 'marker')
    mkdirSync(join(root, 'truths', 'history', `${t1}.jsonl`), { recursive: true })
    const before = dtree(root)
    const r = wd(root, 'truth', 'resume')
    check(r.rc !== 0 && dtree(root) === before && existsSync(marker(root)), 'F1: a history target that is a directory stops resume before the card or evidence is written', r.out)
    const ab = wd(root, 'truth', 'abort')
    check(ab.rc !== 0 && dtree(root) === before, 'F1: abort refuses too — the target is not at its planned absence', ab.out)
  }
  {
    // (a history path would already be refused as "a deleted id"; the evidence path is not)
    const root = await makeMine(); const t1 = alloc(root)
    mkdirSync(join(root, 'truths', 'evidence', `${t1}.json`), { recursive: true })
    const before = dtree(root)
    const r = apply(root, put('user:f1b', t1, '배송은 영업일 기준 7일 이내다', L7))
    check(r.rc !== 0 && dtree(root) === before, 'F1: on a first run the same refusal comes before the marker — nothing at all is written', r.out)
  }
  // F2
  const prep = async () => {
    const { root, t1 } = await two()
    const ch = { key: 'user:f2', reason: '정정', ops: [{ op: 'put', truth: t1, expect: await unit(root, t1), card: { claim: '배송은 영업일 기준 14일 이내다', tags: ['일정'] }, evidence: [{ role: 'primary', material: 'm001', location: '§변경', quote: L14 }] }] }
    kill(root, file(root, JSON.stringify(ch)), 'marker')
    return { root, t1, mk: JSON.parse(readFileSync(marker(root), 'utf8')) }
  }
  const isLog = f => f.path === 'truths/history/changes.jsonl'
  // rewrite the change-log line inside the marker (the log's after = before + the edited line)
  const editLog = (mk, fn) => {
    const lf = mk.files.find(isLog)
    const pre = lf.before === null ? Buffer.alloc(0) : Buffer.from(lf.before, 'base64')
    const line = JSON.parse(Buffer.from(lf.after, 'base64').subarray(pre.length).toString('utf8'))
    fn(line)
    const after = Buffer.concat([pre, Buffer.from(JSON.stringify(line) + '\n', 'utf8')])
    lf.after = after.toString('base64'); lf.after_sha = sha(after)
  }
  const damaged = async (name, mut) => {
    const { root, t1, mk } = await prep()
    mut(mk, t1)
    writeFileSync(marker(root), JSON.stringify(mk, null, 2) + '\n')
    const before = tree(root)
    const w = (await model(root)).assess(t1).W.state
    const r = wd(root, 'truth', 'resume'); const ab = wd(root, 'truth', 'abort')
    check(r.rc !== 0 && ab.rc !== 0 && unchanged(before, tree(root)) && existsSync(marker(root)), `F2 ${name}: resume and abort refuse, nothing written`, r.out + ab.out)
    check(w === 'unknown', `F2 ${name}: the read model reads it unknown`, w)
  }
  {
    const { mk } = await prep()
    for (const f of mk.files.filter(x => !isLog(x))) await damaged(`${f.path.replace(/t[0-9]+/, 'tNNN')} left out of the marker`, m2 => { m2.files = m2.files.filter(x => x.path !== f.path) })
  }
  await damaged('an extra file the change log does not record', m2 => {
    const b = Buffer.from(readFileSync(join(REPO, '.weavedoc', 'templates', 'config.yaml')))
    const cur = m2.files.find(x => x.path === '.weavedoc-state/conflicts.json')
    if (!cur) m2.files.push({ path: '.weavedoc-state/conflicts.json', before: Buffer.from('{\n  "version": 1,\n  "open": []\n}\n').toString('base64'), before_sha: sha(Buffer.from('{\n  "version": 1,\n  "open": []\n}\n')), after: b.toString('base64'), after_sha: sha(b) })
  })
  await damaged('a card\'s after changed (digest recomputed) without the change log', (m2, t1) => {
    const c = m2.files.find(x => x.path === `truths/${t1}.md`)
    const b = Buffer.from(Buffer.from(c.after, 'base64').toString('utf8').replace('14일', '15일'), 'utf8')
    c.after = b.toString('base64'); c.after_sha = sha(b)
  })
  await damaged('the history item left out and the change log edited to agree', (m2, t1) => {
    m2.files = m2.files.filter(x => x.path !== `truths/history/${t1}.jsonl`)
    editLog(m2, line => { line.files = line.files.filter(x => x.path !== `truths/history/${t1}.jsonl`) })
  })
  await damaged('the change log naming itself', m2 => {
    editLog(m2, line => { line.files.push({ path: 'truths/history/changes.jsonl', before_sha: null, after_sha: 'a'.repeat(64) }) })
  })
  {
    // the untouched plan still resumes (the check is not a blanket refusal)
    const { root, t1 } = await prep()
    const r = wd(root, 'truth', 'resume')
    check(r.rc === 0 && /15일|14일/.test(readFileSync(join(root, 'truths', `${t1}.md`), 'utf8')) && history(root, t1).length === 2, 'F2: an intact plan resumes into the card, the evidence and its history line', r.out)
  }
  // F6
  const setPending = (root, entries) => writeFileSync(join(root, '.weavedoc-state', 'currency-review.json'), JSON.stringify({ version: 1, pending: entries }, null, 2) + '\n')
  const adjFile = (root, lines) => file(root, lines.map(l => JSON.stringify(l)).join('\n') + '\n')
  const SAID = '예전 7일 값은 이미 14일로 바뀌었어. 현재 답에는 14일만 써.'
  const READ = '사용자가 이미 14일만 현재값이라고 정했다 — 그 결정을 그대로 적용'
  const verdict = (t1, t2, reading = READ, ls = 'b'.repeat(64)) => [{ verdict: 'replaced', cards: [t1, t2], from: t1, to: t2, issue: '기존 결정 적용', applies: { review: 'r001', line_sha: ls, reading } }]
  {
    const { root, t1, t2 } = await two()
    setPending(root, [{ id: 'r001', verdict: 'scoped', cards: [t1, t2], line_sha: 'b'.repeat(64), said: SAID }])
    const af = adjFile(root, verdict(t1, t2))
    const first = wd(root, 'adjudicate', af)
    check(first.rc === 0 && !existsSync(join(root, 'truths', `${t1}.md`)), 'F6: the first application', first.out)
    const snap = dtree(root)
    const again = wd(root, 'adjudicate', af)
    check(again.rc === 0 && dtree(root) === snap, 'F6: the same verdict file again is a success that changes nothing', again.out)
    const other = wd(root, 'adjudicate', adjFile(root, verdict(t1, t2, '다른 읽기 — 같은 결정을 다시 적용')))
    check(other.rc === 2 && dtree(root) === snap, 'F6: another file referencing the closed review is still refused, untouched', other.out)
    const forged = wd(root, 'adjudicate', adjFile(root, verdict(t1, t2, READ, 'c'.repeat(64))))
    check(forged.rc === 2 && dtree(root) === snap, 'F6: a reference with another line_sha is refused, untouched', forged.out)
  }
  {
    const { root, t1, t2 } = await two()
    setPending(root, [{ id: 'r001', verdict: 'scoped', cards: [t1, t2], line_sha: 'b'.repeat(64), said: SAID }])
    const af = adjFile(root, verdict(t1, t2))
    const k = kill(root, af, 'marker', 'adjudicate')
    check(k.status === 9, 'F6: stopped at its marker', k.stdout + k.stderr)
    const re = wd(root, 'truth', 'resume')
    check(re.rc === 0 && !existsSync(join(root, 'truths', `${t1}.md`)), 'F6: resume finishes the application', re.out)
    const snap = dtree(root)
    const again = wd(root, 'adjudicate', af)
    check(again.rc === 0 && dtree(root) === snap, 'F6: after a stop and resume the same file again is a no-op success', again.out)
    const d = changes(root).filter(c => c.key.startsWith('verify:'))
    check(d.length === 1 && d[0].decisions[0].applies?.review === 'r001', 'F6: one change-log line, the reference recorded once')
  }
}

if (failed.length) { console.log(failed.join('\n---\n')); console.log(`FAILED ${failed.length}`); process.exit(1) }
console.log(`truth-apply-atomic-properties: groups=${groups} cases=${cases}`)
