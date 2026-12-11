// Schema 4, P2 — rulings applied to the current set (current-truth plan §9.2–9.4):
//   1 adjudicate `replaced`: the direction and the replacing statement (or the user's words) are
//     required — a date never decides; the losing card is deleted through truth apply, its history
//     names the replacement; the same file applied again changes nothing; refused on a v3 mine
//   2 the currency-review ledger: a judgment of a pending pair closes it (cards untouched, history
//     records it); a user-ruled pair is confirmed without a question but reversed only with the
//     user's new words; an ask moves the pair to the conflict ledger
//   3 `conflict remove` on v4 goes through truth apply
//   4 propagate on v4: a material a document's ground rests on (corroborating included) changing,
//     being corrected or retracted marks it; a new material no card rests on does not
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, appendFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..')
let cases = 0; let groups = 0
const failed = []
const check = (cond, msg, input = '') => {
  cases++
  if (process.env.WD_PROP_COLLECT && !cond) { failed.push(`${msg}\n  INPUT=${JSON.stringify(input).slice(0, 600)}`); return }
  assert.ok(cond, `${msg}\nINPUT=${typeof input === 'string' ? input : JSON.stringify(input).slice(0, 2000)}`)
}
const sha = b => createHash('sha256').update(b).digest('hex')
const today = (() => { const d = new Date(); const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}` })()
const temps = []
process.on('exit', () => { for (const t of temps) { try { rmSync(t, { recursive: true, force: true }) } catch {} } })

const L7 = '배송은 영업일 기준 7일 이내다.'; const L14 = '배송은 영업일 기준 14일 이내다.'
const CHG = '배송 기한을 영업일 기준 14일로 변경한다.'
const BODY1 = `# 계약\n\n## 납기\n\n${L7}\n\n## 변경\n\n${CHG}\n\n${L14}\n`
const BODY2 = `# 회의\n\n## 결정\n\n${L14}\n`
const material = (id, body, extra = {}) => '---\n' + Object.entries({ id, title: `자료 ${id}`, origin: 'file', role: '회의록', topics: '[시험]', format: 'md', source_path: `inbox/${id}.md`, added: '2026-11-16', status: 'converted', summary: '시험 자료', ...extra }).map(([k, v]) => `${k}: ${v}`).join('\n') + '\n---\n' + body
function wd (root, ...args) {
  const r = spawnSync('node', [join(root, '.weavedoc', 'bin', 'weavedoc.mjs'), ...args], { cwd: root, encoding: 'utf8' })
  return { rc: r.status, out: (r.stdout ?? '') + (r.stderr ?? '') }
}
const lib = async (root, mod) => import(pathToFileURL(join(root, '.weavedoc', 'bin', 'lib', mod)).href)
let nf = 0
const file = (root, text) => { const p = join(root, '..', `rf-${process.pid}-${nf++}`); writeFileSync(p, text); temps.push(p); return p }
async function makeMine (version = 4) {
  const root = mkdtempSync(join(tmpdir(), 'wd-rl-'))
  temps.push(root)
  cpSync(join(REPO, '.weavedoc'), join(root, '.weavedoc'), { recursive: true, filter: s => !s.endsWith('mine.lock') })
  writeFileSync(join(root, '.weavedoc', 'config.yaml'), readFileSync(join(REPO, '.weavedoc', 'templates', 'config.yaml'), 'utf8').replace(/^version: 3/m, `version: ${version}`))
  mkdirSync(join(root, '.weavedoc-state'))
  writeFileSync(join(root, '.weavedoc-state', 'conflicts.json'), '{\n  "version": 1,\n  "open": []\n}\n')
  writeFileSync(join(root, '.weavedoc-state', 'id-sequences.json'), JSON.stringify({ version: 1, next: { conflict: 1, material: 10, truth: 1 } }, null, 2) + '\n')
  writeFileSync(join(root, '.weavedoc-state', 'currency-review.json'), '{\n  "version": 1,\n  "pending": []\n}\n')
  for (const d of ['inbox', 'materials', 'truths', 'documents']) mkdirSync(join(root, d))
  writeFileSync(join(root, 'project.md'), `---\nversion: ${version}\nlanguage: ko\nroles: [회의록]\n---\n시험 원천.\n`)
  for (const [id, body] of [['m001', BODY1], ['m002', BODY2]]) { mkdirSync(join(root, 'materials', id)); writeFileSync(join(root, 'materials', id, 'converted.md'), material(id, body)) }
  writeFileSync(join(root, 'catalog.md'), '| id | title | role | origin | status |\n|---|---|---|---|---|\n| m001 | 자료 m001 | 회의록 | file | converted |\n| m002 | 자료 m002 | 회의록 | file | converted |\n')
  writeFileSync(join(root, 'truths', 'verify.md'), `---\nstatus: in-progress\nround: 2\nverified_at: ${today}\n---\n\n## Verified units\n\n## Human queue\n- (없음)\n\n## Adjudications\n`)
  return root
}
const alloc = root => /t[0-9]{3,}/.exec(wd(root, 'alloc', 'truth').out)[0]
const unit = async (root, id) => { const tm = await lib(root, 'truth-model.mjs'); const mm = await lib(root, 'mine.mjs'); return tm.unitDigestV4(mm.openMine(join(root, '.weavedoc', 'bin'), root), id) ?? 'absent' }
const put = async (root, id, claim, mid, q, extra = []) => wd(root, 'truth', 'apply', file(root, JSON.stringify({ key: `user:${id}:create`, reason: '시험', ops: [{ op: 'put', truth: id, expect: 'absent', card: { claim, tags: ['일정'] }, evidence: [{ role: 'primary', material: mid, location: '§', quote: q }, ...extra] }] })))
const history = (root, id) => { try { return readFileSync(join(root, 'truths', 'history', `${id}.jsonl`), 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l)) } catch { return [] } }
const pending = root => JSON.parse(readFileSync(join(root, '.weavedoc-state', 'currency-review.json'), 'utf8')).pending
const adjud = (root, lines) => wd(root, 'adjudicate', file(root, lines.map(l => JSON.stringify(l)).join('\n') + '\n'))
const setPending = (root, entries) => writeFileSync(join(root, '.weavedoc-state', 'currency-review.json'), JSON.stringify({ version: 1, pending: entries }, null, 2) + '\n')
const verifyMd = root => readFileSync(join(root, 'truths', 'verify.md'), 'utf8')
const model = async root => (await lib(root, 'truth-model.mjs')).openModel((await lib(root, 'mine.mjs')).openMine(join(root, '.weavedoc', 'bin'), root))

