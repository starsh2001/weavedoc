// Schema 4, P3-A — the current-truth readers (current-truth plan §3.4, §5.1, §9.5) on throwaway v4
// mines built through `truth apply` (so cards, evidence and history are the writer's own):
//   1 a correction 7 → 14: search, list and pull show 14 only; history restores 7 with its ruling;
//     the packet carries no quote, no fragment, no history
//   2 a value only in a source (a material line, an evidence quote beyond the claim) is not an answer:
//     search finds no fact; `search --sources` finds it as a cleanup lead
//   3 authority: unverified is a labelled fact at standard, not at strict; verified and carried are
//     facts at strict, carried with its limit; failed and unknown never
//   4 k counts ELIGIBLE results: contested and failed cards ranked above an eligible one are narrow
//     references, and the eligible one still arrives
//   5 an adopted full_text artifact: exact bytes from `truth content`, searchable by its content;
//     an ordinary card has no "content"; a contested artifact is refused
//   6 list: the whole range judged before paging (per-tag counts, required tags with no eligible
//     fact, a targetless conflict found by its candidates' tags, one with no tag as unknown-scope),
//     the same summary on every page, a cursor chain to the end
//   7 cursors bound to the snapshot and the filter: a change between pages refuses, another filter or
//     a forged cursor refuses
//   8 the whole input is re-checked before returning: a card outside the result, a new correcting
//     material, a marker — each read again once, twice refuses
//   9 damaged state: a malformed ledger leaves no fact (unknown), an unreadable conflict ledger /
//     currency ledger / marker refuses; a Windows-native root path is read the same
//  10 history of a change still in flight is not shown as done
//  11 retag on v4 is one truth apply: cards, required_tags and scope_tags together, history per card
//  12 pull / impact / effects / status on v4 read the same model; displace still refuses; a v3 mine
//     keeps protocol 1 and has no list; the semantic lane embeds current texts only
// Exact totals at the end are the vacuity guard.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { appendFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, unlinkSync, writeFileSync } from 'node:fs'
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
const LPAY = '대금은 계약 후 30일 안에 지급한다.'; const LWARR = '보증 기간은 출고 후 3년이다.'; const LINST = '설치는 배송 다음 날 2일 안에 끝낸다.'
const ART = '제1조 (목적)\n  이 약관은 정기 점검 절차를 정한다.\n제2조 (주기)\n  점검은 매 분기 첫 주에 한다.'
const BODY1 = `# 계약\n\n## 납기\n\n${L7}\n\n${LINST}\n\n## 변경\n\n${CHG}\n\n${L14}\n\n## 대금\n\n${LPAY}\n\n## 보증\n\n${LWARR}\n\n## 약관\n\n${ART}\n`
const material = (id, body, extra = {}) => '---\n' + Object.entries({ id, title: `자료 ${id}`, origin: 'file', role: '회의록', topics: '[시험]', format: 'md', source_path: `inbox/${id}.md`, added: '2026-11-17', status: 'converted', summary: '시험 자료', ...extra }).map(([k, v]) => `${k}: ${v}`).join('\n') + '\n---\n' + body
function wd (root, ...args) {
  const r = spawnSync('node', [join(root, '.weavedoc', 'bin', 'weavedoc.mjs'), ...args], { cwd: root, encoding: 'utf8' })
  return { rc: r.status, out: (r.stdout ?? '') + (r.stderr ?? ''), stdout: r.stdout ?? '' }
}
const wdj = (root, ...args) => { const r = wd(root, ...args); let j = null; try { j = JSON.parse(r.stdout) } catch {} return { ...r, j } }
const lib = async (root, mod) => import(pathToFileURL(join(root, '.weavedoc', 'bin', 'lib', mod)).href)
let nf = 0
const file = (root, text) => { const p = join(root, '..', `ct-${process.pid}-${nf++}`); writeFileSync(p, text); temps.push(p); return p }
async function makeMine ({ required = [], authority = 'standard', extraMats = {} } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'wd-ct-'))
  temps.push(root)
  cpSync(join(REPO, '.weavedoc'), join(root, '.weavedoc'), { recursive: true, filter: s => !s.endsWith('mine.lock') })
  writeFileSync(join(root, '.weavedoc', 'config.yaml'), readFileSync(join(REPO, '.weavedoc', 'templates', 'config.yaml'), 'utf8').replace(/^version: 3/m, 'version: 4').replace(/^authority: [a-z]+/m, `authority: ${authority}`))
  mkdirSync(join(root, '.weavedoc-state'))
  writeFileSync(join(root, '.weavedoc-state', 'conflicts.json'), '{\n  "version": 1,\n  "open": []\n}\n')
  writeFileSync(join(root, '.weavedoc-state', 'id-sequences.json'), JSON.stringify({ version: 1, next: { conflict: 1, material: 10, truth: 1 } }, null, 2) + '\n')
  writeFileSync(join(root, '.weavedoc-state', 'currency-review.json'), '{\n  "version": 1,\n  "pending": []\n}\n')
  for (const d of ['inbox', 'materials', 'truths', 'documents']) mkdirSync(join(root, d))
  writeFileSync(join(root, 'project.md'), `---\nversion: 4\nlanguage: ko\nroles: [회의록]\n${required.length ? `required_tags: [${required.join(', ')}]\n` : ''}---\n시험 원천.\n`)
  const mats = { m001: [BODY1], ...extraMats }
  const rows = ['| id | title | role | origin | status |', '|---|---|---|---|---|']
  for (const [id, [body, extra]] of Object.entries(mats)) { mkdirSync(join(root, 'materials', id)); writeFileSync(join(root, 'materials', id, 'converted.md'), material(id, body, extra)); rows.push(`| ${id} | 자료 ${id} | 회의록 | file | converted |`) }
  writeFileSync(join(root, 'catalog.md'), rows.join('\n') + '\n')
  writeFileSync(join(root, 'truths', 'verify.md'), `---\nstatus: in-progress\nround: 1\nverified_at: ${today}\n---\n\n## Verified units\n\n## Human queue\n- (없음)\n\n## Adjudications\n`)
  return root
}
const alloc = root => /t[0-9]{3,}/.exec(wd(root, 'alloc', 'truth').out)[0]
const unit = async (root, id) => { const tm = await lib(root, 'truth-model.mjs'); const mm = await lib(root, 'mine.mjs'); return tm.unitDigestV4(mm.openMine(join(root, '.weavedoc', 'bin'), root), id) ?? 'absent' }
const apply = (root, obj) => wd(root, 'truth', 'apply', file(root, JSON.stringify(obj)))
const put = (key, id, claim, q, extra = {}, expect = 'absent', tags = ['일정'], mid = 'm001') => ({ key, reason: '시험', ops: [{ op: 'put', truth: id, expect, card: { claim, tags, ...extra }, evidence: [{ role: 'primary', material: mid, location: '§', quote: q }] }] })
const newCard = (root, claim, q, tags = ['일정'], extra = {}, mid = 'm001') => { const t = alloc(root); const r = apply(root, put(`user:${t}:create`, t, claim, q, extra, 'absent', tags, mid)); assert.equal(r.rc, 0, r.out); return t }
const mineOf = async root => (await lib(root, 'mine.mjs')).openMine(join(root, '.weavedoc', 'bin'), root)
const ct = async root => lib(root, 'current-truth.mjs')
const LEDGER_HEADER = '# machine-owned verification ledger — append-only; LAST row per id wins. Written by `weavedoc attest`.\n# id\tsha256\tverdict\tround\tstandard\tdate\n'
const ledger = async (root, rows) => {
  const p = join(root, 'truths', 'verify-ledger.tsv')
  if (!existsSync(p)) writeFileSync(p, LEDGER_HEADER)
  for (const [id, word, std] of rows) appendFileSync(p, `${id}\t${await unit(root, id)}\t${word}\t1\t${std ?? 'one-pass'}\t${today}\n`)
}
const setConflicts = (root, open) => writeFileSync(join(root, '.weavedoc-state', 'conflicts.json'), JSON.stringify({ version: 1, open }, null, 2) + '\n')
const tree = root => {
  const out = []
  const walk = d => { for (const n of readdirSync(join(root, d), { withFileTypes: true })) { const p = d ? `${d}/${n.name}` : n.name; if (p === '.weavedoc' || n.name.endsWith('.lock')) continue; if (n.isDirectory()) { out.push(`${p}/`); walk(p) } else out.push(`${p} ${sha(readFileSync(join(root, p)))}`) } }
  walk('')
  return out.sort().join('\n')
}

