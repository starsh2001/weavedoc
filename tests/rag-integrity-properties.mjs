// ISSUE-12 — where a reader's reading of the mine parted from the shared readers, and where an entry
// NAME reached outside the mine. Six defects, each pinned on a throwaway mine. 0.12.0: the
// mine is schema 4 and the reader is search protocol 2 (current facts) — 0.11 pinned these on the
// protocol-1 fragment packet of a v3 mine, which no command answers any more. Each defect is the same
// defect on the reader that answers now:
//   1 the verification judge — one function for search · scope · status: a dead ledger, a final odd
//     word, a final malformed row, and the repaired id a later good row rehabilitates
//   2 the rulings when they cannot be read (verify.md unreadable, its section contract broken, a live
//     effect line outside the section, a malformed effect line, empty, unterminated) — search, list and
//     pull refuse (`relations-unreadable`), validate blocks the stray line; the legal shapes still read
//   3 the read snapshot covers EVERY card read, not only the returned ones (content change, and an
//     unreadable card turning readable), with one retry and an explicit refusal
//   4 a missing / unreadable / refused conflict ledger is a refusal, never zero conflicts
//   5 a [record] pair's other card rides in the packet whatever its rank (each once, through a cycle)
//   6 entry names and schema ledger names are one path component; a POSIX literal backslash is a
//     character, never a separator; Windows separators, moved folders and canonical ids still work
// Exact totals at the end are the vacuity guard. The platform group runs a different set on each OS.
// WD_PROP_COLLECT=1 lists every failing assertion instead of stopping at the first (the red-first run).
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, cpSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, join } from 'node:path'
import { LEDGER_HEADER, ledgerRow, lib, makeMine, material, tmpFile, today, track, unitOf, verifyMd, wd as wd0 } from './v4-fixture.mjs'

const WIN = process.platform === 'win32'
let cases = 0; let groups = 0; let plat = 0
const failed = []
const check = (cond, msg, input = '') => {
  cases++
  if (process.env.WD_PROP_COLLECT && !cond) { failed.push(`${msg}\n  INPUT=${JSON.stringify(input).slice(0, 600)}`); return }
  assert.ok(cond, `${msg}\nINPUT=${typeof input === 'string' ? input : JSON.stringify(input).slice(0, 2000)}`)
}
const pcheck = (cond, msg, input = '') => { plat++; cases--; check(cond, msg, input) }
const wd = (...a) => wd0(...a)
const search = (root, ...q) => { const r = wd(root, 'search', '--json', ...q); try { return { rc: r.rc, ...JSON.parse(r.stdout) } } catch { throw new Error(`search did not print JSON (rc ${r.rc}): ${r.out}`) } }