// ---- 1. replaced ----------------------------------------------------------------------------------
{
  groups++
  const root = await makeMine()
  const t1 = alloc(root); const t2 = alloc(root)
  await put(root, t1, '배송은 영업일 기준 7일 이내다', 'm001', L7)
  await put(root, t2, '배송은 영업일 기준 14일 이내다', 'm001', L14)
  const noRef = adjud(root, [{ verdict: 'replaced', cards: [t1, t2], from: t1, to: t2, issue: '7일과 14일' }])
  check(noRef.rc === 2 && /a later date alone never decides/.test(noRef.out), 'a replaced with no replacing statement and no user words is refused', noRef.out)
  const noDir = adjud(root, [{ verdict: 'replaced', cards: [t1, t2], issue: '7일과 14일', lines: [{ material: 'm001', location: '§변경', quote: CHG }] }])
  check(noDir.rc === 2 && /direction/.test(noDir.out), 'a replaced names its direction', noDir.out)
  const fake = adjud(root, [{ verdict: 'replaced', cards: [t1, t2], from: t1, to: t2, issue: '7일과 14일', lines: [{ material: 'm001', location: '§변경', quote: '납기를 바꾼다는 문장.' }] }])
  check(fake.rc === 2 && /not verbatim/.test(fake.out), 'the replacing statement must be verbatim in its material', fake.out)
  const ok = [{ verdict: 'replaced', cards: [t1, t2], from: t1, to: t2, issue: '납기가 14일로 변경됨', lines: [{ material: 'm001', location: '§변경', quote: CHG }] }]
  const r = adjud(root, ok)
  check(r.rc === 0 && !existsSync(join(root, 'truths', `${t1}.md`)) && existsSync(join(root, 'truths', `${t2}.md`)), 'the replaced card is gone from the current set; the current one stays', r.out)
  const h = history(root, t1).pop()
  check(h.after_digest === 'deleted' && h.replaced_by === t2 && /verify run 2/.test(h.reason), 'its history keeps the bytes and names the replacement', h)
  check(!/\[replaced\]/.test(verifyMd(root)), 'no Adjudications line is written for it (the card it would name is gone)')
  const again = adjud(root, ok)
  check(again.rc === 0 && history(root, t1).length === 2, 'the same verdict file applied again changes nothing', again.out)
  const r3 = await makeMine(3)
  writeFileSync(join(r3, 'truths', 't001.md'), `---\nid: t001\nclaim: 배송은 7일\nsource: m001\ntags: [일정]\n---\n${L7}\n`)
  writeFileSync(join(r3, 'truths', 't002.md'), `---\nid: t002\nclaim: 배송은 14일\nsource: m001\ntags: [일정]\n---\n${L14}\n`)
  check(adjud(r3, [{ ...ok[0], cards: ['t001', 't002'], from: 't001', to: 't002' }]).rc === 2, 'replaced is refused on a schema-3 mine')
}