// ---- 1. a correction 7 → 14 ----------------------------------------------------------------------------
{
  groups++
  const root = await makeMine()
  const t1 = newCard(root, '배송은 영업일 기준 7일 이내다', L7)
  const fix = { key: 'user:fix-14', reason: '변경 조항', ruling: { kind: 'user', said: '이제 14일이야' }, ops: [{ op: 'put', truth: t1, expect: await unit(root, t1), card: { claim: '배송은 영업일 기준 14일 이내다', tags: ['일정'] }, evidence: [{ role: 'primary', material: 'm001', location: '§변경', quote: L14 }] }] }
  check(apply(root, fix).rc === 0, 'the correction lands through truth apply')
  const s = wdj(root, 'search', '--json', '배송 기한')
  check(s.rc === 0 && s.j.protocol === 2 && s.j.facts.length === 1 && s.j.facts[0].id === t1 && s.j.facts[0].claim.includes('14일'), 'search (protocol 2) answers 14', s.j)
  const txt = s.stdout
  check(!txt.includes('7일') && !txt.includes(L14) && !txt.includes(CHG) && !txt.includes('이제 14일이야'), 'the packet carries neither the old value, nor a quote, nor the ruling\'s words', txt.slice(0, 600))
  check(!('fragments' in s.j) && !('truths' in s.j) && s.j.facts[0].cite.material === 'm001' && s.j.facts[0].verification.state === 'unverified' && /not verified/.test(s.j.facts[0].verification.limit), 'no fragments lane; a short cite; unverified says so', s.j.facts[0])
  const l = wdj(root, 'list', '--json', '--tags', '일정')
  check(l.rc === 0 && l.j.items.length === 1 && l.j.items[0].claim.includes('14일') && !l.stdout.includes('7일'), 'list shows 14 only', l.j)
  const pl = wd(root, 'pull', '일정')
  check(pl.rc === 0 && pl.out.includes('14일') && !pl.out.includes('7일'), 'pull shows 14 only', pl.out)
  const h = wdj(root, 'truth', 'history', t1, '--json')
  const last = h.j?.entries?.at(-1)
  check(h.rc === 0 && h.j.audit === true && h.j.entries.length === 2 && last.state === 'committed' && last.before_card.includes('7일') && last.before_evidence.evidence[0].quote === L7 && last.ruling?.said === '이제 14일이야', 'history restores the 7 — its card bytes, its quote, the ruling — as an audit read', h.j)
  const ev = wdj(root, 'truth', 'evidence', t1, '--json')
  check(ev.rc === 0 && ev.j.audit === true && ev.j.entries[0].quote === L14 && ev.j.entries[0].state === 'ok', 'evidence is its own audit read, with each entry\'s state', ev.j)
}