// group 1 — the verification judge: search, scope and status read one ledger one way.
{
  groups++
  const root = makeMine({ m001: { body: '# 계약\n\n납기는 9월 30일이다.\n' } }, { t001: { claim: '납기는 9월 30일이다', source: 'm001', quote: '납기는 9월 30일이다.' } })
  const v = await lib(root, 'verify.mjs')
  check(typeof v.ledgerUnitState === 'function' && typeof v.ledgerDeadState === 'function', 'verify.mjs exports the one per-unit judge (ledgerUnitState) and the dead-ledger test', Object.keys(v))
  const src = f => readFileSync(join(root, '.weavedoc', 'bin', 'lib', f), 'utf8')
  check(['cmd-scope.mjs', 'cmd-status.mjs'].every(f => /ledgerDeadState/.test(src(f))) && !/ledgerDead = (?!ledgerDeadState)/.test(src('cmd-scope.mjs') + src('cmd-status.mjs')) && /ledgerIndex/.test(src('truth-model.mjs')), 'the current-truth model, scope and status take the ledger reading from verify.mjs, none spells it again', '')
  const lf = join(root, 'truths', 'verify-ledger.tsv')
  const dg = await unitOf(root, 't001')
  const fact = () => { const p = search(root, '납기'); return p.facts.find(t => t.id === 't001') ?? p.blocked.find(t => t.id === 't001') }
  const scopeT = () => JSON.parse(wd(root, 'scope', '--json').stdout)
  writeFileSync(lf, LEDGER_HEADER + ledgerRow('t001', dg))
  check(fact().verification?.state === 'verified' && scopeT().truths.verified_bound === 1, 'baseline: a digest-bound row is verified in both', fact())
  writeFileSync(lf, LEDGER_HEADER + ledgerRow('t001', dg, 'verifed'))
  check(fact().not_a_fact && fact().axes.V === 'unknown' && scopeT().truths.verified_bound === 0, 'a final verdict word outside the enum is not a verification — V unknown, no fact (search agrees with scope)', fact())
  writeFileSync(lf, LEDGER_HEADER + ledgerRow('t001', dg) + `\t${dg}\tverified\t1\tone-pass\t${today}\n`)
  check(fact().axes?.V === 'unknown' && scopeT().ledger_state === 'headless-rows', 'a row with no id voids every unit', fact())
  check(/verification evidence cannot be read/.test(wd(root, 'status').out), 'status reads the same ledger as dead', '')
  writeFileSync(lf, LEDGER_HEADER + ledgerRow('t001', dg) + `t001\t${dg}\tverified\t1\tone-pass\n`)
  check(fact().axes?.V === 'unknown', 'a final malformed row quarantines the id, the earlier verified row does not resurrect', fact())
  writeFileSync(lf, LEDGER_HEADER + ledgerRow('t001', dg, 'verifed') + ledgerRow('t001', dg))
  check(fact().verification?.state === 'verified' && scopeT().truths.verified_bound === 1, 'a superseded typo does not void the id a later good row repaired (oddWords is history)', fact())
}