// ---- 2. currency-review pairs ---------------------------------------------------------------------
{
  groups++
  const mk = async said => {
    const root = await makeMine()
    const t1 = alloc(root); const t2 = alloc(root)
    await put(root, t1, '배송은 영업일 기준 7일 이내다', 'm001', L7)
    await put(root, t2, '배송은 영업일 기준 14일 이내다', 'm002', L14)
    setPending(root, [{ id: 'r001', verdict: 'scoped', cards: [t1, t2], line_sha: 'a'.repeat(64), said }])
    return { root, t1, t2 }
  }
  {
    const { root, t1, t2 } = await mk(null)
    const u1 = await unit(root, t1)
    const r = adjud(root, [{ verdict: 'scoped', cards: [t1, t2], issue: '지역별로 다른 기한(병행 유효)' }])
    check(r.rc === 0 && pending(root).length === 0, 'a judgment of a pending pair closes its review', r.out)
    check(/- \[scoped\]/.test(verifyMd(root)) && await unit(root, t1) === u1, 'the new-meaning line is written and the cards are untouched')
    check(history(root, t1).some(e => e.key.startsWith('verify:2:') && e.before_digest === e.after_digest), 'the re-judgment is in the cards\' history')
    check((await model(root)).assess(t1).C.state === 'settled', 'and the cards are settled again')
  }
  {
    const { root, t1, t2 } = await mk('둘 다 맞아, 시기가 달라')
    const r = adjud(root, [{ verdict: 'record', cards: [t1, t2], issue: '두 기한 사이의 긴장' }])
    check(r.rc === 0 && pending(root).length === 0, 'a user-ruled pair is re-judged without a question when the judgment keeps both (the decision is applied, not reopened)', r.out)
  }
  {
    const { root, t1, t2 } = await mk('둘 다 맞아, 시기가 달라')
    const rv = adjud(root, [{ verdict: 'replaced', cards: [t1, t2], from: t1, to: t2, issue: '7일은 옛 값', lines: [{ material: 'm001', location: '§변경', quote: CHG }] }])
    check(rv.rc === 2 && /reverses/.test(rv.out) && pending(root).length === 1 && existsSync(join(root, 'truths', `${t1}.md`)), 'reversing a user decision without the user\'s new words is refused, nothing written', rv.out)
    const ok = adjud(root, [{ verdict: 'replaced', cards: [t1, t2], from: t1, to: t2, issue: '7일은 옛 값', lines: [{ material: 'm001', location: '§변경', quote: CHG }], said: '이제는 14일만 맞아' }])
    check(ok.rc === 0 && pending(root).length === 0 && !existsSync(join(root, 'truths', `${t1}.md`)), 'with the user\'s new words the reversal is applied', ok.out)
  }
  {
    const { root, t1, t2 } = await mk(null)
    const r = adjud(root, [{ verdict: 'ask', cards: [t1, t2], issue: '어느 기한이 현재인가' }])
    const conf = JSON.parse(readFileSync(join(root, '.weavedoc-state', 'conflicts.json'), 'utf8')).open
    check(r.rc === 0 && conf.length === 1 && pending(root).length === 0, 'an ask moves the pair from the review ledger to the conflict ledger', r.out)
    check((await model(root)).assess(t1).C.state === 'contested', 'where it is contested')
    // ---- 3. conflict remove on v4
    const rm = wd(root, 'conflict', 'remove', conf[0].id)
    check(rm.rc === 0 && /truth apply/.test(rm.out) && JSON.parse(readFileSync(join(root, '.weavedoc-state', 'conflicts.json'), 'utf8')).open.length === 0, 'conflict remove on v4 is a truth apply', rm.out)
    check(history(root, t1).some(e => e.key === `conflict:${conf[0].id}`), 'and the removal is in the targets\' history')
  }
}