// ---- 2. a value only in a source is not an answer ------------------------------------------------------------
{
  groups++
  const root = await makeMine()
  newCard(root, '배송은 영업일 기준 7일 이내다', `${L7}\n\n${LINST}`)   // the quote holds an installation value the claim does not
  const s = wdj(root, 'search', '--json', '보증 기간')
  check(s.rc === 0 && s.j.facts.length === 0 && s.j.none_found === true && /not proof/.test(s.j.note), 'a value only in a material line: no fact, and "not found" is not "absent"', s.j)
  const s2 = wdj(root, 'search', '--json', '설치')
  check(s2.rc === 0 && s2.j.facts.length === 0, 'a value only in an evidence quote beyond the claim: no fact', s2.j)
  const src = wdj(root, 'search', '--sources', '--json', '보증 기간')
  check(src.rc === 0 && src.j.audit === true && src.j.hits.some(h => h.kind === 'material-line' && h.material === 'm001' && h.text.includes('3년') && /cleanup lead/.test(h.label)), 'search --sources finds it as a cleanup lead, labelled', src.j)
  const src2 = wdj(root, 'search', '--sources', '--json', '설치')
  check(src2.j.hits.some(h => h.kind === 'evidence-quote' && h.text.includes('설치')), 'and the evidence-only value as an evidence-quote lead', src2.j)
  // a material known only by its head — an image whose body describes the picture and names no one (0.12.9)
  const root2 = await makeMine({ extraMats: { m002: ['# 이미지 1장\n\n흰 배경 앞에 한 명이 선 전신 그림이다.\n', { title: '소은 기준 전신 그림', source_path: 'output/sheets/soeun/01-front.png', format: 'image' }] } })
  const hd = wdj(root2, 'search', '--sources', '--json', '소은 기준 그림')
  check(hd.rc === 0 && hd.j.materials.some(h => h.kind === 'material-head' && h.material === 'm002' && /cleanup lead/.test(h.label)) && !hd.j.hits.some(h => h.material === 'm002' && h.kind === 'material-line' && h.text.includes('소은')), 'a material whose subject is only in its head (title, original path) is found as a material, not lost among body lines', hd.j)
  check(wd(root, 'search', '--open', 'm001:L5').rc === 2 && wd(root, 'search', '--audit', '보증').rc === 2, 'the protocol-1 fragment paths refuse on schema 4')
}

// ---- 3. authority ----------------------------------------------------------------------------------------------
{
  groups++
  const root = await makeMine()
  const tu = newCard(root, '대금은 계약 후 30일 안에 지급한다', LPAY, ['대금'])
  const tv = newCard(root, '배송은 영업일 기준 7일 이내다', L7, ['대금'])
  const tc = newCard(root, '보증 기간은 출고 후 3년이다', LWARR, ['대금'])
  const tf = newCard(root, '설치는 배송 다음 날 2일 안에 끝낸다', LINST, ['대금'])
  await ledger(root, [[tv, 'verified'], [tc, 'verified', `v4-carry:${'a'.repeat(12)}`], [tf, 'failed']])
  const ids = (j, auth) => wdj(root, 'search', '--json', '--k', '10', '--authority', auth, '대금').j
  const std = ids(root, 'standard'); const st = ids(root, 'strict')
  const f = j => j.facts.map(x => x.id).sort()
  check(JSON.stringify(f(std)) === JSON.stringify([tu, tv, tc].sort()), 'standard: verified, carried and unverified are facts; failed is not', std)
  check(JSON.stringify(f(st)) === JSON.stringify([tv, tc].sort()), 'strict: verified and carried only', st)
  check(st.blocked.some(r => r.id === tu && r.category === 'unverified') && st.blocked.some(r => r.id === tf && r.category === 'blocked') && std.blocked.some(r => r.id === tf), 'strict names the unverified one as unverified debt; failed is blocked everywhere', st.blocked)
  const carried = std.facts.find(x => x.id === tc)
  check(carried.verification.state === 'carried' && /vouches for that reading only/.test(carried.verification.limit), 'a carried fact states what the carry does not vouch for', carried)
  check(wdj(root, 'search', '--json', '대금').j.authority === 'standard', 'without --authority the mine\'s own authority answers')
  const r2 = await makeMine({ authority: 'strict' })
  newCard(r2, '대금은 계약 후 30일 안에 지급한다', LPAY, ['대금'])
  const j2 = wdj(r2, 'search', '--json', '대금').j
  check(j2.authority === 'strict' && j2.facts.length === 0 && j2.blocked.length === 1, 'a strict mine answers strictly by default', j2)
}

// ---- 4. k counts eligible results ------------------------------------------------------------------------------
{
  groups++
  const root = await makeMine()
  const a = newCard(root, '배송 배송 배송 기한은 7일이다', L7)
  const b = newCard(root, '배송 배송 기한은 14일이다', L14)
  const c = newCard(root, '배송 기한 변경을 적었다', CHG)
  setConflicts(root, [{ id: 'c001', targets: [a], candidates: [{ claim: '배송은 10일', source: 'm001' }], created: '2026-11-17' }])
  await ledger(root, [[b, 'failed']])
  const j = wdj(root, 'search', '--json', '--k', '1', '배송').j
  check(j.facts.length === 1 && j.facts[0].id === c, 'k=1 still returns the eligible card ranked below two that may not answer', j)
  check(j.pending.some(r => r.id === a && r.category === 'pending' && r.conflicts.includes('c001') && !('claim' in r)) && j.blocked.some(r => r.id === b && !('claim' in r)), 'the higher ones are narrow references with no claim', j)
  check(j.conflicts.length === 1 && j.conflicts[0].id === 'c001' && j.conflicts[0].candidates === 1 && !JSON.stringify(j.conflicts).includes('10일'), 'the conflict is a reference — no candidate text', j.conflicts)
  check(j.counts.eligible_matched === 1 && j.counts.pending_matched === 1 && j.counts.blocked_matched === 1, 'the counts say what matched in each state')
}