// group 2 — the rulings when they cannot be read.
{
  groups++
  const body = '# 정책\n\n## 1. 고객\n\n배송은 3일 안에 한다.\n\n환불은 7일 안에 한다.\n'
  const root = makeMine({ m001: { body } }, { t001: { claim: '배송은 3일 안에 한다', source: 'm001', quote: '배송은 3일 안에 한다.' }, t002: { claim: '환불은 7일 안에 한다', source: 'm001', quote: '환불은 7일 안에 한다.' } })
  mkdirSync(join(root, 'documents', 'd1'))
  const plan = '---\ndoc_id: d1\ndoc_type: report\ntone: 보고\nstatus: planned\ncited_truths: [t001]\n---\n'
  writeFileSync(join(root, 'documents', 'd1', 'plan.md'), plan)
  const vf = join(root, 'truths', 'verify.md')
  const vfBytes = () => { try { return readFileSync(vf).toString('base64') } catch (e) { return e.code } }
  const closed = label => {
    const s = search(root, '배송')
    check(s.rc === 1 && s.ok === false && s.error === 'relations-unreadable' && !('facts' in s), `${label}: search refuses (relations-unreadable), no packet`, s)
    const l = wd(root, 'list', '--json'); const p = wd(root, 'pull', '배송')
    check(l.rc === 1 && JSON.parse(l.stdout).error === 'relations-unreadable' && p.rc === 1 && /relations-unreadable/.test(p.out), `${label}: list and pull refuse the same way`, [l.stdout.slice(0, 200), p.out])
    const h = wd(root, 'search', '배송')
    check(h.rc === 1 && /verify\.md/.test(h.out) && !/undefined|TypeError|at .*\.mjs/.test(h.out), `${label}: the human refusal names the file and does not crash`, h.out)
    const before = vfBytes(); const dr = wd(root, 'displace', tmpFile(root, 'r.jsonl', '{}\n'))
    check(dr.rc === 2 && vfBytes() === before, `${label}: displace refuses on schema 4 and writes nothing`, dr.out)
  }
  // absent verify.md is the normal not-yet-run state
  const base = search(root, '배송')
  check(base.ok && base.facts.some(f => f.id === 't001'), 'an absent verify.md is the normal not-run state: the facts answer', base)
  mkdirSync(vf)
  closed('verify.md is a directory')
  rmSync(vf, { recursive: true })
  const dline = `- [displaced] t001 ↔ m001 §1 — 기각 (m001@${'a'.repeat(64)} §1 occ 1 frag ${'b'.repeat(8)} [0,10) "환불은 7일 안에 한다." by t002) (${today}, run 1) (사용자: "환불은 14일")`
  const good = verifyMd(`- [record] t001 ↔ t002 — 배송과 환불 기한 (${today}, run 1)\n`)
  writeFileSync(vf, good)
  check(search(root, '배송').facts.find(f => f.id === 't001')?.relations.length === 1, 'baseline: the readable ruling travels with the fact', '')
  writeFileSync(vf, good.replace('## Adjudications', '## Adjudication'))
  closed('the Adjudications heading is misnamed (the record line stands outside every section)')
  writeFileSync(vf, good.replace('## Human queue\n', `## Human queue\n- [released] m001 — x (releases: 0123456789abcdef) (${today}, run map) (사용자: "x")\n`))
  closed('a [released] line in another section')
  check(/ADJ-EFFECT-MALFORMED/.test(wd(root, 'validate').out), 'validate blocks the stray effect line', '')
  writeFileSync(vf, good.trimEnd() + '\n' + dline.replace(/frag [0-9a-f]+/, 'frag broken') + '\n')
  check(/ADJ-EFFECT-MALFORMED/.test(wd(root, 'validate').out), 'validate blocks a malformed effect line inside the section', '')
  for (const [label, text] of [
    ['an empty verify.md', ''],
    ['no Adjudications section (an empty misnamed heading)', verifyMd('').replace('## Adjudications', '## Adjudication')],
    ['an unterminated comment hides the rulings', good.replace('## Adjudications\n', '## Adjudications\n<!--\n')],
    ['an unterminated fence hides the rulings', good.replace('## Adjudications\n', '## Adjudications\n```\n')]
  ]) { writeFileSync(vf, text); closed(label) }
  // ... while the legal shapes stay readable: rounds of sections, an empty section, closed examples
  const rel = () => search(root, '배송').facts.find(f => f.id === 't001')?.relations ?? null
  writeFileSync(vf, verifyMd('') + `\n## Adjudications\n- [record] t001 ↔ t002 — 배송과 환불 기한 (${today}, run 2)\n`)
  check(rel()?.length === 1, 'two Adjudications sections (one per round) read whole; the pair in the later one applies', rel())
  writeFileSync(vf, verifyMd(''))
  check(Array.isArray(rel()) && rel().length === 0, 'an empty Adjudications section is "no ruling yet", readable', rel())
  writeFileSync(vf, good.trimEnd() + '\n<!-- - [record] t001 ↔ garbled — an example in a comment -->\n```\n- [bind] t001 ↔ t002 — an example in a fence\n```\n')
  check(rel()?.length === 1 && !/ADJ-RELATION-MALFORMED/.test(wd(root, 'validate').out), 'a closed comment and a closed fence holding examples stay readable and parse nothing', rel())
  writeFileSync(vf, good)
  check(rel()?.length === 1 && wd(root, 'propagate', '--json').rc === 0, 'repaired: the facts answer again, propagate records', '')
}

