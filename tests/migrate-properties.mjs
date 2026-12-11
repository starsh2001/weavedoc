// Schema 4, P2 — `weavedoc migrate v4` (current-truth plan §6, §9.1–9.4) on a throwaway schema-3
// mine built to hold every state the move must keep apart:
//   cards  t001 verified on these bytes (+ a corroborated_by id) · t002 failed on these bytes ·
//          t003 verified on OTHER bytes (v3 stale) · t004 failed on OTHER bytes · t005 legacy-unbound ·
//          t006 no row, a re-wrapped quote (an open conflict targets it) · t007 a quote ALREADY broken in v3
//   rulings [scoped] t001↔t003 with the user's words · [record] t002↔ a material line · [bind] (not
//          re-judged) · a [scoped] line naming a card that no longer exists
//   materials a correction aimed at m001's 납기 section · an uncarded fragments-basis material
//   1 --check writes nothing and counts exactly
//   2 --apply: the structure moves, nothing is judged — the four axes after the move, the carry (verified
//     as carried, failed as failed, other bytes NOT carried), the currency ledger with the user's words,
//     the open conflict kept, the same problem set validate named before, the worklist
//   3 --rollback restores the exact schema-3 bytes — and refuses once anything changed after
//   4 fault injection at every step of --apply and of --rollback: other commands refuse while the journal
//     exists, --apply resumes to the uninterrupted result, --rollback returns the original
//   5 a damaged journal, a partial backup, blockers
//   6 resume checks every managed file — done phases, phases to come, index/tree — before any write;
//     one third state and nothing is written (P2 review R7); an unreadable journal is not absent (R11)
//   7 a stop between ANY two writes (a hook after each) resumes to the uninterrupted result and rolls
//     back to the original: manifest generations, never a rewritten manifest (R8)
//   8 --backup-to inside the mine (but the dedicated folder), the mine itself or its parent is refused
//     before any write (R9)
//   9 Codex re-review: a done phase whose file is back at its before is replayed, never skipped, and
//     nothing is done until every file is at its after (F3); the default backup folder is held to the
//     same real-path boundary (F4)
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { appendFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..')
let cases = 0; let groups = 0
const failed = []
const check = (cond, msg, input = '') => {
  cases++
  if (process.env.WD_PROP_COLLECT && !cond) { failed.push(`${msg}\n  INPUT=${JSON.stringify(input).slice(0, 800)}`); return }
  assert.ok(cond, `${msg}\nINPUT=${typeof input === 'string' ? input : JSON.stringify(input).slice(0, 2000)}`)
}
const sha = b => createHash('sha256').update(b).digest('hex')
const today = (() => { const d = new Date(); const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}` })()
const temps = []
process.on('exit', () => { for (const t of temps) { try { rmSync(t, { recursive: true, force: true }) } catch {} } })

const L7 = '배송은 영업일 기준 7일 이내다.'; const L10 = '배송은 영업일 기준 10일 이내다.'; const LPAY = '대금은 계약 후 30일 안에 지급한다.'; const L14 = '배송은 영업일 기준 14일 이내다.'
const BODY1 = `# 계약\n\n## 납기\n\n${L7}\n\n${L10}\n\n배송은 영업일 기준\n3일 안에 출고한다.\n\n## 대금\n\n${LPAY}\n`
const BODY2 = `# 회의\n\n## 결정\n\n${L14}\n`
const material = (id, body, extra = {}) => '---\n' + Object.entries({ id, title: `자료 ${id}`, origin: 'file', role: '회의록', topics: '[시험]', format: 'md', source_path: `inbox/${id}.md`, added: '2026-11-16', status: 'converted', summary: '시험 자료', ...extra }).map(([k, v]) => `${k}: ${v}`).join('\n') + '\n---\n' + body
const card3 = (id, claim, src, body, extra = []) => `---\nid: ${id}\nclaim: "${claim}"\nsource: ${src}\nlocation: "§납기"\ntags: [일정]\n${extra.join('\n')}${extra.length ? '\n' : ''}---\n\n${body}\n`
function wd (root, ...args) {
  const r = spawnSync('node', [join(root, '.weavedoc', 'bin', 'weavedoc.mjs'), ...args], { cwd: root, encoding: 'utf8' })
  return { rc: r.status, out: (r.stdout ?? '') + (r.stderr ?? ''), stdout: r.stdout ?? '' }
}
const lib = async (root, mod) => import(pathToFileURL(join(root, '.weavedoc', 'bin', 'lib', mod)).href)
const LEDGER_HEADER = '# machine-owned verification ledger — append-only; LAST row per id wins. Written by `weavedoc attest`.\n# id\tsha256\tverdict\tround\tstandard\tdate\n'

async function makeV3 () {
  const root = mkdtempSync(join(tmpdir(), 'wd-mg-'))
  temps.push(root)
  cpSync(join(REPO, '.weavedoc'), join(root, '.weavedoc'), { recursive: true, filter: s => !s.endsWith('mine.lock') })
  // the 0.11 shape: config and project.md both say 3 (the templates say 4 since the 0.12.0 gate)
  writeFileSync(join(root, '.weavedoc', 'config.yaml'), readFileSync(join(REPO, '.weavedoc', 'templates', 'config.yaml'), 'utf8').replace(/^version: 4$/m, 'version: 3'))
  mkdirSync(join(root, '.weavedoc-state'))
  writeFileSync(join(root, '.weavedoc-state', 'conflicts.json'), JSON.stringify({ version: 1, open: [{ id: 'c001', targets: ['t006'], candidates: [{ claim: '출고는 5일 안', source: 'm002' }], created: '2026-11-16' }] }, null, 2) + '\n')
  writeFileSync(join(root, '.weavedoc-state', 'id-sequences.json'), JSON.stringify({ version: 1, next: { conflict: 2, material: 10, truth: 10 } }, null, 2) + '\n')
  for (const d of ['inbox', 'materials', 'truths', 'documents']) mkdirSync(join(root, d))
  writeFileSync(join(root, 'project.md'), '---\nversion: 3\nlanguage: ko\nroles: [회의록]\n---\n시험 원천.\n')
  const mats = { m001: [BODY1], m002: [BODY2], m003: ['# 새 자료\n\n카드가 아직 없는 사실이다.\n', { answer_basis: 'fragments' }], m004: ['# 정정\n\n납기 절을 정정한다.\n', { corrects: '[m001 §납기]' }] }
  const rows = ['| id | title | role | origin | status |', '|---|---|---|---|---|']
  for (const [id, [body, extra]] of Object.entries(mats)) { mkdirSync(join(root, 'materials', id)); writeFileSync(join(root, 'materials', id, 'converted.md'), material(id, body, extra)); rows.push(`| ${id} | 자료 ${id} | 회의록 | file | converted |`) }
  writeFileSync(join(root, 'catalog.md'), rows.join('\n') + '\n')
  const cards = {
    t001: card3('t001', '배송은 영업일 기준 7일 이내다', 'm001', L7, ['corroborated_by: [m002]']),
    t002: card3('t002', '대금은 계약 후 30일 안에 지급한다', 'm001', LPAY),
    t003: card3('t003', '배송은 영업일 기준 14일 이내다', 'm002', L14),
    t004: card3('t004', '배송은 영업일 기준 10일 이내다', 'm001', L10),
    t005: card3('t005', '배송은 영업일 기준 10일 이내다(옛 기록)', 'm001', L10),
    t006: card3('t006', '출고는 3일 안이다', 'm001', '배송은 영업일 기준\n3일 안에 출고한다.'),
    t007: card3('t007', '출고 기한은 3일이다', 'm001', '배송은 영업일 기준 3일 안에 출고한다.')
  }
  for (const [id, t] of Object.entries(cards)) writeFileSync(join(root, 'truths', `${id}.md`), t)
  const d = id => sha(readFileSync(join(root, 'truths', `${id}.md`)))
  writeFileSync(join(root, 'truths', 'verify-ledger.tsv'), LEDGER_HEADER +
    `t001\t${d('t001')}\tverified\t1\tone-pass\t${today}\n` +
    `t002\t${d('t002')}\tfailed\t1\tone-pass\t${today}\n` +
    `t003\t${'a'.repeat(64)}\tverified\t1\tone-pass\t${today}\n` +
    `t004\t${'b'.repeat(64)}\tfailed\t1\tone-pass\t${today}\n` +
    `t005\t-\tlegacy-unbound\t-\tv1-truths-ledger\t${today}\n`)
  writeFileSync(join(root, 'truths', 'verify.md'), `---\nstatus: passed\nround: 1\nverified_at: ${today}\n---\n\n## Verified units\n\n## Human queue\n- (없음)\n\n## Adjudications\n` +
    `- [scoped] t001 ↔ t003 — 시기별로 다른 배송 기한 (${today}, run 1) (사용자: "둘 다 맞아, 시기가 달라")\n` +
    `- [record] t002 ↔ m002 §결정 — 대금 조건과 회의 결정의 긴장 (${today}, run 1)\n` +
    `- [bind] t001 ↔ t004 — 두 기한 중 엄격한 쪽 (tighter: t001) (${today}, run 1)\n` +
    `- [scoped] t001 ↔ t009 — 이미 지워진 카드와의 판정 (${today}, run 1)\n`)
  writeFileSync(join(root, 'truths', 'coverage.md'), '## m001\n- 본문 → t001, t002, t004, t005, t006, t007\n\n## m002\n- 본문 → t003\n\n## m004\n- skipped: 본문 — 정정 문구뿐\n')
  mkdirSync(join(root, 'documents', 'd1'))
  writeFileSync(join(root, 'documents', 'd1', 'plan.md'), '---\ndoc_id: d1\ndoc_type: report\ntone: 담백하게\nstatus: planned\ncited_truths: [t001]\n---\n\n# 개요\n')
  // no reindex: this runtime refuses a v3 mine (0.12.0 gate); migrate v4 --apply rebuilds the derived views
  return root
}
const treeShas = root => {
  const out = {}
  const walk = d => { for (const n of readdirSync(join(root, d), { withFileTypes: true })) { const p = d ? `${d}/${n.name}` : n.name; if (p === '.weavedoc' || p === '.weavedoc-migration-backup' || n.name.endsWith('.lock')) continue; if (n.isDirectory()) walk(p); else out[p] = sha(readFileSync(join(root, p))) } }
  walk('')
  return out
}
const same = (a, b) => { const ks = new Set([...Object.keys(a), ...Object.keys(b)]); return [...ks].filter(k => a[k] !== b[k]) }
const vjson = root => { const r = wd(root, 'validate', '--json'); return { rc: r.rc, ...JSON.parse(r.stdout) } }
const codes = v => [...new Set(v.diagnostics.map(d => d.code))].sort()
const model = async root => (await lib(root, 'truth-model.mjs')).openModel((await lib(root, 'mine.mjs')).openMine(join(root, '.weavedoc', 'bin'), root))

// ---- 1. --check ---------------------------------------------------------------------------------
let REF = null
{
  groups++
  const root = await makeV3()
  const v3 = vjson(root)
  // 0.12.0: no rule of this runtime judges a v3 mine — validate names the move and nothing else; the v3
  // problems the fixture carries (the open conflict, t007's broken seal) are migrate --check's to report
  check(v3.rc === 1 && codes(v3).join(',') === 'VER-V3-MIGRATE' && v3.examined === null, 'the schema-3 fixture: validate refuses it toward migrate v4, judging nothing', v3.diagnostics)
  const before = treeShas(root)
  const r = wd(root, 'migrate', 'v4', '--check', '--json')
  const j = JSON.parse(r.stdout)
  check(r.rc === 0 && j.ok && same(before, treeShas(root)).length === 0 && !existsSync(join(root, '.weavedoc-migration-backup')), '--check writes nothing', r.out)
  const c = j.counts
  check(c.cards === 7 && c.evidence === 7 && c.no_evidence === 0 && c.legacy_unquoted === 1 && c.seal_broken === 1 && j.items.seal_broken.includes('t007'), 'every card gets its evidence; one legacy corroboration; the seal already broken is named', c)
  check(c.carried_verified === 1 && c.carried_failed === 1 && c.verified_other_bytes === 1 && c.failed_other_bytes === 1 && c.legacy_unbound === 1 && c.unverified === 2 && c.verify_unknown === 0, 'the carry is counted per v3 state: only rows binding these bytes move', c)
  check(c.currency_pending === 2 && c.currency_skipped === 1, 'two pre-v4 scoped/record pairs listed; the line naming a gone card is not', c)
  check(c.fragments_uncarded === 1 && j.items.fragments_uncarded.includes('m003'), 'the uncarded fragments material is named as debt')
  check(j.items.verify_failed_other_bytes.includes('t004') && j.items.corrections_to_review.includes('t001'), 'the state changes and the corrections to review are named')
  check(wd(root, 'migrate', 'v4', '--check').rc === 0, 'the human --check runs too')
  REF = root
}

// ---- 2. --apply ---------------------------------------------------------------------------------
let MIGRATED = null; let ORIGINAL = null
{
  groups++
  const root = await makeV3()
  ORIGINAL = treeShas(root)
  const before = Object.fromEntries(['t001', 't002', 't006', 't007'].map(id => [id, readFileSync(join(root, 'truths', `${id}.md`), 'utf8')]))
  const r = wd(root, 'migrate', 'v4', '--apply')
  check(r.rc === 0 && /schema 4/.test(r.out), '--apply moves the mine', r.out)
  check(/version: 4/.test(readFileSync(join(root, 'project.md'), 'utf8')) && /^version: 4/m.test(readFileSync(join(root, '.weavedoc', 'config.yaml'), 'utf8')), 'both version records say 4')
  check(!existsSync(join(root, '.weavedoc-state', 'migration-v4.json')), 'the journal is gone once done')
  const c1 = readFileSync(join(root, 'truths', 't001.md'), 'utf8')
  check(!/location:|corroborated_by:/.test(c1) && c1.endsWith('---\n') && c1.includes('claim: "배송은 영업일 기준 7일 이내다"'), 'the card keeps its frontmatter, loses location / corroborated_by and its body', c1)
  const e1 = JSON.parse(readFileSync(join(root, 'truths', 'evidence', 't001.json'), 'utf8'))
  check(e1.evidence[0].quote === L7 && e1.evidence[0].location === '§납기' && e1.evidence[0].rev_basis === 'migration' && e1.evidence[1].legacy === 'unquoted' && e1.evidence[1].material === 'm002', 'the body is the primary quote (rev_basis migration), the corroboration a legacy entry', e1)
  const e6 = JSON.parse(readFileSync(join(root, 'truths', 'evidence', 't006.json'), 'utf8'))
  check(e6.evidence[0].quote === '배송은 영업일 기준\n3일 안에 출고한다.', 'a multi-line quote moves byte for byte')
  // nothing lost: the old card is reconstructible from the new card + evidence
  check(before.t007.includes(JSON.parse(readFileSync(join(root, 'truths', 'evidence', 't007.json'), 'utf8')).evidence[0].quote), 'the quote is the old body')
  const v4 = vjson(root)
  check(codes(v4).join(',') === 'CONFLICT-OPEN,EVIDENCE-QUOTE-MISSING' && v4.diagnostics.find(d => d.code === 'EVIDENCE-QUOTE-MISSING').message.includes('t007'), 'validate names the same problems after the move as before — the broken seal moves with its quote (no problem hidden, none invented)', v4.diagnostics)
  check(v4.examined.sealed === 6 && v4.examined.seal_failed === 1 && v4.schema_version === 4, 'six quotes still seal, the one broken before is still broken', v4.examined)
  const w = v4.warnings.map(x => x.code)
  check(w.includes('EVIDENCE-LEGACY-UNQUOTED') && w.includes('EVIDENCE-CORRECTION-UNREVIEWED'), 'the new criterion\'s debt is shown as warnings (legacy corroboration, an unreviewed correction)', w)
  const mo = await model(root)
  const V = id => mo.assess(id).V
  check(V('t001').state === 'carried' && V('t002').state === 'failed', 'carried verified reads carried; carried failed stays failed (never promoted)', [V('t001'), V('t002')])
  check(V('t003').state === 'unverified' && V('t003').prior_verdict === 'verified' && V('t004').state === 'unverified' && V('t004').prior_verdict === 'failed', 'rows on other bytes are not carried: unverified with the prior verdict kept', [V('t003'), V('t004')])
  check(V('t005').reason === 'legacy' && V('t006').reason === 'none', 'legacy and none stay what they were')
  check(mo.assess('t001').S.state === 'check' && mo.assess('t003').S.state === 'ok', 'the correction aimed at 납기 makes t001 check; a fact outside it is ok')
  check(mo.assess('t006').C.state === 'contested' && mo.assess('t003').C.state === 'review' && mo.assess('t002').C.state === 'review' && mo.assess('t004').C.state === 'settled', 'the open conflict is kept; the scoped/record pairs are under review; the bind pair is not', ['t006', 't003', 't002', 't004'].map(i => mo.assess(i).C))
  const cr = JSON.parse(readFileSync(join(root, '.weavedoc-state', 'currency-review.json'), 'utf8')).pending
  check(cr.length === 2 && cr.find(e => e.verdict === 'scoped').said === '둘 다 맞아, 시기가 달라' && cr.find(e => e.verdict === 'record').sides[0].material === 'm002', 'the currency ledger keeps the user\'s words and the material side', cr)
  const sc = JSON.parse(wd(root, 'scope', '--json').stdout)
  check(sc.truths.carried === 1 && sc.truths.failed === 1, 'scope counts the carry', sc.truths)
  const wl = JSON.parse(readFileSync(join(root, '.weavedoc-state', 'migration-v4-worklist.json'), 'utf8'))
  check(wl.counts.currency_pending === 2 && wl.items.fragments_uncarded.includes('m003'), 'the worklist is written')
  const bdir = join(root, '.weavedoc-migration-backup')
  check(readFileSync(join(bdir, '.gitignore'), 'utf8') === '*\n', 'the in-mine backup ignores itself in git')
  const bk = readdirSync(bdir).filter(n => n.startsWith('v4-'))
  // generations: manifest.json is the first, never rewritten; the newest records completion
  const gens = readdirSync(join(bdir, bk[0])).filter(n => /^manifest(\.[0-9]+)?\.json$/.test(n)).sort((a, b) => (Number(a.split('.')[1]) || 1) - (Number(b.split('.')[1]) || 1))
  const man = JSON.parse(readFileSync(join(bdir, bk[0], gens[gens.length - 1]), 'utf8'))
  const man1 = JSON.parse(readFileSync(join(bdir, bk[0], 'manifest.json'), 'utf8'))
  check(bk.length === 1 && gens.length === 3 && man1.completed === false && man1.files.some(f => f.pending) && man.completed === true && !man.files.some(f => f.pending) && man.files.every(f => f.after_sha === null || existsSync(join(bdir, bk[0], 'after', f.path))), 'the manifest generations are kept with the backup: the first untouched, the reindex bytes in the second, the newest completed, every after copy present', gens)
  check(wd(root, 'migrate', 'v4', '--apply').rc === 2, 'applying again is refused (the mine is no longer schema 3); nothing changes')
  MIGRATED = treeShas(root)
  // ---- 3. rollback
  const rb = wd(root, 'migrate', 'v4', '--rollback')
  check(rb.rc === 0, '--rollback', rb.out)
  check(same(ORIGINAL, treeShas(root)).length === 0, '--rollback restores the exact schema-3 bytes (every file, the created ones removed)', same(ORIGINAL, treeShas(root)))
  check(wd(root, 'migrate', 'v4', '--rollback').rc === 0, 'a second rollback of the same backup is a no-op')
}
{
  // rollback refused once anything changed after
  const root = await makeV3()
  wd(root, 'migrate', 'v4', '--apply')
  const t = /t[0-9]{3,}/.exec(wd(root, 'alloc', 'truth').out)[0]
  const cf = join(root, '..', `mgchg-${process.pid}.json`); temps.push(cf)
  writeFileSync(cf, JSON.stringify({ key: 'user:new', reason: '새 사실', ops: [{ op: 'put', truth: t, expect: 'absent', card: { claim: '대금은 30일 안', tags: ['대금'] }, evidence: [{ role: 'primary', material: 'm001', location: '§대금', quote: LPAY }] }] }))
  check(wd(root, 'truth', 'apply', cf).rc === 0, 'a change after the migration')
  const before = treeShas(root)
  const rb = wd(root, 'migrate', 'v4', '--rollback')
  check(rb.rc === 2 && /changed since the migration|was not there before|history/.test(rb.out) && same(before, treeShas(root)).length === 0, 'rollback refuses and touches nothing once the mine changed after', rb.out)
  const root2 = await makeV3()
  wd(root2, 'migrate', 'v4', '--apply')
  writeFileSync(join(root2, 'truths', 't002.md'), readFileSync(join(root2, 'truths', 't002.md'), 'utf8').replace('30일', '31일'))
  const before2 = treeShas(root2)
  check(wd(root2, 'migrate', 'v4', '--rollback').rc === 2 && same(before2, treeShas(root2)).length === 0, 'a hand edit after the migration also blocks the rollback')
}

// ---- 4. fault injection --------------------------------------------------------------------------
{
  groups++
  const DRIVER = join(REPO, 'tests', 'migrate-faultinject.mjs')
  const STEPS = ['backup', 'backed-up', 'evidence:file', 'evidence', 'cards:file', 'cards', 'ledger', 'state', 'reindex', 'version', 'done']
  for (const step of STEPS) {
    const root = await makeV3()
    const k = spawnSync('node', [DRIVER, root, 'apply', step], { encoding: 'utf8' })
    check(k.status === 9, `--apply dies at ${step}`, k.stdout + k.stderr)
    const journal = existsSync(join(root, '.weavedoc-state', 'migration-v4.json'))
    if (step === 'backup') {
      check(!journal && same(ORIGINAL, treeShas(root)).length === 0, 'a stop while backing up leaves the mine untouched and no journal')
    } else {
      check(journal, `a stop at ${step} leaves the journal`)
      const sc = wd(root, 'scope')
      check(sc.rc === 2 && /migration is unfinished/.test(sc.out), `while the journal exists (${step}) an ordinary command refuses`, sc.out)
      check(vjson(root).diagnostics.some(d => d.code === 'MIGRATION-INFLIGHT'), `validate names the unfinished migration at ${step}`)
    }
    if (step !== 'backup' && ['evidence', 'cards:file', 'state', 'version'].includes(step)) {
      // the other way out: roll it back from the middle
      const rb = wd(root, 'migrate', 'v4', '--rollback')
      check(rb.rc === 0 && same(ORIGINAL, treeShas(root)).length === 0, `--rollback from a stop at ${step} returns the exact original`, rb.out + JSON.stringify(same(ORIGINAL, treeShas(root))))
      continue
    }
    const re = wd(root, 'migrate', 'v4', '--apply')
    check(re.rc === 0, `--apply resumes after a stop at ${step}`, re.out)
    const d = same(MIGRATED, treeShas(root))
    check(d.length === 0, `the resumed migration (${step}) ends byte-identical to the uninterrupted one`, d)
  }
  for (const step of ['rolling-back', 'restore:project.md', 'restore:truths/t003.md']) {
    const root = await makeV3()
    wd(root, 'migrate', 'v4', '--apply')
    const k = spawnSync('node', [DRIVER, root, 'rollback', step], { encoding: 'utf8' })
    check(k.status === 9, `--rollback dies at ${step}`, k.stdout + k.stderr)
    check(wd(root, 'scope').rc === 2, `an unfinished rollback (${step}) holds the mine too`)
    check(wd(root, 'migrate', 'v4', '--apply').rc !== 0, 'and --apply will not run over an unfinished rollback')
    const rb = wd(root, 'migrate', 'v4', '--rollback')
    check(rb.rc === 0 && same(ORIGINAL, treeShas(root)).length === 0, `--rollback finishes after a stop at ${step}`, rb.out)
  }
}

// ---- 5. damage and blockers -------------------------------------------------------------------------
{
  groups++
  const DRIVER = join(REPO, 'tests', 'migrate-faultinject.mjs')
  {
    const root = await makeV3()
    spawnSync('node', [DRIVER, root, 'apply', 'cards'], { encoding: 'utf8' })
    const jf = join(root, '.weavedoc-state', 'migration-v4.json')
    const jt = readFileSync(jf, 'utf8')
    writeFileSync(jf, jt.slice(0, 20))
    const snap = treeShas(root)
    check(wd(root, 'migrate', 'v4', '--apply').rc === 1 && wd(root, 'migrate', 'v4', '--rollback').rc === 1 && same(snap, treeShas(root)).length === 0, 'a damaged journal: neither resume nor rollback guesses; nothing moves')
    writeFileSync(jf, jt)
    const j = JSON.parse(jt)
    const man = JSON.parse(readFileSync(join(j.backup, 'manifest.json'), 'utf8'))
    const victim = man.files.find(f => f.before_sha !== null && f.path.endsWith('t002.md'))
    unlinkSync(join(j.backup, 'before', victim.path))
    const snap2 = treeShas(root)
    const ra = wd(root, 'migrate', 'v4', '--apply'); const rr = wd(root, 'migrate', 'v4', '--rollback')
    check(ra.rc === 1 && /partial backup/.test(ra.out) && rr.rc === 1 && same(snap2, treeShas(root)).length === 0, 'a partial backup is never used — resume and rollback both refuse', ra.out + rr.out)
  }
  const blocked = async (mut, re, msg) => { const root = await makeV3(); await mut(root); const before = treeShas(root); const r = wd(root, 'migrate', 'v4', '--apply'); check(r.rc === 2 && re.test(r.out) && same(before, treeShas(root)).length === 0, msg, r.out) }
  await blocked(r => writeFileSync(join(r, '.weavedoc-state', 'truth-apply.inflight.json'), '{}'), /truth apply/, 'an unfinished truth apply blocks the migration')
  await blocked(r => writeFileSync(join(r, 'truths', 'verify.md'), readFileSync(join(r, 'truths', 'verify.md'), 'utf8').replace('status: passed', 'status: in-progress')), /in-progress/, 'an open verify run blocks it')
  await blocked(r => writeFileSync(join(r, 'truths', 'verify-ledger.tsv'), readFileSync(join(r, 'truths', 'verify-ledger.tsv'), 'utf8') + '\tx\tverified\t1\ts\t2026-11-16\n'), /cannot be carried|headless/, 'a ledger that cannot be read whole blocks it')
  await blocked(r => writeFileSync(join(r, 'truths', 't008.md'), 'no frontmatter\n'), /cannot be moved without guessing/, 'a card that cannot be read blocks it')
  await blocked(r => mkdirSync(join(r, 'documents', 'd1', '.final.bak')), /consecration/, 'an interrupted consecration blocks it')
}

// ---- 6. resume checks EVERY managed file before it writes anything (P2 review R7) ---------------------
// A stopped migration is resumed only when every file it manages — the phases already done, the ones
// still to come, the derived index and tree — holds its before or its after bytes, and nothing new
// stands beside them. One third state and nothing is written. Runs in-process (a thrown hook is the
// stop) on copies of one schema-3 template.
const STOP = new Error('STOP')
const TEMPLATE = await makeV3()
const fresh = () => { const r = mkdtempSync(join(tmpdir(), 'wd-mgx-')); temps.push(r); cpSync(TEMPLATE, r, { recursive: true }); return r }
const mineAt = async root => (await lib(root, 'mine.mjs')).openMine(join(root, '.weavedoc', 'bin'), root)
const fullTree = root => {
  const out = []
  const walk = d => { for (const n of readdirSync(join(root, d), { withFileTypes: true })) { const p = d ? `${d}/${n.name}` : n.name; if (p === '.weavedoc' || n.name.endsWith('.lock')) continue; if (n.isSymbolicLink()) out.push(`${p} @link`); else if (n.isDirectory()) { out.push(`${p}/`); walk(p) } else out.push(`${p} ${sha(readFileSync(join(root, p)))}`) } }
  walk('')
  return out.sort().join('\n')
}
// stop the n-th time a hook fires (n from 0), or at the first hook named `step`
async function stopAt (root, mode, stop) {
  const mod = await lib(root, 'cmd-migrate.mjs')
  let k = 0
  const at = s => { if (typeof stop === 'number' ? k++ === stop : s === stop) throw STOP }
  try { const r = mode === 'rollback' ? mod.rollbackMigration(await mineAt(root), {}, { at }) : mod.applyMigration(await mineAt(root), {}, { at }); return { stopped: false, r } } catch (e) { if (e !== STOP) throw e; return { stopped: true } }
}
const resume = async root => (await lib(root, 'cmd-migrate.mjs')).applyMigration(await mineAt(root))
const rollback = async root => (await lib(root, 'cmd-migrate.mjs')).rollbackMigration(await mineAt(root))
const JOURNAL = '.weavedoc-state/migration-v4.json'
{
  groups++
  const edit = (p, f) => writeFileSync(p, f(readFileSync(p, 'utf8')))
  const cases7 = [
    ['evidence', r => edit(join(r, 'truths', 'evidence', 't001.json'), s => s.replace(L7, L14)), 'an evidence file the finished evidence phase wrote, edited by hand', 'truths/evidence/t001.json'],
    ['state', r => appendFileSync(join(r, 'truths', 'index.md'), '\n사용자가 적은 메모\n'), 'the index, edited by hand while the migration paused', 'truths/index.md'],
    ['cards:file', r => edit(join(r, 'truths', 't007.md'), s => s.replace('3일 안에', '4일 안에')), 'a card the cards phase has not reached yet, edited', 'truths/t007.md'],
    ['evidence', r => appendFileSync(join(r, 'project.md'), '메모\n'), 'the version file the LAST phase rewrites, edited', 'project.md'],
    ['ledger', r => edit(join(r, 'truths', 'verify-ledger.tsv'), s => s + `t002\t${'c'.repeat(64)}\tverified\t2\tone-pass\t${today}\n`), 'the ledger the finished ledger phase rewrote, appended to', 'truths/verify-ledger.tsv'],
    ['state', r => writeFileSync(join(r, 'truths', 't020.md'), card3('t020', '새 카드', 'm001', L10)), 'a new card written beside the paused migration', 'truths/t020.md'],
    ['cards', r => writeFileSync(join(r, 'truths', 'evidence', 't099.json'), '{}\n'), 'an evidence file the migration never wrote', 'truths/evidence/t099.json']
  ]
  for (const [step, mutate, what, path] of cases7) {
    const r = fresh()
    check((await stopAt(r, 'apply', step)).stopped, `the run stops at ${step}`)
    mutate(r)
    const before = fullTree(r)
    const res = await resume(r)
    check(!res.ok && res.error.includes(path), `resume refuses: ${what}`, res)
    check(fullTree(r) === before, `and writes nothing — every file and the file set as they were (${what})`, res)
  }
  {
    // the CLI says the same, with the user's text kept
    const r = fresh()
    await stopAt(r, 'apply', 'state')
    appendFileSync(join(r, 'truths', 'index.md'), '\n사용자가 적은 메모\n')
    const before = fullTree(r)
    const c = wd(r, 'migrate', 'v4', '--apply')
    check(c.rc !== 0 && /truths\/index\.md/.test(c.out) && fullTree(r) === before && readFileSync(join(r, 'truths', 'index.md'), 'utf8').includes('사용자가 적은 메모'), 'the CLI resume refuses and the user\'s index text survives', c.out)
  }
  {
    // the same third state blocks the rollback too — it never overwrites a change
    const r = fresh()
    await stopAt(r, 'apply', 'evidence')
    edit(join(r, 'truths', 'evidence', 't001.json'), s => s.replace(L7, L14))
    const before = fullTree(r)
    const rb = await rollback(r)
    check(!rb.ok && fullTree(r) === before, 'rollback from the same state refuses untouched', rb)
  }
  {
    // a directory wearing the journal's name is not "no journal" (R11): neither --apply nor --rollback
    // plans or restores over it
    const r = fresh()
    mkdirSync(join(r, '.weavedoc-state', 'migration-v4.json'))
    const before = fullTree(r)
    const a = await resume(r); const b = await rollback(r)
    check(!a.ok && !b.ok && fullTree(r) === before, 'a journal that cannot be read stops both directions; nothing written', [a, b])
    const c = wd(r, 'migrate', 'v4', '--check')
    check(c.rc !== 0 && fullTree(r) === before, '--check names it too', c.out)
  }
}

// ---- 7. every write window is recoverable (P2 review R8) --------------------------------------------------
// The manifest is never rewritten: each change of what the migration knows (the reindex bytes,
// completion, the rollback) is a NEW generation, and the journal names the one in force by name and
// digest. A stop between ANY two writes — a hook fires after each — resumes to the uninterrupted
// result and rolls back to the exact original.
{
  groups++
  const names = []
  { const r = fresh(); (await lib(r, 'cmd-migrate.mjs')).applyMigration(await mineAt(r), {}, { at: s => names.push(s) }) }
  check(names.includes('reindex:manifest') && names.includes('done:manifest') && names.filter(s => s.startsWith('wrote:')).length >= 20, 'the run names a window after every write — the new manifest before the journal names it included', names)
  for (let i = 0; i < names.length; i++) {
    const r = fresh()
    const s = await stopAt(r, 'apply', i)
    check(s.stopped, `stopped at write window ${i} (${names[i]})`)
    const re = await resume(r)
    check(re.ok && !existsSync(join(r, JOURNAL)), `resume from window ${i} (${names[i]}) finishes`, re)
    const d = same(MIGRATED, treeShas(r))
    check(d.length === 0, `… byte-identical to the uninterrupted run (${names[i]})`, d)
    const r2 = fresh()
    await stopAt(r2, 'apply', i)
    const rb = await rollback(r2)
    check(rb.ok && same(ORIGINAL, treeShas(r2)).length === 0 && !existsSync(join(r2, JOURNAL)), `rollback from window ${i} (${names[i]}) returns the exact original`, rb)
  }
  // the rollback's own windows
  const rnames = []
  { const r = fresh(); await resume(r); (await lib(r, 'cmd-migrate.mjs')).rollbackMigration(await mineAt(r), {}, { at: s => rnames.push(s) }) }
  check(rnames.includes('rolled-back:manifest') && rnames.filter(s => s.startsWith('restore:')).length >= 10, 'the rollback names its windows too', rnames)
  for (let i = 0; i < rnames.length; i++) {
    const r = fresh()
    await resume(r)
    const s = await stopAt(r, 'rollback', i)
    check(s.stopped, `rollback stopped at window ${i} (${rnames[i]})`)
    const rb = await rollback(r)
    check(rb.ok && same(ORIGINAL, treeShas(r)).length === 0 && !existsSync(join(r, JOURNAL)), `rollback resumes from window ${i} (${rnames[i]}) to the exact original`, rb)
    // free again = the migration no longer holds it: back on v3, an ordinary command meets the v3 gate
    // (toward migrate v4), never the unfinished-migration hold, and migrate --check runs (0.12.0 gate)
    { const sc = wd(r, 'scope'); check(sc.rc === 2 && /schema v3/.test(sc.out) && !/migration is unfinished/.test(sc.out) && wd(r, 'migrate', 'v4', '--check').rc === 0, `and the mine is free again — v3, not held (${rnames[i]})`, sc.out) }
  }
  // The two windows the review measured, rebuilt by hand: a completion record written and the journal
  // still naming the one before; a rollback record written and the journal not yet removed.
  {
    const r = fresh()
    let saved = null
    try { (await lib(r, 'cmd-migrate.mjs')).applyMigration(await mineAt(r), {}, { at: s => { if (s === 'version') saved = readFileSync(join(r, JOURNAL)); if (s === 'done') throw STOP } }) } catch (e) { if (e !== STOP) throw e }
    writeFileSync(join(r, JOURNAL), saved)
    const re = await resume(r)
    check(re.ok && !existsSync(join(r, JOURNAL)) && same(MIGRATED, treeShas(r)).length === 0, 'completion written, journal one step behind: resume finishes', re)
    check(wd(r, 'scope').rc === 0, 'and the mine is not held by a stale journal')
  }
  {
    const r = fresh()
    await resume(r)
    let saved = null
    ;(await lib(r, 'cmd-migrate.mjs')).rollbackMigration(await mineAt(r), {}, { at: s => { if (s === 'rolling-back') saved = readFileSync(join(r, JOURNAL)) } })
    writeFileSync(join(r, JOURNAL), saved)
    const rb = await rollback(r)
    check(rb.ok && !existsSync(join(r, JOURNAL)) && same(ORIGINAL, treeShas(r)).length === 0, 'rollback recorded, journal not yet removed: rollback finishes', rb)
  }
  {
    // a generation that does not match the journal's digest is still refused — no checksum is ignored
    const r = fresh()
    await stopAt(r, 'apply', 'cards')
    const j = JSON.parse(readFileSync(join(r, JOURNAL), 'utf8'))
    const mp = join(j.backup, j.manifest ?? 'manifest.json')
    writeFileSync(mp, readFileSync(mp, 'utf8').replace('"completed": false', '"completed": false '))
    const before = fullTree(r)
    const a = await resume(r); const b = await rollback(r)
    check(!a.ok && !b.ok && fullTree(r) === before, 'a manifest the journal did not record is refused both ways', [a, b])
  }
}

// ---- 8. the backup never lands on what it backs up (P2 review R9) ----------------------------------------
// --backup-to is refused before anything is written when it is the mine, holds the mine, or lies
// inside it anywhere but the dedicated backup folder — by resolved, normalized paths (case-folded
// on Windows), not by a string prefix.
{
  groups++
  const refused = async (target, why) => {
    const r = fresh()
    const before = fullTree(r)
    const res = (await lib(r, 'cmd-migrate.mjs')).applyMigration(await mineAt(r), { backupTo: target(r) })
    check(!res.ok && /--backup-to/.test(res.error ?? '') && fullTree(r) === before, `--backup-to ${why} is refused and nothing is written`, res)
  }
  await refused(r => join(r, 'truths', 'evidence'), 'inside truths/ (where the evidence will be written)')
  await refused(r => join(r, 'materials', 'bk'), 'inside materials/')
  await refused(r => join(r, '.weavedoc-state', 'bk'), 'inside the state folder')
  await refused(r => join(r, 'documents', 'd1', 'bk'), 'inside a document')
  await refused(r => join(r, 'scratch'), 'anywhere else inside the mine')
  await refused(r => `${r}/inbox/../truths/bk`, 'spelled with ..')
  await refused(r => r, 'the mine itself')
  await refused(r => join(r, '.weavedoc-migration-backup'), 'the backup folder itself')
  await refused(r => join(r, 'TRUTHS', 'bk'), 'in another letter case (the same folder on Windows; another one inside the mine elsewhere)')
  await refused(r => { const out = mkdtempSync(join(tmpdir(), 'wd-mgx-ln-')); temps.push(out); symlinkSync(join(r, 'truths'), join(out, 'link'), 'junction'); return join(out, 'link', 'bk') }, 'through a link that leads into the mine')
  {
    const r = fresh()
    const before = fullTree(r)
    const c = wd(r, 'migrate', 'v4', '--apply', '--backup-to', 'truths/bk')
    check(c.rc !== 0 && fullTree(r) === before, 'a relative --backup-to is resolved from where the command runs, and refused the same', c.out)
  }
  {
    // still supported: an empty folder outside the mine, and a named folder inside the dedicated one
    const r = fresh()
    const out = mkdtempSync(join(tmpdir(), 'wd-mgx-out-')); temps.push(out)
    const res = (await lib(r, 'cmd-migrate.mjs')).applyMigration(await mineAt(r), { backupTo: join(out, 'bk') })
    check(res.ok && same(MIGRATED, treeShas(r)).length === 0, 'an outside folder takes the backup', res)
    const rb = (await lib(r, 'cmd-migrate.mjs')).rollbackMigration(await mineAt(r), { backup: join(out, 'bk') })
    check(rb.ok && same(ORIGINAL, treeShas(r)).length === 0, 'and the rollback reads it back', rb)
    const r2 = fresh()
    const res2 = (await lib(r2, 'cmd-migrate.mjs')).applyMigration(await mineAt(r2), { backupTo: join(r2, '.weavedoc-migration-backup', 'named') })
    check(res2.ok && existsSync(join(r2, '.weavedoc-migration-backup', '.gitignore')) && readFileSync(join(r2, '.weavedoc-migration-backup', '.gitignore'), 'utf8') === '*\n', 'a named folder inside the dedicated backup folder is fine, and git still ignores it', res2)
  }
}

// ---- 9. Codex re-review F3 / F4 ----------------------------------------------------------------------------
//   F3 a phase already done whose file is back at its before (evidence deleted, a card restored to its
//      v3 bytes, project.md back at version 3 after `done`) is replayed, not skipped: the resume ends
//      byte-identical to the uninterrupted run, and nothing is called done before every file is at its
//      after
//   F4 the DEFAULT backup folder is held to the same real-path boundary as --backup-to: a
//      .weavedoc-migration-backup that is a link (junction / symlink) into the live mine is refused
//      before the first write; one that leads outside the mine still works
{
  groups++
  const tmpl = p => readFileSync(join(TEMPLATE, p))
  for (const [stop, mutate, what] of [
    ['evidence', r => unlinkSync(join(r, 'truths', 'evidence', 't001.json')), 'evidence deleted after the evidence phase'],
    ['cards', r => writeFileSync(join(r, 'truths', 't001.md'), tmpl('truths/t001.md')), 'a card put back to its v3 bytes after the cards phase'],
    ['done', r => writeFileSync(join(r, 'project.md'), tmpl('project.md')), 'project.md back at version 3 after done'],
    ['done', r => { unlinkSync(join(r, 'truths', 'evidence', 't003.json')); writeFileSync(join(r, '.weavedoc', 'config.yaml'), tmpl('.weavedoc/config.yaml')) }, 'an evidence file and config.yaml both back at their before after done']
  ]) {
    const r = fresh()
    check((await stopAt(r, 'apply', stop)).stopped, `F3: stopped at ${stop}`)
    mutate(r)
    const re = await resume(r)
    const d = same(MIGRATED, treeShas(r))
    check(re.ok && d.length === 0 && !existsSync(join(r, JOURNAL)), `F3: ${what} — the resume replays it and ends byte-identical to the uninterrupted run`, [re, d])
  }
  {
    // F4: the default backup root is a link into live evidence
    const r = fresh()
    mkdirSync(join(r, 'truths', 'evidence'))
    symlinkSync(join(r, 'truths', 'evidence'), join(r, '.weavedoc-migration-backup'), 'junction')
    const before = fullTree(r)
    const res = (await lib(r, 'cmd-migrate.mjs')).applyMigration(await mineAt(r))
    check(!res.ok && fullTree(r) === before && readdirSync(join(r, 'truths', 'evidence')).length === 0 && !existsSync(join(r, JOURNAL)), 'F4: a default backup folder that links into the mine is refused before any write — no .gitignore, no copy, no journal', res)
    const c = wd(r, 'migrate', 'v4', '--apply')
    check(c.rc !== 0 && fullTree(r) === before, 'F4: the CLI refuses the same', c.out)
  }
  {
    const r = fresh()
    const out = mkdtempSync(join(tmpdir(), 'wd-mgx-broot-')); temps.push(out)
    symlinkSync(out, join(r, '.weavedoc-migration-backup'), 'junction')
    const res = (await lib(r, 'cmd-migrate.mjs')).applyMigration(await mineAt(r))
    check(res.ok && same(MIGRATED, treeShas(r)).length === 0, 'F4: a default backup folder that links OUTSIDE the mine still takes the backup', res)
    const rb = await rollback(r)
    check(rb.ok && same(ORIGINAL, treeShas(r)).length === 0, 'F4: and the rollback reads it back', rb)
  }
}

if (failed.length) { console.log(failed.join('\n---\n')); console.log(`FAILED ${failed.length}`); process.exit(1) }
console.log(`migrate-properties: groups=${groups} cases=${cases}`)