// ---- 5. an adopted full_text artifact ------------------------------------------------------------------------------
{
  groups++
  const root = await makeMine()
  const t = newCard(root, '정기 점검 약관의 현재 전문이다', ART, ['약관'], { full_text: true })
  const o = newCard(root, '배송은 영업일 기준 7일 이내다', L7, ['약관'])
  const c = wd(root, 'truth', 'content', t)
  check(c.rc === 0 && c.stdout === ART, 'truth content writes the exact bytes, nothing added', JSON.stringify(c.stdout))
  const cj = wdj(root, 'truth', 'content', t, '--json')
  check(cj.j.ok && cj.j.content === ART && cj.j.content_sha === sha(Buffer.from(ART, 'utf8')) && cj.j.bytes === Buffer.byteLength(ART), '--json carries the content with its digest', cj.j)
  const s = wdj(root, 'search', '--json', '분기 첫 주').j
  check(s.facts.length === 1 && s.facts[0].id === t && s.facts[0].full_text.bytes === Buffer.byteLength(ART) && !JSON.stringify(s).includes('분기 첫 주에 한다'), 'the artifact is found by its content; the packet points at it, not quoting it', s)
  const no = wdj(root, 'truth', 'content', o, '--json')
  check(no.rc === 1 && no.j.error === 'not-an-artifact', 'an ordinary card has no "content" — its sources are an audit read', no.j)
  // a pointer fact: the claim names the text and defers to its quote, but the card is no artifact (0.12.8)
  const p = newCard(root, '정기 점검 약관의 전문은 다음과 같다', ART, ['약관'])
  const pt = newCard(root, '점검 약관 전문은 다음과 같다', ART, ['약관'], { full_text: true })
  const vw = wdj(root, 'validate', '--json').j.warnings.filter(w => w.code === 'TRUTH-POINTER-NOT-FULLTEXT')
  check(vw.length === 1 && vw[0].message.includes(p) && !vw[0].message.includes(pt) && !vw[0].message.includes(` ${o} `) && !vw[0].message.includes(`(${t}`), 'validate names the pointer fact that is no artifact — not the artifact with the same claim shape, not an ordinary card', vw)
  // "X 가사 전문 — 요약": names a whole text without "다음과 같다", far shorter than its multi-line quote (0.12.9)
  const LYR = '첫 줄 가사는 정류장을 지나쳐 걷는 저녁의 이야기\n둘째 줄 가사는 은행잎이 덮은 길을 세어 보는 마음\n셋째 줄 가사는 신호를 기다리며 가로수를 세는 손끝\n넷째 줄 가사는 매일 지나던 길에서 멈추게 되는 발걸음\n다섯째 줄 가사는 집까지 십오 분 거리를 늘리는 핑계\n여섯째 줄 가사는 아직도 걷는 중이라는 고백'
  const root3 = await makeMine({ extraMats: { m002: [`# 가사\n\n${LYR}\n`] } })
  const sum = newCard(root3, '시험곡 가사 전문 — 여섯 줄', LYR, ['가사'], {}, 'm002')
  const said = newCard(root3, '시험곡 가사 전문은 정류장을 지나쳐 걷는 저녁, 은행잎이 덮은 길을 세어 보는 마음, 신호를 기다리며 가로수를 세는 손끝, 매일 지나던 길에서 멈추게 되는 발걸음, 집까지 십오 분 거리를 늘리는 핑계, 아직도 걷는 중이라는 고백을 차례로 말한다', LYR, ['가사'], {}, 'm002')
  const vw3 = wdj(root3, 'validate', '--json').j.warnings.filter(w => w.code === 'TRUTH-POINTER-NOT-FULLTEXT')
  check(vw3.length === 1 && vw3[0].message.includes(sum) && !vw3[0].message.includes(said), 'a "전문 — 요약" claim far shorter than its multi-line quote is a pointer; a claim that carries its own words is not', vw3)
  // coverage naming a card deleted through truth apply is an old record, not a dangling id (0.12.9)
  writeFileSync(join(root3, 'truths', 'coverage.md'), `# coverage\n\n## m001 자료 m001\n- 본문 → ${sum} · ${said}\n## m002 자료 m002\n- 가사 → ${sum}\n- 오타 → t999\n`)
  const unit = wdj(root3, 'truth', 'evidence', said, '--json').j.unit
  const del = apply(root3, { key: 'test:delete-said', reason: '시험 삭제', ops: [{ op: 'delete', truth: said, expect: unit, replaced_by: sum }] })
  const vd = wdj(root3, 'validate', '--json').j
  const dw = vd.warnings.filter(w => w.code === 'COVERAGE-DELETED-REF'); const dp = vd.diagnostics.filter(d => d.code === 'COVERAGE-DANGLING')
  check(del.rc === 0 && dw.length === 1 && dw[0].message.includes(said) && dp.length === 1 && dp[0].message.includes('t999') && !dp[0].message.includes(said), 'a deleted card still named in coverage is one warning; an id no card and no history knows stays a problem', { del: del.out, dw, dp })
  setConflicts(root, [{ id: 'c001', targets: [t], candidates: [{ claim: '다른 판', source: 'm001' }], created: '2026-11-17' }])
  const ne = wdj(root, 'truth', 'content', t, '--json')
  check(ne.rc === 1 && ne.j.error === 'not-eligible', 'a contested artifact is not opened as current', ne.j)
}