// group 3 — the snapshot covers every card read.
{
  groups++
  const root = makeMine({ m001: { body: '# 회의\n\n점검은 매월 한다.\n\n보고는 분기마다 한다.\n\n점검 기록은 3년 보관한다.\n' } }, {
    t001: { claim: '점검은 매월 한다', source: 'm001', quote: '점검은 매월 한다.' },
    t002: { claim: '보고는 분기마다 한다', source: 'm001', quote: '보고는 분기마다 한다.' }
  })
  const { openMine } = await lib(root, 'mine.mjs')
  const { searchCurrent } = await lib(root, 'current-truth.mjs')
  const m = openMine(join(root, '.weavedoc', 'bin'), root)
  const t2 = join(root, 'truths', 't002.md'); const t2body = readFileSync(t2, 'utf8')
  const ids = r => [...(r.facts ?? []), ...(r.blocked ?? []), ...(r.pending ?? [])].map(t => t.id)
  const first = searchCurrent(m, '점검', {})
  check(first.ok && !ids(first).includes('t002'), 'baseline: t002 is outside the result', ids(first))
  const once = searchCurrent(m, '점검', {}, { afterRead: a => { if (a === 0) writeFileSync(t2, t2body.replace('보고는 분기마다 한다', '점검 보고는 분기마다 한다')) } })
  check(once.ok && once.retried === 1 && ids(once).includes('t002'), 'a card outside the result changed mid-read is re-read, and found', { retried: once.retried, ids: ids(once) })
  writeFileSync(t2, t2body)
  const always = searchCurrent(m, '점검', {}, { afterRead: () => writeFileSync(t2, readFileSync(t2, 'utf8') + 'x') })
  check(always.ok === false && always.error === 'mine-changed' && always.changed.includes('truths/t002.md'), 'a card outside the result that keeps changing is a refusal naming it', always)
  writeFileSync(t2, t2body)
  // unreadable → readable: a directory wearing a card's name, replaced by a card mid-read
  const t3 = join(root, 'truths', 't003.md'); mkdirSync(t3)
  const t3card = t2body.replace(/^id: t002$/m, 'id: t003').replace('보고는 분기마다 한다', '점검 기록은 3년 보관한다')
  const race = searchCurrent(m, '점검', {}, { afterRead: a => { if (a === 0) { rmSync(t3, { recursive: true }); writeFileSync(t3, t3card) } } })
  check(race.ok && race.retried === 1 && ids(race).includes('t003'), 'a card unreadable at the read and readable at the re-check is a change: one re-read', { retried: race.retried, ids: ids(race) })
  rmSync(t3); mkdirSync(t3)
  const flip = searchCurrent(m, '점검', {}, { afterRead: a => { if (a % 2 === 0) { rmSync(t3, { recursive: true }); writeFileSync(t3, t3card) } else { rmSync(t3); mkdirSync(t3) } } })
  check(flip.ok === false && flip.changed.includes('truths/t003.md'), 'an unreadable↔readable race on both reads is refused', flip)
}

// group 4 — a conflict ledger that cannot be read is a refusal, never zero conflicts.
{
  groups++
  const root = makeMine({ m001: { body: '# 일정\n\n착수는 3월 2일이다.\n' }, m002: { body: '# 일정\n\n착수는 3월 9일이다.\n' } },
    { t001: { claim: '착수는 3월 2일이다', source: 'm001', quote: '착수는 3월 2일이다.' } })
  const e = tmpFile(root, 'e.json', JSON.stringify({ targets: ['t001'], candidates: [{ claim: '착수 3월 2일', source: 'm001', location: '§일정', quote: '착수는 3월 2일이다.' }, { claim: '착수 3월 9일', source: 'm002', location: '§일정', quote: '착수는 3월 9일이다.' }], created: today, note: '착수일' }))
  check(wd(root, 'conflict', 'add', e).rc === 0, 'the conflict is recorded')
  const cf = join(root, '.weavedoc-state', 'conflicts.json'); const good = readFileSync(cf, 'utf8')
  const p = search(root, '착수')
  check(p.ok && p.conflicts.length === 1 && p.conflicts[0].candidates === 2 && p.pending.some(r => r.id === 't001') && p.facts.length === 0, 'baseline: c001 rides as a reference (both sides counted, no quote), its card pending — never a fact', p)
  const refused = label => {
    const r = search(root, '착수')
    check(r.rc === 1 && r.ok === false && r.error === 'conflicts-unreadable' && !('facts' in r) && /conflicts\.json/.test(r.message), `${label}: search refuses (ok:false, conflicts-unreadable), no packet`, r)
    const h = wd(root, 'search', '착수')
    check(h.rc === 1 && /conflicts\.json/.test(h.out) && !/undefined|TypeError|at .*\.mjs/.test(h.out), `${label}: the human refusal names the ledger and does not crash`, h.out)
  }
  const j = JSON.parse(good); j.open[0].candidates[0].weight = 1
  writeFileSync(cf, JSON.stringify(j)); refused('an unknown candidate key')
  writeFileSync(cf, '{ not json'); refused('not JSON')
  rmSync(cf); refused('missing')
  mkdirSync(cf); refused('a directory wearing the name')
  rmSync(cf, { recursive: true }); writeFileSync(cf, good)
  check(search(root, '착수').ok === true, 'repaired: search answers again', '')
}