// ---- 4. propagate on v4 ----------------------------------------------------------------------------
{
  groups++
  const mk = async () => {
    const root = await makeMine()
    const t1 = alloc(root)
    await put(root, t1, '배송은 영업일 기준 14일 이내다', 'm001', L14, [{ material: 'm002', location: '§결정', quote: L14 }])
    mkdirSync(join(root, 'documents', 'd1'))
    writeFileSync(join(root, 'documents', 'd1', 'plan.md'), `---\ndoc_id: d1\ndoc_type: report\ntone: 담백하게\nstatus: planned\ncited_truths: []\nrequired_truths: [${t1}]\n---\n`)
    const first = wd(root, 'propagate')
    writeFileSync(join(root, 'documents', 'd1', 'plan.md'), readFileSync(join(root, 'documents', 'd1', 'plan.md'), 'utf8').replace(/status: stale\nstale_reason: .*\n/, 'status: planned\n'))
    return { root, t1, first }
  }
  const status = root => /status: stale/.test(readFileSync(join(root, 'documents', 'd1', 'plan.md'), 'utf8'))
  {
    const { root, first } = await mk()
    check(first.rc === 0, 'the first propagation records the materials', first.out)
    mkdirSync(join(root, 'materials', 'm005'))
    writeFileSync(join(root, 'materials', 'm005', 'converted.md'), material('m005', '# 새 자료\n\n아직 카드가 없는 새 사실이다.\n'))
    const r = wd(root, 'propagate')
    check(r.rc === 0 && !status(root), 'a new material no card rests on does NOT stale the document on v4 (the impact-unknown mark is gone)', r.out)
  }
  {
    const { root } = await mk()
    appendFileSync(join(root, 'materials', 'm002', 'converted.md'), '\n덧붙임.\n')
    const r = wd(root, 'propagate')
    check(r.rc === 0 && status(root) && /m002/.test(readFileSync(join(root, 'documents', 'd1', 'plan.md'), 'utf8')), 'a re-converted CORROBORATING material of a required truth marks the document (certain)', r.out)
  }
  {
    const { root } = await mk()
    mkdirSync(join(root, 'materials', 'm006'))
    writeFileSync(join(root, 'materials', 'm006', 'converted.md'), material('m006', '# 정정\n\n정정한다.\n', { corrects: '[m001 §변경]' }))
    const r = wd(root, 'propagate')
    check(r.rc === 0 && status(root) && /corrected by m006/.test(readFileSync(join(root, 'documents', 'd1', 'plan.md'), 'utf8')), 'a new correction aimed at a ground material marks the document, with no old byte changed', r.out)
  }
  {
    const { root } = await mk()
    const p = join(root, 'materials', 'm002', 'converted.md')
    writeFileSync(p, readFileSync(p, 'utf8').replace('status: converted', 'status: retracted'))
    check(wd(root, 'propagate').rc === 0 && status(root), 'a retracted ground material marks the document')
  }
}

if (failed.length) { console.log(failed.join('\n---\n')); console.log(`FAILED ${failed.length}`); process.exit(1) }
console.log(`v4-rulings-properties: groups=${groups} cases=${cases}`)