// ---- 6. list: the whole range, then pages ----------------------------------------------------------------------------
{
  groups++
  const root = await makeMine({ required: ['일정', '보증'] })
  const ids = []
  for (let i = 0; i < 5; i++) ids.push(newCard(root, `배송 조항 ${i}은 영업일 기준 7일 이내다`, L7, i < 4 ? ['일정'] : ['대금']))
  const tw = newCard(root, '보증 기간은 출고 후 3년이다', LWARR, ['보증'])
  setConflicts(root, [
    { id: 'c001', targets: [ids[0]], candidates: [{ claim: '7일 아님', source: 'm001' }], created: '2026-11-17' },
    { id: 'c002', targets: [], candidates: [{ claim: '배송은 9일', source: 'm001', tags: ['일정'] }], created: '2026-11-17' },
    { id: 'c003', targets: [], candidates: [{ claim: '무엇인가', source: 'm001' }], created: '2026-11-17' }
  ])
  writeFileSync(join(root, '.weavedoc-state', 'currency-review.json'), JSON.stringify({ version: 1, pending: [{ id: 'r001', verdict: 'scoped', cards: [ids[1], tw], line_sha: 'a'.repeat(64), said: null }] }, null, 2) + '\n')
  await ledger(root, [[ids[2], 'failed']])
  const p1 = wdj(root, 'list', '--json', '--tags', '일정,보증', '--page-size', '2').j
  const s = p1.summary
  check(s.total === 5 && s.eligible === 1 && s.pending === 1 && s.review === 2 && s.blocked === 1, 'the summary counts the whole range: 5 cards, 1 eligible, 1 contested, 2 under review, 1 failed', s)
  const tag = t => s.by_tag.find(b => b.tag === t)
  check(tag('일정').total === 4 && tag('일정').eligible === 1 && tag('보증').total === 1 && tag('보증').eligible === 0 && !s.by_tag.some(b => b.tag === '대금'), 'per-tag counts inside the filter', s.by_tag)
  check(p1.warnings.some(w => w.code === 'REQUIRED-TAG-NO-ELIGIBLE' && w.tag === '보증') && !p1.warnings.some(w => w.code === 'REQUIRED-TAG-NO-ELIGIBLE' && w.tag === '일정'), 'a required tag with no eligible fact is warned; one with an eligible fact is not', p1.warnings)
  check(p1.conflicts.some(c => c.id === 'c001') && p1.conflicts.some(c => c.id === 'c002' && c.targetless) && p1.unknown_scope.some(c => c.id === 'c003') && p1.warnings.some(w => w.code === 'UNKNOWN-SCOPE-PENDING'), 'conflicts by target, by candidate tag (targetless), and the tagless one as unknown-scope', [p1.conflicts, p1.unknown_scope])
  check(p1.items.length === 2 && p1.page.page_complete && !p1.page.end_of_list && p1.page.next_cursor, 'a page of two, more to come', p1.page)
  const seen = [...p1.items.map(x => x.id)]
  let cur = p1.page.next_cursor; let pages = 1; let same = true; let lastPage = null
  while (cur) {
    const p = wdj(root, 'list', '--json', '--tags', '일정,보증', '--page-size', '2', '--cursor', cur).j
    if (!p.ok) break
    pages++; seen.push(...p.items.map(x => x.id)); same = same && JSON.stringify(p.summary) === JSON.stringify(s)
    cur = p.page.next_cursor; lastPage = p.page
  }
  check(pages === 3 && seen.length === 5 && new Set(seen).size === 5 && same && lastPage.end_of_list && lastPage.next_cursor === null, 'the cursor walks to the end; every page carries the same whole-range summary', [pages, seen, lastPage])
  check(p1.items.filter(x => x.category !== 'eligible').length > 0 && p1.items.filter(x => x.category !== 'eligible').every(x => x.not_a_fact && !('claim' in x)) && /client read every page/.test(p1.note), 'non-eligible items are references; the note says page_complete is not "read"', p1.items)
  const all = wdj(root, 'list', '--json').j
  check(all.summary.total === 6 && all.summary.by_tag.some(b => b.tag === '대금'), 'with no filter the range is every card')
}

// ---- 7. cursors ------------------------------------------------------------------------------------------------------
{
  groups++
  const root = await makeMine()
  const a = newCard(root, '배송 조항 하나', L7); newCard(root, '배송 조항 둘', L14); newCard(root, '배송 조항 셋', CHG)
  const p1 = wdj(root, 'list', '--json', '--page-size', '1').j
  const c = p1.page.next_cursor
  check(wdj(root, 'list', '--json', '--page-size', '1', '--cursor', c).j.ok, 'an unchanged mine follows the cursor')
  check(wdj(root, 'list', '--json', '--page-size', '2', '--cursor', c).j.error === 'cursor-filter' && wdj(root, 'list', '--json', '--page-size', '1', '--tags', '일정', '--cursor', c).j.error === 'cursor-filter', 'another page size or filter refuses the cursor')
  check(wdj(root, 'list', '--json', '--cursor', 'not-a-cursor').j.error === 'cursor-malformed', 'a forged cursor refuses')
  check(apply(root, { key: 'user:edit', reason: '시험', ops: [{ op: 'put', truth: a, expect: await unit(root, a), card: { claim: '배송 조항 하나(고침)', tags: ['일정'] }, evidence: [{ role: 'primary', material: 'm001', quote: L7 }] }] }).rc === 0, 'a change between pages')
  const p2 = wdj(root, 'list', '--json', '--page-size', '1', '--cursor', c)
  check(p2.rc === 1 && p2.j.error === 'cursor-stale', 'the next page refuses — pages from two states are never joined', p2.j)
}