// group 5 — a [record] pair's other card rides in the packet whatever its rank.
{
  groups++
  const root = makeMine({ m001: { body: '# 회의\n\n경비 한도는 100만 원이다.\n\n출장 승인은 팀장이 한다.\n\n숙박비는 실비로 정산한다.\n\n회의실 예약은 전날까지 한다.\n' } }, {
    t001: { claim: '경비 한도는 100만 원이다', source: 'm001', quote: '경비 한도는 100만 원이다.' },
    t002: { claim: '출장 승인은 팀장이 한다', source: 'm001', quote: '출장 승인은 팀장이 한다.' },
    t003: { claim: '숙박비는 실비로 정산한다', source: 'm001', quote: '숙박비는 실비로 정산한다.' },
    t004: { claim: '회의실 예약은 전날까지 한다', source: 'm001', quote: '회의실 예약은 전날까지 한다.' }
  })
  writeFileSync(join(root, 'truths', 'verify.md'), verifyMd(`- [record] t001 ↔ t002 — 한도와 승인권 (${today}, run 1)\n- [record] t002 ↔ t003 — 승인과 정산 (${today}, run 1)\n- [record] t003 ↔ t001 — 정산과 한도 (${today}, run 1)\n`))
  const p = search(root, '--k', '1', '한도')
  const rel = p.related.map(t => t.id)
  check(p.facts.map(f => f.id).join() === 't001' && rel.includes('t002') && rel.includes('t003') && !rel.includes('t004') && new Set(rel).size === rel.length, 'both record partners of the ranked fact arrive, each once, through a cycle; the unrelated card does not', [p.facts.map(f => f.id), rel])
  const t2 = p.related.find(t => t.id === 't002')
  check(t2 && t2.claim === '출장 승인은 팀장이 한다' && t2.cite?.material === 'm001' && t2.verification && t2.via.verdict === 'record', 'the partner fact keeps its claim, citation and verification, and says why it is here', t2)
  const h = wd(root, 'search', '--k', '1', '한도').out
  check(/record with t002/.test(h) && /출장 승인은 팀장이 한다/.test(h), 'the human output names the record and shows the partner\'s claim', h)
}

// group 6 — names are one component; ledgers are one file name; real separators still work.
{
  groups++
  const root = makeMine({ m001: { body: '# 공개\n\n공개 문장이다.\n' } }, { t001: { claim: '공개 문장이다', source: 'm001', quote: '공개 문장이다.' } })
  const mine = await lib(root, 'mine.mjs')
  const { openMine, isOneName, tfileFor, mdirFor, unitDigest, join: wjoin, fwd } = mine
  const m = openMine(join(root, '.weavedoc', 'bin'), root)
  check(typeof isOneName === 'function' && isOneName('m001') && isOneName('a..b') && !isOneName('..') && !isOneName('.') && !isOneName('') && !isOneName('a/b') && !isOneName('a\\b'), 'isOneName: one component — no separator of either kind, not . or ..', '')
  check(wjoin('a', 'b/../c') === 'a/c' && wjoin('/x', 'y') === '/x/y' && wjoin('a', '..', 'b') === 'b', 'join keeps normal relative and absolute composition (no blanket .. ban)', '')
  check(fwd('a\\b') === (WIN ? 'a/b' : 'a\\b'), 'fwd: a backslash is a separator on Windows only', fwd('a\\b'))
  check(tfileFor(m, 't1') === `${m.truths}/t001.md` && mdirFor(m, 'm1') === `${m.materials}/m001`, 'canonical ids still resolve (t1 → t001, m1 → m001)', [tfileFor(m, 't1'), mdirFor(m, 'm1')])
  mkdirSync(join(root, 'elsewhere', 'm009'), { recursive: true }); writeFileSync(join(root, 'elsewhere', 'm009', 'converted.md'), material('m009', '# 밖\n\n밖 문장.\n'))
  writeFileSync(join(root, 'elsewhere', 't009.md'), '---\nid: t009\nclaim: "밖"\nsource: m009\ntags: [시험]\n---\n')
  check(mdirFor(m, '../elsewhere/m009') === null && tfileFor(m, '../elsewhere/t009') === null && unitDigest(m, 'm/../../elsewhere/m009') === null, 'a resolver handed a path, not a name, resolves nothing', '')
  // schema ledger names
  const schemaF = join(root, '.weavedoc', 'schema'); const schema0 = readFileSync(schemaF, 'utf8')
  const lf = join(root, 'truths', 'verify-ledger.tsv'); const dg = await unitOf(root, 't001')
  writeFileSync(lf, ledgerRow('t001', dg))
  const outName = `out-${basename(root)}.tsv`; const outF = join(tmpdir(), outName); track(outF)
  writeFileSync(outF, ledgerRow('t001', dg, 'failed'))
  const bad = [`../../${outName}`, `..\\..\\${outName}`, outF.replace(/\\/g, '/'), 'C:x.tsv', 'C:\\x.tsv', 'sub/x.tsv', '..']
  for (const v of bad) {
    writeFileSync(schemaF, schema0.replace(/^verify\.ledger\.file: .*$/m, `verify.ledger.file: ${v}`))
    const s = wd(root, 'search', '--json', '공개'); const sc = wd(root, 'scope'); const va = wd(root, 'validate')
    const at = wd(root, 'attest', 'failed', '2', 'x', 't001')
    check(s.rc === 2 && /verify\.ledger\.file/.test(s.out) && !/"facts"/.test(s.out) && sc.rc === 2 && /SCHEMA-UNREADABLE/.test(va.out) && va.rc === 1 && at.rc === 2 && readFileSync(outF, 'utf8') === ledgerRow('t001', dg, 'failed') && readFileSync(lf, 'utf8') === ledgerRow('t001', dg), `verify.ledger.file '${v}' is refused by every consumer before any opening — neither the outside file nor the default ledger is read or written`, [s.out, sc.out, va.out.slice(0, 400), at.out])
  }
  writeFileSync(schemaF, schema0.replace(/^intake\.ledger\.file: .*$/m, `intake.ledger.file: ../../${outName}`))
  const ce = wd(root, 'census'); const ik = wd(root, 'intake', '--no-source', 'm001', '판정'); const va2 = wd(root, 'validate')
  check(ce.rc === 2 && /intake\.ledger\.file/.test(ce.out) && ik.rc === 2 && /SCHEMA-UNREADABLE/.test(va2.out) && readFileSync(outF, 'utf8') === ledgerRow('t001', dg, 'failed'), 'intake.ledger.file outside materials/ is refused by census, intake and validate', [ce.out, ik.out])
  writeFileSync(schemaF, schema0)
  writeFileSync(lf, LEDGER_HEADER + ledgerRow('t001', dg))
  check(search(root, '공개').facts[0]?.verification?.state === 'verified', 'the shipped single-name ledger still reads', '')
  // a moved folder (relative) and an absolute folder keep working — the fact's evidence still resolves
  const cfg = join(root, '.weavedoc', 'config.yaml'); const cfg0 = readFileSync(cfg, 'utf8')
  const moved = join(dirname(root), `${basename(root)}-mats`); track(moved)
  cpSync(join(root, 'materials'), moved, { recursive: true })
  writeFileSync(cfg, cfg0.replace('  materials: materials', `  materials: ../${basename(moved)}`))
  const rm = search(root, '공개')
  check(rm.ok && rm.facts.some(f => f.id === 't001' && f.axes.S === 'ok'), 'a materials folder moved beside the mine (paths.materials: ../x) still grounds the fact', rm)
  writeFileSync(cfg, cfg0.replace('  materials: materials', `  materials: ${moved}`))
  check(search(root, '공개').facts.some(f => f.id === 't001' && f.axes.S === 'ok'), 'an absolute paths.materials (native spelling) still grounds it', moved)
  writeFileSync(cfg, cfg0)
}