// ---- 8. the whole input is re-checked before returning -----------------------------------------------------------------
{
  groups++
  const root = await makeMine()
  const a = newCard(root, '배송은 영업일 기준 7일 이내다', L7)
  const other = newCard(root, '대금은 계약 후 30일 안에 지급한다', LPAY, ['대금'])
  const m = await mineOf(root); const C = await ct(root)
  const op = join(root, 'truths', `${other}.md`); const ob = readFileSync(op)
  let n = 0
  const once = C.searchCurrent(m, '배송', {}, { afterRead: () => { if (n++ === 0) writeFileSync(op, ob.toString('utf8').replace('tags: [대금]', 'tags: [대금, 배송]')) } })
  check(once.ok && once.retried === 1, 'a card OUTSIDE the result changing mid-read is caught and read again', once)
  writeFileSync(op, ob)
  const twice = C.searchCurrent(m, '배송', {}, { afterRead: k => writeFileSync(op, ob.toString('utf8') + `# ${k}\n`) })
  check(!twice.ok && twice.error === 'mine-changed' && twice.changed.some(x => x.endsWith(`${other}.md`)), 'changing every time refuses, naming the file', twice)
  writeFileSync(op, ob)
  const cor = join(root, 'materials', 'm009')
  const r3 = C.searchCurrent(m, '배송', {}, { afterRead: k => { if (k === 0) { mkdirSync(cor); writeFileSync(join(cor, 'converted.md'), material('m009', '# 정정\n\n납기를 고친다.\n', { corrects: '[m001]' })) } } })
  check(r3.ok && r3.retried === 1 && r3.facts.length === 0 && r3.blocked.some(x => x.id === a && x.category === 'uncurated'), 'a new correcting material mid-read is caught; the re-read sees the fact needs a look', r3)
  rmSync(cor, { recursive: true, force: true })
  const mk = join(root, '.weavedoc-state', 'truth-apply.inflight.json')
  const r4 = C.listCurrent(m, {}, { afterRead: k => { if (k === 0) writeFileSync(mk, '{}') } })
  check(!r4.ok && r4.error === 'inflight-unreadable', 'a marker appearing mid-read is caught; the re-read refuses on it', r4)
  unlinkSync(mk)
  const r5 = C.searchSources(m, '보증', {}, { afterRead: k => { if (k === 0) appendFileSync(join(root, 'materials', 'm001', 'converted.md'), '\n덧붙임.\n') } })
  check(r5.ok && r5.retried === 1, 'the audit search re-checks its inputs too', r5)
}