// platform group — what a separator is, measured on this OS.
{
  groups++
  const secret = 'SECRETOUTSIDE 원천 밖 문장'
  if (!WIN) {
    // Linux/macOS: a literal backslash is a character. The defect: `x\..\..\..\O\m009` (an empty FILE,
    // with materials/x/ beside it) was rewritten by fwd into x/../../../O/m009 and read outside.
    const root = makeMine({ m001: { body: '# 공개\n\n공개 문장이다.\n' } }, { t001: { claim: '공개 문장이다', source: 'm001', quote: '공개 문장이다.' } })
    const tmp = dirname(root); const O = `o-${basename(root)}`; track(join(tmp, O))
    mkdirSync(join(tmp, O, 'm009'), { recursive: true }); writeFileSync(join(tmp, O, 'm009', 'converted.md'), material('m009', `# 밖\n\n${secret}.\n`))
    mkdirSync(join(tmp, O, 'd1'), { recursive: true })
    const oplan = '---\ndoc_id: d1\ndoc_type: report\ntone: 보고\nstatus: planned\ncited_truths: []\n---\n'
    const orev = `---\nstatus: clean\n---\n\n# Fidelity violations\n\n${secret} review\n`
    writeFileSync(join(tmp, O, 'd1', 'plan.md'), oplan); writeFileSync(join(tmp, O, 'd1', 'review.md'), orev)
    writeFileSync(join(tmp, O, 'led.tsv'), 't001\t-\tfailed\t1\tx\t2026-11-09\n')
    mkdirSync(join(root, 'materials', 'x')); writeFileSync(join(root, 'materials', `x\\..\\..\\..\\${O}\\m009`), '')
    mkdirSync(join(root, 'documents', 'x')); writeFileSync(join(root, 'documents', `x\\..\\..\\..\\${O}\\d1`), '')
    const s = wd(root, 'search', '--sources', '--json', 'SECRETOUTSIDE')
    pcheck(!s.out.includes('원천 밖 문장') && JSON.parse(s.stdout).hits.length === 0, 'the audit source search does not read a converted.md outside the mine through a backslash name', s.out.slice(0, 600))
    const { openMine, materialIds, docIds } = await lib(root, 'mine.mjs')
    const m = openMine(join(root, '.weavedoc', 'bin'), root)
    pcheck(!materialIds(m).some(n => n.includes('\\')) && !docIds(m).some(n => n.includes('\\')), 'materialIds and docIds take one-component names only', [materialIds(m), docIds(m)])
    const v = wd(root, 'validate')
    pcheck(/ENTRY-NAME/.test(v.out) && (v.out.match(/ENTRY-NAME/g) ?? []).length === 2 && !v.out.includes('원천 밖 문장'), 'validate names both excluded entries and reads neither target', v.out)
    const pr = wd(root, 'propagate')
    pcheck(pr.rc === 0 && readFileSync(join(tmp, O, 'd1', 'plan.md'), 'utf8') === oplan && readFileSync(join(tmp, O, 'd1', 'review.md'), 'utf8') === orev, 'propagate does not mark a plan.md outside the mine', pr.out)
    const schemaF = join(root, '.weavedoc', 'schema'); const schema0 = readFileSync(schemaF, 'utf8')
    writeFileSync(schemaF, schema0.replace(/^verify\.ledger\.file: .*$/m, `verify.ledger.file: ..\\..\\${O}\\led.tsv`))
    const sl = wd(root, 'search', '--json', '공개')
    pcheck(sl.rc === 2 && !/failed/.test(sl.out), 'a backslash ledger name is refused, never read as ../../O/led.tsv', sl.out)
    writeFileSync(schemaF, schema0)
    // the write guard: a SIBLING named `<root>\x` is outside the root, not `<root>/x`
    const { requireInsideRoot } = await lib(root, 'write.mjs')
    const sib = `${root}\\x`; mkdirSync(sib); track(sib)
    const said = []
    pcheck(requireInsideRoot(root, sib, 't', l => said.push(l)) === false && /outside the project root/.test(said.join(' ')), 'requireInsideRoot does not fold a sibling `<root>\\x` into the root', said)
    // a root whose own name holds a literal backslash is used as it is. Node will not load an ES module
    // from a path holding a backslash, so the runtime copied in there cannot start; the outer mine's
    // runtime is pointed at it instead — given, and found by the walk.
    const bs = join(mkdtempSync(join(tmpdir(), 'wd-i12b-')), 'mine\\one'); track(dirname(bs))
    wd0.bin = root
    makeMine({ m001: { body: '# 공개\n\n백슬래시 루트 문장이다.\n' } }, {}, { at: bs })
    wd0.cwd = tmpdir()
    const ap = wd(root, '--root', bs, 'truth', 'apply', tmpFile(root, 'bs.json', JSON.stringify({ key: 'user:t001:create', reason: '시험', ops: [{ op: 'put', truth: 't001', expect: 'absent', card: { claim: '백슬래시 루트 문장이다', tags: ['시험'] }, evidence: [{ role: 'primary', material: 'm001', location: '§', quote: '백슬래시 루트 문장이다.' }] }] })))
    const r = wd(root, '--root', bs, 'search', '--json', '백슬래시')
    const viaCwd = (() => { wd0.cwd = join(bs, 'materials'); return wd(root, 'search', '--json', '백슬래시') })()
    wd0.cwd = null; wd0.bin = null
    pcheck(ap.rc === 0 && r.rc === 0 && JSON.parse(r.stdout).facts.length === 1 && viaCwd.rc === 0 && JSON.parse(viaCwd.stdout).facts.length === 1, 'a POSIX root holding a literal backslash works given (--root) and found (walk up)', [ap.out, r.out.slice(0, 300), viaCwd.out.slice(0, 300)])
    console.log(`platform=posix cases=${plat}`)
  } else {
    // Windows: both separators are separators; a backslash-spelled root and drive paths work.
    const root = makeMine({ m001: { body: '# 공개\n\n윈도 경로 문장이다.\n' } }, { t001: { claim: '윈도 경로 문장이다', source: 'm001', quote: '윈도 경로 문장이다.' } })
    wd0.cwd = tmpdir()
    const r = wd(root, '--root', root.replace(/\//g, '\\'), 'search', '--json', '윈도')
    const r2 = wd(root, '--root', root.replace(/\\/g, '/'), 'search', '--json', '윈도')
    wd0.cwd = null
    pcheck(r.rc === 0 && JSON.parse(r.stdout).facts.length === 1 && r2.rc === 0 && JSON.parse(r2.stdout).facts.length === 1, 'a root given with backslashes or slashes is the same mine', [r.out.slice(0, 300), r2.out.slice(0, 300)])
    const { fwd, join: wjoin } = await lib(root, 'mine.mjs')
    pcheck(fwd('C:\\a\\b') === 'C:/a/b' && wjoin('C:\\a', 'b\\c') === 'C:/a/b/c', 'fwd/join turn Windows separators into one spelling', '')
    const cfg = join(root, '.weavedoc', 'config.yaml'); const cfg0 = readFileSync(cfg, 'utf8')
    const moved = `${root}-wm`; track(moved); cpSync(join(root, 'materials'), moved, { recursive: true })
    writeFileSync(cfg, cfg0.replace('  materials: materials', `  materials: ${moved.replace(/\//g, '\\')}`))
    pcheck(search(root, '윈도').facts.some(f => f.axes.S === 'ok'), 'a drive-letter paths.materials with backslashes still grounds the fact', moved)
    writeFileSync(cfg, cfg0)
    const { readdirSync } = await import('node:fs')
    pcheck(readdirSync(join(root, 'materials')).every(n => !n.includes('\\')), 'a Windows entry name never holds a backslash (the POSIX defect cannot be planted here)', '')
    console.log(`platform=win32 cases=${plat}`)
  }
}

if (failed.length) { for (const f of failed) console.log(`FAIL ${f}`); process.exitCode = 1 }
console.log(`rag-integrity-properties: groups=${groups} cases=${cases}`)