// ---- 9. damaged state -------------------------------------------------------------------------------------------------------
{
  groups++
  const root = await makeMine()
  newCard(root, '배송은 영업일 기준 7일 이내다', L7)
  const lp = join(root, 'truths', 'verify-ledger.tsv')
  writeFileSync(lp, LEDGER_HEADER + 't001\tnot-a-digest\tverified\n\tx\n')
  const s = wdj(root, 'search', '--json', '배송').j
  check(s.ok && s.facts.length === 0 && s.blocked.length === 1 && s.blocked.every(r => r.category === 'unknown'), 'a malformed ledger: no fact, every match unknown — never "unverified"', s)
  unlinkSync(lp)
  const cf = join(root, '.weavedoc-state', 'conflicts.json'); const cb = readFileSync(cf)
  writeFileSync(cf, '{"version":1,"open":[{')
  const s2 = wdj(root, 'search', '--json', '배송')
  check(s2.rc === 1 && s2.j.error === 'conflicts-unreadable' && wdj(root, 'list', '--json').j.error === 'conflicts-unreadable', 'an unreadable conflict ledger refuses search and list', s2.j)
  writeFileSync(cf, cb)
  const cr = join(root, '.weavedoc-state', 'currency-review.json'); const crb = readFileSync(cr)
  unlinkSync(cr)
  check(wdj(root, 'search', '--json', '배송').j.error === 'currency-unreadable', 'a missing currency-review ledger refuses (pending unknown, not zero)')
  writeFileSync(cr, crb)
  mkdirSync(join(root, '.weavedoc-state', 'truth-apply.inflight.json'))
  check(wdj(root, 'search', '--json', '배송').j.error === 'inflight-unreadable' && wdj(root, 'list', '--json').j.error === 'inflight-unreadable', 'a marker that cannot be read refuses (which cards are mid-write is unknown)')
  rmSync(join(root, '.weavedoc-state', 'truth-apply.inflight.json'), { recursive: true })
  const native = process.platform === 'win32' ? root.replace(/\//g, '\\') : root
  const s3 = spawnSync('node', [join(root, '.weavedoc', 'bin', 'weavedoc.mjs'), '--root', native, 'search', '--json', '배송'], { cwd: tmpdir(), encoding: 'utf8' })
  check(s3.status === 0 && JSON.parse(s3.stdout).facts.length === 1, 'a native root path (backslashes on Windows) reads the same mine', s3.stdout + s3.stderr)
}

// ---- 10. history of a change still in flight ------------------------------------------------------------------------------------
{
  groups++
  const root = await makeMine()
  const t = newCard(root, '배송은 영업일 기준 7일 이내다', L7)
  const ch = { key: 'user:half', reason: '시험', ops: [{ op: 'put', truth: t, expect: await unit(root, t), card: { claim: '배송은 영업일 기준 14일 이내다', tags: ['일정'] }, evidence: [{ role: 'primary', material: 'm001', quote: L14 }] }] }
  const k = spawnSync('node', [DRIVER, root, file(root, JSON.stringify(ch)), 'file:2'], { encoding: 'utf8' })
  check(k.status === 9, 'stopped after the history line was written', k.stdout + k.stderr)
  const h = wdj(root, 'truth', 'history', t, '--json').j
  check(h.ok && h.entries.length === 2 && h.entries[1].key === 'user:half' && /in flight/.test(h.entries[1].state) && h.entries[0].state === 'committed', 'the in-flight change reads as in flight, never as done', h.entries)
  const s = wdj(root, 'search', '--json', '배송').j
  check(s.ok && s.facts.length === 0 && s.blocked.some(r => r.id === t && r.category === 'inflight'), 'and the card is not an answer meanwhile', s)
  check(wd(root, 'truth', 'resume').rc === 0 && wdj(root, 'truth', 'history', t, '--json').j.entries[1].state === 'committed', 'after resume it is committed')
}

// ---- 11. retag on v4 -------------------------------------------------------------------------------------------------------------
{
  groups++
  const root = await makeMine({ required: ['일정'] })
  const a = newCard(root, '배송은 영업일 기준 7일 이내다', L7, ['일정', '배송'])
  const b = newCard(root, '대금은 계약 후 30일 안에 지급한다', LPAY, ['일정'])
  const c = newCard(root, '보증 기간은 출고 후 3년이다', LWARR, ['보증'])
  mkdirSync(join(root, 'documents', 'd1'))
  writeFileSync(join(root, 'documents', 'd1', 'plan.md'), `---\ndoc_id: d1\ndoc_type: report\ntone: 담백하게\nstatus: planned\nscope_tags: [일정]\ncited_truths: [${a}]\n---\n\n# 개요\n`)
  const before = tree(root)
  const dry = wd(root, 'retag', '일정', '납기', '--dry')
  check(dry.rc === 0 && tree(root) === before, 'retag --dry writes nothing', dry.out)
  const r = wd(root, 'retag', '일정', '납기')
  check(r.rc === 0 && /one truth apply/.test(r.out), 'retag is one truth apply', r.out)
  const card = id => readFileSync(join(root, 'truths', `${id}.md`), 'utf8')
  check(/tags: \[납기, 배송\]/.test(card(a)) && /tags: \[납기\]/.test(card(b)) && /tags: \[보증\]/.test(card(c)), 'the cards carrying the tag are renamed; the others are not', [card(a), card(b)])
  const plan = readFileSync(join(root, 'documents', 'd1', 'plan.md'), 'utf8'); const prj = readFileSync(join(root, 'project.md'), 'utf8')
  check(/scope_tags: \[납기\]/.test(plan) && /status: stale/.test(plan) && /required_tags: \[납기\]/.test(prj), 'scope_tags and required_tags in the same change; the plan citing a re-put card is marked stale', [plan, prj])
  const log = readFileSync(join(root, 'truths', 'history', 'changes.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l)).filter(e => e.key.startsWith('retag:'))
  check(log.length === 1 && log[0].ops.length === 2 && log[0].files.some(f => f.path === 'project.md') && log[0].files.some(f => f.path === 'documents/d1/plan.md'), 'one change-log line naming the cards and both files', log)
  const ha = wdj(root, 'truth', 'history', a, '--json').j
  check(ha.entries.at(-1).key === log[0].key && ha.entries.at(-1).before_card.includes('일정'), 'each card\'s history keeps its old tags')
  check(readFileSync(join(root, 'truths', 'evidence', `${a}.json`), 'utf8').includes(L7), 'the evidence entries are kept whole')
  const l = wdj(root, 'list', '--json', '--tags', '납기').j
  check(l.summary.total === 2 && !l.warnings.some(w => w.code === 'REQUIRED-TAG-NO-ELIGIBLE'), 'the renamed tag lists the same cards; the required tag follows the rename', l)
  const again = tree(root)
  const r2 = wd(root, 'retag', '일정', '납기')
  check(r2.rc === 0 && tree(root) === again, 'retag again: nothing carries the old tag, nothing written', r2.out)
}

// ---- 12. the other readers, the refusals, v3, the semantic lane ----------------------------------------------------------------------
{
  groups++
  const root = await makeMine({ extraMats: { m002: ['# 정정\n\n납기 절을 고친다.\n', { corrects: '[m001 §납기]' }] } })
  const a = newCard(root, '배송은 영업일 기준 7일 이내다', L7)
  const b = newCard(root, '대금은 계약 후 30일 안에 지급한다', LPAY, ['대금'])
  const im = wd(root, 'impact', 'm001')
  check(im.rc === 0 && im.out.includes('m002') && im.out.includes(`${a}:`) && im.out.includes(`${b}:`) && /primary/.test(im.out), 'impact names the correction and the truths grounded on the material (from evidence)', im.out)
  const ef = wdj(root, 'effects', '--json')
  check(ef.rc === 0 && ef.j.protocol === 2 && ef.j.affected.some(x => x.truth === a) && !ef.j.affected.some(x => x.truth === b), 'effects: the correction reaches the 납기 fact, not the 대금 one', ef.j)
  const st = wd(root, 'status')
  check(/current truths \(standard\): 1 of 2 eligible now/.test(st.out) && /uncurated 1/.test(st.out) && !/answer from their own fragments/.test(st.out), 'status reports adoption from the same model; no fragment-answer line', st.out)
  check(wd(root, 'displace', file(root, '{}')).rc === 2, 'displace still refuses on schema 4 (no role)')
  // v3 (0.12.0 gate): no reader answers a v3 mine — not protocol 1, not list — every one refuses toward
  // migrate v4, and the refusal reads nothing (a fragment packet would be a v3 reading served as a fact)
  const r3 = mkdtempSync(join(tmpdir(), 'wd-ct3-')); temps.push(r3)
  cpSync(join(REPO, '.weavedoc'), join(r3, '.weavedoc'), { recursive: true, filter: s => !s.endsWith('mine.lock') })
  writeFileSync(join(r3, '.weavedoc', 'config.yaml'), readFileSync(join(REPO, '.weavedoc', 'templates', 'config.yaml'), 'utf8').replace(/^version: 4$/m, 'version: 3'))
  mkdirSync(join(r3, '.weavedoc-state'))
  writeFileSync(join(r3, '.weavedoc-state', 'conflicts.json'), '{\n  "version": 1,\n  "open": []\n}\n')
  writeFileSync(join(r3, '.weavedoc-state', 'id-sequences.json'), JSON.stringify({ version: 1, next: { conflict: 1, material: 10, truth: 10 } }) + '\n')
  for (const d of ['inbox', 'materials', 'truths', 'documents']) mkdirSync(join(r3, d))
  writeFileSync(join(r3, 'project.md'), '---\nversion: 3\nlanguage: ko\nroles: [회의록]\n---\n')
  mkdirSync(join(r3, 'materials', 'm001')); writeFileSync(join(r3, 'materials', 'm001', 'converted.md'), material('m001', BODY1))
  writeFileSync(join(r3, 'truths', 't001.md'), `---\nid: t001\nclaim: "배송은 영업일 기준 7일 이내다"\nsource: m001\nlocation: "§납기"\ntags: [일정]\n---\n\n${L7}\n`)
  const v3 = wd(r3, 'search', '--json', '배송')
  check(v3.rc === 2 && v3.stdout === '' && /schema v3/.test(v3.out) && /migrate v4 --check/.test(v3.out), 'a v3 mine gets no packet — search refuses toward migrate v4 (the public protocol 1 is gone)', v3.out)
  for (const args of [['list'], ['truth', 'content', 't001'], ['pull', '배송'], ['status'], ['reindex']]) {
    const r = wd(r3, ...args)
    check(r.rc === 2 && /migrate v4/.test(r.out), `${args[0]} on a v3 mine refuses toward migrate v4`, r.out)
  }
  check(wd(r3, 'migrate', 'v4', '--check').rc === 0 && wd(r3, 'version').rc === 0, 'migrate --check and version still run on it')
  // the semantic lane on v4 embeds current texts only
  const fake = join(root, '..', `ct-fake-${process.pid}.cjs`); temps.push(fake)
  const log = join(root, '..', `ct-fake-${process.pid}.log`); temps.push(log); writeFileSync(log, '')
  writeFileSync(fake, `
const C = [['배송','납기'], ['대금','지급'], ['보증']]
const out = []
for (const l of require('fs').readFileSync(0, 'utf8').split('\\n').filter(Boolean)) {
  const { id, text } = JSON.parse(l)
  require('fs').appendFileSync(process.env.FAKE_LOG, text.split('\\n').join(' | ') + '\\n')
  const v = C.map(ws => ws.some(w => text.includes(w)) ? 1 : 0); v.push(0.1)
  const s = Math.sqrt(v.reduce((a, x) => a + x * x, 0))
  out.push(JSON.stringify({ id, model: 'fake', revision: 'r1', dim: 4, vector: v.map(x => x / s) }))
}
process.stdout.write(out.join('\\n') + '\\n')
`)
  writeFileSync(join(root, '.weavedoc-retrieval.json'), JSON.stringify({ embed: { command: [process.execPath, fake], model: 'fake', revision: 'r1', dim: 4 } }))
  const env = { ...process.env, FAKE_LOG: log }
  const pr = spawnSync('node', [join(root, '.weavedoc', 'bin', 'weavedoc.mjs'), 'search', '--prepare'], { cwd: root, encoding: 'utf8', env })
  check(pr.status === 0 && /2 current truth\(s\)/.test(pr.stdout), 'prepare embeds the current truths', pr.stdout + pr.stderr)
  const logged = readFileSync(log, 'utf8')
  check(!logged.includes('보증 기간은 출고 후 3년') && !logged.includes(L7) && !logged.includes('납기 절을 고친다'), 'no material line or evidence quote is embedded', logged)
  const sj = spawnSync('node', [join(root, '.weavedoc', 'bin', 'weavedoc.mjs'), 'search', '--json', '지급'], { cwd: root, encoding: 'utf8', env })
  const sp = JSON.parse(sj.stdout)
  check(sp.lanes.semantic.state === 'ran' && sp.facts.some(f => f.id === b), 'the lane ran over current facts', sp)
  check(spawnSync('node', [join(root, '.weavedoc', 'bin', 'weavedoc.mjs'), 'search', '--prepare', 'm001'], { cwd: root, encoding: 'utf8', env }).status === 2, 'prepare takes no material on schema 4 (materials are not answer units)')
}

if (failed.length) { console.log(failed.join('\n---\n')); console.log(`FAILED ${failed.length}`); process.exit(1) }
console.log(`current-truth-properties: groups=${groups} cases=${cases}`)
