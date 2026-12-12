// Schema 4 — the current-truth model (docs/design/current-truth-plan-2026-11-16.md §9, P1).
// Pins the four axes and the files they are read from, on throwaway mines with the shipped runtime
// copied in:
//   1 formats: evidence (closed vocabulary, one primary, hash, legacy entries), currency-review,
//     history (key conflicts, torn lines, the chain), the inflight marker
//   2 V: the ledger's last row against the CURRENT unit digest — verified · carried · failed on these
//     bytes · changed-after-verify (prior verdict kept) · legacy · none · unknown; a new id and an
//     edited id in the same epistemic state get the same answer; scope agrees
//   3 S: seal, revision, anchor, corrections (section scope, review binding, fact identity),
//     corroborating damage vs a normal retraction vs a legacy id, the card mirror, no fragment cut
//   4 C and W: conflicts, the REQUIRED currency-review ledger (missing / malformed refuse), the
//     inflight marker and the migration journal
//   5 validate on a v4 mine: clean is clean, and every break is named with its own code
//   6 attest and the unit digest
//   7 the document gate: required_truths, eligibility at the document's authority, contextDigest v4
//     (what moves it and what must not)
//   8 v3 stays v3, and the commands not yet ported refuse on v4 by name
//   9 an anchor covers the whole quote: a quote across a heading has none, so any section correction
//     of its material reaches it (P2 review R10)
//  10 a marker or journal that exists but cannot be read is never absent — model, validate, writer, CLI (R11)
//  11 the snapshot records every input the answer depended on, and drift() re-checks it (R12)
//  12 a re-wrapped quote is placed by its whole normalized range, never by where its last line next
//     appears (Codex re-review F5)
// Exact totals at the end are the vacuity guard.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, unlinkSync, writeFileSync, appendFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..')
let cases = 0; let groups = 0
const failed = []
const check = (cond, msg, input = '') => {
  cases++
  if (process.env.WD_PROP_COLLECT && !cond) { failed.push(`${msg}\n  INPUT=${JSON.stringify(input).slice(0, 400)}`); return }
  assert.ok(cond, `${msg}\nINPUT=${typeof input === 'string' ? input : JSON.stringify(input).slice(0, 2000)}`)
}
const today = (() => { const d = new Date(); const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}` })()
const sha = b => createHash('sha256').update(b).digest('hex')
const temps = []
process.on('exit', () => { for (const t of temps) { try { rmSync(t, { recursive: true, force: true }) } catch {} } })

const BODY1 = '# 계약\n\n## 납기\n\n납기는 9월 30일이다.\n\n배송은 영업일 기준 7일 이내다.\n\n## 대금\n\n대금은 계약 후 30일 안에 지급한다.\n'
const BODY2 = '# 회의\n\n## 결정\n\n납기는 9월 30일로 다시 확인했다.\n\n배송은 영업일 기준 7일 이내다.\n'
const BODY3 = '# 메모\n\n관련 없는 메모 한 줄이다.\n'

function material (id, body, extra = {}) {
  const f = { id, title: `자료 ${id}`, origin: 'file', role: '회의록', topics: '[시험]', format: 'md', source_path: `inbox/${id}.md`, added: '2026-11-16', status: 'converted', summary: '시험 자료', ...extra }
  return '---\n' + Object.entries(f).filter(([, v]) => v !== null).map(([k, v]) => `${k}: ${v}`).join('\n') + '\n---\n' + body
}
const card4 = (id, c) => '---\n' + [`id: ${id}`, `claim: ${c.claim}`, `source: ${c.source}`, `tags: [${(c.tags ?? ['시험']).join(', ')}]`, ...(c.fm ?? [])].join('\n') + '\n---\n' + (c.body ?? '')

function wd (root, ...args) {
  const r = spawnSync('node', [join(root, '.weavedoc', 'bin', 'weavedoc.mjs'), ...args], { cwd: root, encoding: 'utf8' })
  return { rc: r.status, out: (r.stdout ?? '') + (r.stderr ?? ''), stdout: r.stdout ?? '' }
}
const lib = async (root, mod) => import(pathToFileURL(join(root, '.weavedoc', 'bin', 'lib', mod)).href)

// A v4 mine: materials, cards (frontmatter only) and evidence built from the materials' real bytes.
async function makeMine4 ({ mats, cards = {}, ev = {}, version = 4, currency = true }) {
  const root = mkdtempSync(join(tmpdir(), 'wd-tm4-'))
  temps.push(root)
  cpSync(join(REPO, '.weavedoc'), join(root, '.weavedoc'), { recursive: true, filter: s => !s.endsWith('mine.lock') })
  writeFileSync(join(root, '.weavedoc', 'config.yaml'), readFileSync(join(REPO, '.weavedoc', 'templates', 'config.yaml'), 'utf8').replace(/^version: [0-9]+/m, `version: ${version}`))
  mkdirSync(join(root, '.weavedoc-state'))
  writeFileSync(join(root, '.weavedoc-state', 'conflicts.json'), JSON.stringify({ version: 1, open: [] }, null, 2) + '\n')
  writeFileSync(join(root, '.weavedoc-state', 'id-sequences.json'), JSON.stringify({ version: 1, next: { conflict: 1, material: 20, truth: 50 } }, null, 2) + '\n')
  if (currency && version >= 4) writeFileSync(join(root, '.weavedoc-state', 'currency-review.json'), JSON.stringify({ version: 1, pending: [] }, null, 2) + '\n')
  for (const d of ['inbox', 'materials', 'truths', 'documents']) { mkdirSync(join(root, d)); writeFileSync(join(root, d, '.gitkeep'), '') }
  writeFileSync(join(root, 'project.md'), `---\nversion: ${version}\nlanguage: ko\nroles: [회의록]\n---\n시험 원천.\n`)
  const rows = ['| id | title | role | origin | status |', '|---|---|---|---|---|']
  for (const [id, { body, extra }] of Object.entries(mats)) {
    mkdirSync(join(root, 'materials', id))
    writeFileSync(join(root, 'materials', id, 'converted.md'), material(id, body, extra))
    rows.push(`| ${id} | 자료 ${id} | 회의록 | file | ${extra?.status ?? 'converted'} |`)
  }
  writeFileSync(join(root, 'catalog.md'), rows.join('\n') + '\n')
  for (const [id, c] of Object.entries(cards)) writeFileSync(join(root, 'truths', `${id}.md`), card4(id, c))
  if (version >= 4) {
    mkdirSync(join(root, 'truths', 'evidence'))
    for (const [id, entries] of Object.entries(ev)) await writeEvidence(root, id, entries)
  }
  // coverage: every carded material is recorded, so census/validate do not ask for re-mining
  const cov = {}
  for (const [id, c] of Object.entries(cards)) (cov[c.source] = cov[c.source] ?? []).push(id)
  writeFileSync(join(root, 'truths', 'coverage.md'), Object.entries(cov).map(([mid, ids]) => `## ${mid}\n- 본문 → ${ids.join(', ')}\n`).join('\n'))
  wd(root, 'reindex')
  return root
}
// entries: [{ material, quote, role?, location?, anchor?: 'auto'|null|obj, rev?: 'current'|hex, basis?, legacy?, reviewed? }]
async function evidenceDoc (root, id, entries) {
  const tm = await lib(root, 'truth-model.mjs')
  const vf = await lib(root, 'verify.mjs')
  return {
    version: 1,
    truth: id,
    evidence: entries.map((e, i) => {
      const eid = `e${i + 1}`
      const role = e.role ?? (i === 0 ? 'primary' : 'corroborating')
      if (e.legacy) return { id: eid, role, material: e.material, location: e.location ?? '', legacy: 'unquoted' }
      const buf = readFileSync(join(root, 'materials', e.material, 'converted.md'))
      const anchor = e.anchor === undefined || e.anchor === 'auto' ? tm.anchorOf(buf, e.quote) : e.anchor
      const o = { id: eid, role, material: e.material, location: e.location ?? '§', anchor, quote: e.quote, quote_sha: e.quote_sha ?? sha(Buffer.from(e.quote, 'utf8')), rev_bound: e.rev ?? vf.matDigestBytes(buf), rev_basis: e.basis ?? 'seal' }
      if (e.reviewed) o.reviewed = e.reviewed
      return o
    })
  }
}
async function writeEvidence (root, id, entries) {
  const tm = await lib(root, 'truth-model.mjs')
  const doc = await evidenceDoc(root, id, entries)
  writeFileSync(join(root, 'truths', 'evidence', `${id}.json`), tm.serializeEvidence(doc))
  return doc
}
const model = async root => (await lib(root, 'truth-model.mjs')).openModel((await lib(root, 'mine.mjs')).openMine(join(root, '.weavedoc', 'bin'), root))
const mineOf = async root => (await lib(root, 'mine.mjs')).openMine(join(root, '.weavedoc', 'bin'), root)
const ledgerRow = (id, dg, word = 'verified', std = 'one-pass') => `${id}\t${dg}\t${word}\t1\t${std}\t${today}\n`
const vjson = root => { const r = wd(root, 'validate', '--json'); return { rc: r.rc, ...JSON.parse(r.stdout) } }
const codes = v => [...v.diagnostics.map(d => d.code)]
const wcodes = v => [...v.warnings.map(d => d.code)]

// A marker that holds together under the plan contract: a history line per card and one change-log
// line, each the whole after of a file that does not exist yet — the change-log line recording every
// other file (path and digests) and one op per card with its history line's digests.
function validMarker (key, cards) {
  const payload = 'a'.repeat(64)
  const file = (path, text) => { const b = Buffer.from(text, 'utf8'); return { path, before: null, before_sha: null, after: b.toString('base64'), after_sha: sha(b) } }
  const hline = JSON.stringify({ key, payload, date: '2026-11-17', reason: '시험', ruling: null, replaced_by: null, before_digest: 'b'.repeat(64), after_digest: 'b'.repeat(64), before_card: null, before_evidence: null, op: { op: 'ledger' } }) + '\n'
  const hist = cards.map(c => file(`truths/history/${c}.jsonl`, hline))
  const cline = JSON.stringify({ key, payload, date: '2026-11-17', reason: '시험', ruling: null, decisions: [], ops: cards.map(c => ({ truth: c, before_digest: 'b'.repeat(64), after_digest: 'b'.repeat(64), op: 'ledger' })), effects: {}, files: hist.map(h => ({ path: h.path, before_sha: null, after_sha: h.after_sha })) }) + '\n'
  return JSON.stringify({ version: 1, key, payload, cards, files: [...hist, file('truths/history/changes.jsonl', cline)] })
}

const T1 = { claim: '납기는 9월 30일이다', source: 'm001' }
const Q1 = '납기는 9월 30일이다.'
const base = async (extra = {}) => makeMine4({
  mats: { m001: { body: BODY1 }, m002: { body: BODY2 }, m003: { body: BODY3 }, ...(extra.mats ?? {}) },
  cards: { t001: T1, t002: { claim: '배송은 영업일 기준 7일 이내다', source: 'm001' }, ...(extra.cards ?? {}) },
  ev: { t001: [{ material: 'm001', quote: Q1 }], t002: [{ material: 'm001', quote: '배송은 영업일 기준 7일 이내다.' }, { material: 'm002', quote: '배송은 영업일 기준 7일 이내다.' }], ...(extra.ev ?? {}) },
  ...(extra.opts ?? {})
})

// ---- 1. formats ---------------------------------------------------------------------------------
{
  groups++
  const root = await base()
  const tm = await lib(root, 'truth-model.mjs')
  const good = JSON.parse(readFileSync(join(root, 'truths', 'evidence', 't002.json'), 'utf8'))
  check(tm.parseEvidence(JSON.stringify(good), 't002').ok, 'a well-formed two-entry evidence file parses', good)
  check(tm.serializeEvidence(good) === readFileSync(join(root, 'truths', 'evidence', 't002.json'), 'utf8'), 'serializeEvidence is one byte spelling (round-trip identical)')
  const bad = (mut, code, msg) => { const d = JSON.parse(JSON.stringify(good)); mut(d); const r = tm.parseEvidence(JSON.stringify(d), 't002'); check(!r.ok && r.diagnostics.some(x => x.code === code), msg, r.diagnostics) }
  bad(d => { d.extra = 1 }, 'EV-KEY', 'an unknown root key refuses the whole file')
  bad(d => { d.evidence[0].note = 'x' }, 'EV-KEY', 'an unknown entry key refuses the whole file')
  bad(d => { d.evidence[1].role = 'primary' }, 'EV-PRIMARY', 'two primaries refuse')
  bad(d => { d.evidence = [d.evidence[1]] }, 'EV-PRIMARY', 'no primary refuses')
  bad(d => { d.evidence[0].quote_sha = '0'.repeat(64) }, 'EV-QUOTE-HASH', 'a quote_sha that is not the quote refuses')
  bad(d => { d.truth = 't001' }, 'EV-TRUTH', 'an evidence file naming another truth refuses')
  bad(d => { d.evidence[1] = { ...d.evidence[0], id: 'e2', role: 'corroborating' } }, 'EV-DUP', 'the same material + quote + anchor twice is one grounding written twice')
  bad(d => { d.evidence[0] = { id: 'e1', role: 'primary', material: 'm001', location: '', legacy: 'unquoted' } }, 'EV-LEGACY-PRIMARY', 'a legacy unquoted entry cannot be the primary')
  bad(d => { d.evidence[0].rev_basis = 'guess' }, 'EV-SHAPE', 'rev_basis is closed: seal|rebind|migration')
  bad(d => { d.evidence[0].anchor = { path: 'x', occ: 0 } }, 'EV-ANCHOR', 'a malformed anchor refuses')
  bad(d => { d.evidence = [] }, 'EV-SHAPE', 'an empty evidence list is not a grounding')
  {
    const d = JSON.parse(JSON.stringify(good)); d.evidence[1].anchor = { path: ['다른', '곳'], occ: 1 }
    check(tm.parseEvidence(JSON.stringify(d), 't002').ok, 'the same words at another place are another grounding, not a duplicate')
  }
  check(!tm.parseEvidence('{', 't001').ok, 'non-JSON refuses')
  // currency-review
  const cr = { version: 1, pending: [{ id: 'r001', verdict: 'scoped', cards: ['t001', 't002'], line_sha: 'a'.repeat(64), said: null }] }
  check(tm.parseCurrencyReview(JSON.stringify(cr)).ok, 'a pending scoped review parses')
  check(tm.parseCurrencyReview(JSON.stringify({ version: 1, pending: [] })).ok, 'the empty ledger parses')
  check(!tm.parseCurrencyReview(JSON.stringify({ ...cr, archive: [] })).ok, 'no archive section may grow in the currency ledger')
  check(!tm.parseCurrencyReview(JSON.stringify({ version: 1, pending: [{ ...cr.pending[0], verdict: 'compatible' }] })).ok, 'only the narrowed verdicts (scoped|record) are reviewed')
  check(!tm.parseCurrencyReview(JSON.stringify({ version: 1, pending: [{ ...cr.pending[0], cards: ['t001'] }] })).ok, 'a review needs two sides')
  check(tm.parseCurrencyReview(JSON.stringify({ version: 1, pending: [{ ...cr.pending[0], cards: ['t001'], sides: [{ material: 'm002', location: '§1' }] }] })).ok, 'a card plus a material side is two sides')
  check(!tm.parseCurrencyReview(JSON.stringify({ version: 1, pending: [cr.pending[0], cr.pending[0]] })).ok, 'a review id appears once')
  check(tm.serializeCurrencyReview({ version: 1, pending: [] }) === '{\n  "version": 1,\n  "pending": []\n}\n', 'the empty ledger has one spelling')
  // history
  const h = (key, before, after, extra = {}) => JSON.stringify({ key, payload: 'b'.repeat(64), date: '2026-11-16', reason: '정정', ruling: null, replaced_by: null, before_digest: before, after_digest: after, before_card: null, before_evidence: null, ...extra })
  const A = 'a'.repeat(64); const B = 'c'.repeat(64); const C = 'd'.repeat(64)
  const hp = tm.parseHistory(Buffer.from(`${h('k1', A, B)}\n${h('k2', B, C)}\n`), 't001')
  check(hp.ok && hp.entries.length === 2, 'two chained history lines parse', hp.diagnostics)
  check(tm.historyChain(hp.entries, C).ok, 'a chain ending at the current unit holds')
  check(!tm.historyChain(hp.entries, A).ok, 'a chain ending elsewhere than the current unit is named')
  check(!tm.historyChain(tm.parseHistory(Buffer.from(`${h('k1', A, B)}\n${h('k2', A, C)}\n`), 't001').entries, C).ok, 'a broken link in the chain is named')
  check(tm.historyChain(tm.parseHistory(Buffer.from(`${h('k1', 'absent', B)}\n`), 't001').entries, B).ok, 'the first before is free (pre-v4 changes left no history)')
  check(!tm.parseHistory(Buffer.from(`${h('k1', A, B)}\n${h('k1', B, C)}\n`), 't001').ok, 'one key names one change — the same key with another change refuses')
  check(tm.parseHistory(Buffer.from(`${h('k1', A, B)}\n${h('k1', A, B)}\n`), 't001').ok, 'the same key with the same line is the same change')
  check(!tm.parseHistory(Buffer.from(h('k1', A, B)), 't001').ok, 'a torn last line refuses')
  check(tm.historyChain(tm.parseHistory(Buffer.from(`${h('k1', A, 'deleted')}\n`), 't001').entries, null).ok, 'a deleted card ends its chain at deleted')
  // inflight — the marker is the whole plan (Codex P2 review R2): a well-formed one parses; one with no
  // files, or naming no cards, is damaged
  const mm0 = (await lib(root, 'mine.mjs')).openMine(join(root, '.weavedoc', 'bin'), root)
  check(tm.parseInflight(validMarker('conflict:c001', ['t001']), mm0).ok, 'a well-formed inflight marker parses')
  check(!tm.parseInflight(JSON.stringify({ version: 1, key: 'conflict:c001', payload: A, cards: ['t001'], files: [] }), mm0).ok, 'a marker that plans no file is damaged')
  check(!tm.parseInflight(JSON.stringify({ version: 1, key: 'k', payload: A, files: [] }), mm0).ok, 'an inflight marker that names no cards is damaged')
}

// ---- 2. V: verification against the current unit -------------------------------------------------
{
  groups++
  const root = await base({ cards: { t003: { claim: '납기는 9월 30일이다', source: 'm001' } }, ev: { t003: [{ material: 'm001', quote: Q1 }] } })
  const tm = await lib(root, 'truth-model.mjs')
  const m = await mineOf(root)
  const lf = join(root, 'truths', 'verify-ledger.tsv')
  const header = '# machine-owned verification ledger — append-only; LAST row per id wins. Written by `weavedoc attest`.\nid\tsha256\tverdict\tround\tstandard\tdate\n'
  const u1 = tm.unitDigestV4(m, 't001')
  check(u1 !== sha(readFileSync(join(root, 'truths', 't001.md'))), 'the v4 unit digest is not the card file alone (the evidence is bound too)')
  check(tm.truthUnitDigest(m, 't001') === u1, 'the shared digest function answers the unit digest on a v4 mine')
  const V = async id => (await model(root)).assess(id).V
  check((await V('t001')).state === 'unverified' && (await V('t001')).reason === 'none', 'no row: unverified (none)')
  writeFileSync(lf, header + ledgerRow('t001', u1))
  check((await V('t001')).state === 'verified', 'a row binding the current unit: verified')
  writeFileSync(lf, header + ledgerRow('t001', u1, 'verified', 'v4-carry:0123456789ab'))
  check((await V('t001')).state === 'carried', 'a carry row on the current unit: carried')
  writeFileSync(lf, header + ledgerRow('t001', u1, 'failed'))
  check((await V('t001')).state === 'failed', 'a failed row on the current unit: failed')
  writeFileSync(lf, header + ledgerRow('t001', u1, 'failed', 'v4-carry:0123456789ab'))
  check((await V('t001')).state === 'failed', 'a carried failed stays failed — migration never promotes a failure')
  // edit the card: the failed verdict belongs to other bytes now
  writeFileSync(join(root, 'truths', 't001.md'), card4('t001', { ...T1, claim: '납기는 9월 30일이다 (정정 반영)' }))
  { const v = await V('t001'); check(v.state === 'unverified' && v.reason === 'changed-after-verify' && v.prior_verdict === 'failed', 'a failed row on OTHER bytes: unverified (changed-after-verify), the prior verdict kept', v) }
  writeFileSync(lf, header + ledgerRow('t001', u1))
  { const v = await V('t001'); check(v.state === 'unverified' && v.prior_verdict === 'verified', 'a verified row on other bytes: unverified with prior verified', v) }
  // the same epistemic state through a new id and an edited id
  const ma = await model(root)
  check(tm.eligibility(ma.assess('t001'), 'standard').ok && tm.eligibility(ma.assess('t003'), 'standard').ok, 'an edited id and a new id holding unverified current facts are BOTH usable at standard')
  check(!tm.eligibility(ma.assess('t001'), 'strict').ok && !tm.eligibility(ma.assess('t003'), 'strict').ok, 'and BOTH are held at strict')
  writeFileSync(lf, header + `t001\t-\tlegacy-unbound\t-\tv1-truths-ledger\t${today}\n`)
  check((await V('t001')).reason === 'legacy', 'a legacy-unbound row: unverified (legacy)')
  writeFileSync(lf, header + '\t' + ledgerRow('t001', u1).slice(5))
  check((await V('t001')).state === 'unknown', 'a ledger with an id-less row: unknown, never unverified')
  writeFileSync(lf, header + ledgerRow('t001', u1, 'verifed'))
  check((await V('t001')).state === 'unknown', 'a final odd verdict word: unknown')
  writeFileSync(lf, header + ledgerRow('t001', u1) + 't001\tzz\tverified\t1\tone-pass\t' + today + '\n')
  check((await V('t001')).state === 'unknown', 'a final malformed row: unknown (no earlier row is resurrected)')
  check(!tm.eligibility((await model(root)).assess('t001'), 'delegated').ok, 'unknown is never usable, at any authority')
  // scope agrees: current failed is failed, a failed on other bytes is stale with its prior named
  const u1now = tm.unitDigestV4(m, 't001')
  const u3 = tm.unitDigestV4(m, 't003')
  writeFileSync(lf, header + ledgerRow('t001', u1, 'failed') + ledgerRow('t003', u3, 'failed') + ledgerRow('t002', tm.unitDigestV4(m, 't002'), 'verified', 'v4-carry:aaaaaaaaaaaa'))
  const sc = JSON.parse(wd(root, 'scope', '--json').stdout)
  check(sc.truths.failed === 1 && sc.truths.stale === 1 && sc.truths.failed_prior_ids.includes('t001') && sc.truths.carried === 1 && sc.truths.verified_bound === 1, 'scope: one current failed (t003), one stale after a failed (t001), the carried row counted bound and named', sc.truths)
  check(u1now !== u1, 'the edit moved the unit digest')
}

// ---- 3. S: the grounding as it stands --------------------------------------------------------------
{
  groups++
  const S = async (root, id) => (await model(root)).assess(id).S
  {
    const root = await base()
    check((await S(root, 't001')).state === 'ok' && (await S(root, 't002')).live === 2, 'baseline: sealed, bound, two live supports')
    // the source state judgement cuts no fragment and reads no unrelated body
    const mo = await model(root); mo.assess('t001')
    check(!mo.files.has('materials/m003/converted.md') && !mo.files.has('materials/m002/converted.md') && mo.files.has('materials/m001/converted.md'), 'assessing one card reads its own materials only', [...mo.files.keys()])
    const src = readFileSync(join(root, '.weavedoc', 'bin', 'lib', 'truth-model.mjs'), 'utf8')
    check(!/cutFragments|materialFragments/.test(src), 'the truth model never cuts fragments')
  }
  {
    const root = await base()
    appendFileSync(join(root, 'materials', 'm001', 'converted.md'), '\n> [note] 덧붙인 주석.\n')
    const s = await S(root, 't001')
    check(s.state === 'check' && s.reasons.some(r => /revision/.test(r)), 'a moved revision is check even with the quote intact', s)
    check(!(await lib(root, 'truth-model.mjs')).eligibility((await model(root)).assess('t001')).ok, 'a check fact is not usable')
  }
  {
    const root = await base()
    const p = join(root, 'materials', 'm001', 'converted.md')
    writeFileSync(p, readFileSync(p, 'utf8').replace('납기는 9월 30일이다.', '납기는 10월 15일이다.'))
    check((await S(root, 't001')).state === 'broken', 'a quote gone from its material is broken')
  }
  {
    const root = await base({ ev: { t001: [{ material: 'm001', quote: '납기는\n9월 30일이다.' }] } })
    check((await S(root, 't001')).state === 'ok', 'a re-wrapped quote is sealed — what the v3 seal accepted, v4 accepts (a migration invents no failure)')
    const root2 = await base({ ev: { t001: [{ material: 'm001', quote: '납기는 9월 31일이다.\n배송은 영업일 기준 7일 이내다.' }] } })
    check((await S(root2, 't001')).state === 'broken' && (await model(root2)).assess('t001').S.evidence[0].seal === 'missing', 'a quote with a line not in the material is broken (missing)')
  }
  {
    const root = await base({ ev: { t001: [{ material: 'm001', quote: '납기는 9월 30일이다.\n대금은 계약 후 30일 안에 지급한다.' }] } })
    check((await model(root)).assess('t001').S.evidence[0].seal === 'split', 'lines verbatim but not adjacent: split')
  }
  {
    const root = await base({ ev: { t001: [{ material: 'm001', quote: '납기는' }] } })
    check((await model(root)).assess('t001').S.evidence[0].seal === 'fragment', 'a single token proves nothing: fragment')
  }
  {
    const root = await base({ ev: { t001: [{ material: 'm001', quote: Q1, anchor: { path: ['계약', '대금'], occ: 1 } }] } })
    check((await S(root, 't001')).state === 'broken', 'an anchor the bound revision cannot produce is broken')
  }
  {
    const root = await base({ ev: { t001: [{ material: 'm001', quote: Q1, anchor: null }] } })
    check((await S(root, 't001')).state === 'ok', 'a null anchor is legal (placement unknown)')
  }
  {
    // retraction: primary vs corroborating
    const root = await base({ mats: { m002: { body: BODY2, extra: { status: 'retracted' } } } })
    const s2 = await S(root, 't002')
    check(s2.state === 'ok' && s2.live === 1, 'a retracted corroborating material lowers live support, the fact stands', s2)
    const root2 = await base({ mats: { m001: { body: BODY1, extra: { status: 'retracted' } } } })
    check((await S(root2, 't001')).state === 'retracted', 'a retracted primary: retracted')
  }
  {
    // corroborating damage is not ignored
    const root = await base()
    const p = join(root, 'materials', 'm002', 'converted.md')
    writeFileSync(p, readFileSync(p, 'utf8').replace('배송은 영업일 기준 7일 이내다.', '배송은 영업일 기준 5일 이내다.'))
    check((await S(root, 't002')).state === 'broken', 'a corroborating quote gone from its material breaks the fact (not reported and passed over)')
    const root2 = await base()
    appendFileSync(join(root2, 'materials', 'm002', 'converted.md'), '\n추가된 줄이다.\n')
    check((await S(root2, 't002')).state === 'check', 'an unreviewed revision change on a corroborating material is check')
  }
  {
    const root = await base({ ev: { t002: [{ material: 'm001', quote: '배송은 영업일 기준 7일 이내다.' }, { material: 'm002', legacy: true }] } })
    const s = await S(root, 't002')
    check(s.state === 'ok' && s.live === 1 && s.legacy === 1, 'a legacy unquoted id is kept, never live support, never a failure', s)
  }
  {
    const root = await base({ cards: { t001: { ...T1, source: 'm002' } } })
    check((await S(root, 't001')).state === 'broken', 'a card source that is not the primary material is broken (the mirror lies)')
  }
  {
    const root = await base()
    unlinkSync(join(root, 'truths', 'evidence', 't001.json'))
    check((await S(root, 't001')).state === 'broken', 'no evidence file: broken')
  }
  // corrections — old bytes unchanged, a NEW material corrects
  {
    const root = await base({ mats: { m004: { body: '# 정정\n\n납기를 10월 15일로 정정한다.\n', extra: { corrects: '[m001 §납기]' } } } })
    const mo = await model(root)
    check(mo.assess('t001').S.state === 'check' && mo.assess('t002').S.state === 'check', 'a new correction aimed at the section the anchors sit in: check, with every old byte unchanged')
    const root2 = await base({ mats: { m004: { body: '# 정정\n\n대금 조건을 정정한다.\n', extra: { corrects: '[m001 §대금]' } } } })
    check((await S(root2, 't001')).state === 'ok', 'a correction aimed at another section leaves an anchored fact ok')
    const root3 = await base({ mats: { m004: { body: '# 정정\n\n정정한다.\n', extra: { corrects: '[m001 §없는절]' } } } })
    check((await S(root3, 't001')).state === 'check', 'an unresolvable section is never read as "no effect"')
    const root4 = await base({ mats: { m004: { body: '# 정정\n\n정정한다.\n', extra: { corrects: '[m001]' } } } })
    check((await S(root4, 't001')).state === 'check', 'a whole-material correction is check')
    const root5 = await base({ ev: { t001: [{ material: 'm001', quote: Q1, anchor: null }] }, mats: { m004: { body: '# 정정\n\n대금 조건을 정정한다.\n', extra: { corrects: '[m001 §대금]' } } } })
    check((await S(root5, 't001')).state === 'check', 'a null anchor cannot be placed outside a corrected section: check')
    const root6 = await base({ mats: { m004: { body: '# 정정\n\n납기를 10월 15일로 정정한다.\n', extra: { corrects: '[m001 §납기]', status: 'retracted' } } } })
    check((await S(root6, 't001')).state === 'ok', 'a retracted correcting material corrects nothing')
  }
  {
    // 0.12.2 (a real mine, migrated on a copy): headings written `## **4.4 …**` and references written
    // `§4.4 <what changed>` resolved nothing, so every correction spread to the whole material.
    const BOLD = '# 계약\n\n## **1. 납기**\n\n납기는 9월 30일이다.\n\n배송은 영업일 기준 7일 이내다.\n\n## **2. 대금**\n\n대금은 계약 후 30일 안에 지급한다.\n'
    const withFix = corrects => base({ mats: { m001: { body: BOLD }, m004: { body: '# 정정\n\n대금 조건을 정정한다.\n', extra: { corrects } } } })
    check((await S(await withFix('[m001 §2]'), 't001')).state === 'ok', 'a numbered section resolves on a heading in **emphasis**: a fact in another section stays ok')
    check((await S(await withFix('[m001 §2 대금 지급 시점]'), 't001')).state === 'ok', 'a number followed by words is that numbered section: a fact outside it stays ok')
    check((await S(await withFix('[m001 §1 납기일 변경]'), 't001')).state === 'check', 'a number followed by words still corrects the facts inside that section')
    const ce = await lib(await base(), 'current-effect.mjs')
    const M = (s, h) => ce.resolveSection(s, [[h]]).length === 1
    check(!M('§4', '4인 컨셉') && !M('§1', '1막: 데뷔') && !M('§1', '1단계: 캐릭터'), 'a number glued to a word is not that section (4인, 1막, 1단계)')
    check(M('§4', '제4조 납기') && M('§4', '4.1 세부') && M('§4', '4) 목록') && M('4.', '4. 개요') && !M('§4.4', '4.40 다른 절'), 'section 4 is still 4., 4.1, 4), 제4조 — and 4.4 is not 4.40')
    const TWO = [['유나', '11. 1집 의상'], ['세하', '11. 대학과 활동']]
    const r = ce.resolveSection('§11. 1집 의상', TWO)
    check(r.length === 1 && r[0].join('/') === '유나/11. 1집 의상', 'a reference that spells a heading picks it before the number reaches a second section 11', r)
    check(ce.resolveSection('§11 의상의 스커트 행', TWO).length === 2, 'a number with words no heading starts with falls back to the number — two sections 11 stay several, never one guessed')
    const wcodes = async corrects => (vjson(await withFix(corrects)).warnings ?? []).filter(w => w.code === 'MAT-CORRECTS-SECTION-UNRESOLVED').length
    check(await wcodes('[m001 표 2행의 납기]') === 1, 'validate names a corrects section that reaches the whole material (MAT-CORRECTS-SECTION-UNRESOLVED)')
    check(await wcodes('[m001 §2]') === 0 && await wcodes('[m001]') === 0, 'a resolved section and a declared whole-material correction raise no such warning')
  }
  {
    // review binding: correction id + its full revision + the fact identity
    const root = await base({ mats: { m004: { body: '# 정정\n\n납기를 10월 15일로 정정한다.\n', extra: { corrects: '[m001 §납기]' } } } })
    const tm = await lib(root, 'truth-model.mjs'); const vf = await lib(root, 'verify.mjs')
    const m4rev = vf.matDigestBytes(readFileSync(join(root, 'materials', 'm004', 'converted.md')))
    const mo = await model(root)
    const c = mo.card('t001'); const e = c.evidence.doc.evidence[0]
    const fid = tm.factIdentity(c, e)
    await writeEvidence(root, 't001', [{ material: 'm001', quote: Q1, reviewed: [{ correction: 'm004', rev: m4rev, fact: fid }] }])
    check((await S(root, 't001')).state === 'ok', 'a correction reviewed for this fact at its revision closes the check')
    appendFileSync(join(root, 'materials', 'm004', 'converted.md'), '\n덧붙임.\n')
    check((await S(root, 't001')).state === 'check', 'a later revision of the correcting material re-opens it')
    const root2 = await base({ mats: { m004: { body: '# 정정\n\n납기를 10월 15일로 정정한다.\n', extra: { corrects: '[m001 §납기]' } } } })
    const m4b = vf.matDigestBytes(readFileSync(join(root2, 'materials', 'm004', 'converted.md')))
    const c2 = (await model(root2)).card('t001')
    await writeEvidence(root2, 't001', [{ material: 'm001', quote: Q1, reviewed: [{ correction: 'm004', rev: m4b, fact: tm.factIdentity(c2, c2.evidence.doc.evidence[0]) }] }])
    writeFileSync(join(root2, 'truths', 't001.md'), card4('t001', { ...T1, claim: '납기는 9월 말이다' }))
    check((await S(root2, 't001')).state === 'check', 'changing the claim after the review re-opens it (the review bound the fact as it read)')
  }
  {
    // the review is not self-referential: writing reviewed does not change the identity it binds
    const root = await base()
    const tm = await lib(root, 'truth-model.mjs')
    const c = (await model(root)).card('t001'); const e = c.evidence.doc.evidence[0]
    check(tm.factIdentity(c, e) === tm.factIdentity(c, { ...e, reviewed: [{ correction: 'm004', rev: 'a'.repeat(64), fact: 'b'.repeat(64) }], rev_bound: 'c'.repeat(64) }), 'fact identity excludes reviewed and the revision fields')
  }
  {
    // body present / moved keys are broken AND named by validate
    const root = await base({ cards: { t001: { ...T1, body: Q1 + '\n' } } })
    check((await S(root, 't001')).state === 'broken', 'a card with a body is broken')
    const v = vjson(root)
    check(v.rc === 1 && codes(v).includes('TRUTH-BODY-PRESENT'), 'validate names TRUTH-BODY-PRESENT', codes(v))
    const root2 = await base({ cards: { t001: { ...T1, fm: ['location: "§1"', 'corroborated_by: [m002]'] } } })
    const v2 = vjson(root2)
    check(codes(v2).filter(c => c === 'TRUTH-V4-MOVED').length === 2, 'validate names each schema-3 key on a v4 card (TRUTH-V4-MOVED)', codes(v2))
  }
}

// ---- 4. C and W ---------------------------------------------------------------------------------------
{
  groups++
  const C = async root => (await model(root)).assess('t001').C
  const W = async (root, id = 't001') => (await model(root)).assess(id).W
  {
    const root = await base()
    check((await C(root)).state === 'settled', 'no entries: settled')
    writeFileSync(join(root, '.weavedoc-state', 'conflicts.json'), JSON.stringify({ version: 1, open: [{ id: 'c001', targets: ['t001'], candidates: [{ claim: '납기는 10월 15일이다', source: 'm002' }], created: '2026-11-16' }] }, null, 2) + '\n')
    const c = await C(root)
    check(c.state === 'contested' && c.conflicts.includes('c001'), 'a conflict naming the card: contested', c)
    check(!(await lib(root, 'truth-model.mjs')).eligibility((await model(root)).assess('t001'), 'delegated').ok, 'a contested fact is not usable at any authority')
  }
  {
    const root = await base()
    writeFileSync(join(root, '.weavedoc-state', 'currency-review.json'), JSON.stringify({ version: 1, pending: [{ id: 'r001', verdict: 'scoped', cards: ['t001', 't002'], line_sha: 'a'.repeat(64), said: '둘 다 맞아' }] }, null, 2) + '\n')
    const c = await C(root)
    check(c.state === 'review' && c.review.includes('r001'), 'a pending re-judgment: review', c)
    check(!(await lib(root, 'truth-model.mjs')).eligibility((await model(root)).assess('t002')).ok, 'both sides of the old scoped pair are held, not just one')
    check(vjson(root).rc === 0, 'a pending review is not a mine-wide shipping block (validate stays green)')
  }
  {
    const root = await base()
    unlinkSync(join(root, '.weavedoc-state', 'currency-review.json'))
    check((await C(root)).state === 'unknown', 'a missing currency ledger is unknown, never "nothing pending"')
    check(codes(vjson(root)).includes('STATE-MISSING'), 'validate refuses a v4 mine without its currency ledger (STATE-MISSING)')
    writeFileSync(join(root, '.weavedoc-state', 'currency-review.json'), '{"version":1,"pending":[{"id":"x"}]}\n')
    check((await C(root)).state === 'unknown' && codes(vjson(root)).includes('STATE-MALFORMED'), 'a malformed currency ledger: unknown, STATE-MALFORMED')
  }
  {
    const root = await base()
    writeFileSync(join(root, '.weavedoc-state', 'conflicts.json'), '{"version":1,"open":[{"id":"x"}]}\n')
    check((await C(root)).state === 'unknown', 'an unreadable conflict ledger is unknown')
    // validate --json stays JSON when a state file's own diagnostics carry non-ASCII separators
    // (a v0.11.0 defect: the joiners went out as raw bytes 0x14/0xB7 and broke the JSON object).
    const v = vjson(root)
    check(codes(v).includes('STATE-MALFORMED') && v.diagnostics.find(d => d.code === 'STATE-MALFORMED').message.includes(' — '), 'a malformed state file is named in valid JSON with its separators intact')
  }
  {
    const root = await base()
    writeFileSync(join(root, '.weavedoc-state', 'truth-apply.inflight.json'), validMarker('conflict:c001', ['t001']))
    check((await W(root)).state === 'inflight' && (await W(root, 't002')).state === 'clean', 'an inflight apply holds the cards it names, only those')
    check(codes(vjson(root)).includes('TRUTH-APPLY-INFLIGHT'), 'validate names the unfinished apply')
    writeFileSync(join(root, '.weavedoc-state', 'truth-apply.inflight.json'), '{')
    check((await W(root, 't002')).state === 'unknown', 'a damaged marker names nothing, so every card is unknown')
  }
  {
    const root = await base()
    writeFileSync(join(root, '.weavedoc-state', 'migration-v4.json'), '{}')
    check((await W(root, 't002')).state === 'inflight', 'a migration journal holds every card')
    check(codes(vjson(root)).includes('MIGRATION-INFLIGHT'), 'validate names the unfinished migration')
    const r3 = await makeMine4({ mats: { m001: { body: BODY1 } }, version: 3 })
    writeFileSync(join(r3, '.weavedoc-state', 'migration-v4.json'), '{}')
    check(codes(vjson(r3)).includes('MIGRATION-INFLIGHT'), 'a v3-declared mine mid-migration is named too (version is written last)')
  }
}

// ---- 5. validate on a v4 mine ---------------------------------------------------------------------
{
  groups++
  const root = await base()
  const v = vjson(root)
  check(v.rc === 0 && v.result === 'pass', 'a clean v4 mine validates', v.diagnostics)
  check(v.examined.sealed === 2 && v.examined.seal_failed === 0 && v.examined.not_checked === 0, 'the seal accounting counts evidence-sealed cards', v.examined)
  check(v.schema_version === 4, 'validate reports schema 4')
  const one = async (mut, code, msg, warning = false) => {
    const r = await base(); await mut(r)
    const x = vjson(r)
    check(warning ? (x.rc === 0 && wcodes(x).includes(code)) : (x.rc === 1 && codes(x).includes(code)), msg, { d: x.diagnostics, w: x.warnings })
  }
  await one(r => unlinkSync(join(r, 'truths', 'evidence', 't001.json')), 'EVIDENCE-MISSING', 'a card with no evidence file: EVIDENCE-MISSING')
  await one(r => writeFileSync(join(r, 'truths', 'evidence', 't001.json'), '{"version":1}'), 'EVIDENCE-MALFORMED', 'an evidence file that does not parse: EVIDENCE-MALFORMED')
  await one(r => { const p = join(r, 'materials', 'm001', 'converted.md'); writeFileSync(p, readFileSync(p, 'utf8').replace('납기는 9월 30일이다.', '납기 변경.')) }, 'EVIDENCE-QUOTE-MISSING', 'a quote gone: EVIDENCE-QUOTE-MISSING')
  await one(r => appendFileSync(join(r, 'materials', 'm001', 'converted.md'), '\n덧붙임 한 줄.\n'), 'EVIDENCE-REV-CHANGED', 'a moved revision is a warning, shown — the axis keeps the fact out of use', true)
  await one(r => { mkdirSync(join(r, 'materials', 'm004')); writeFileSync(join(r, 'materials', 'm004', 'converted.md'), material('m004', '# 정정\n\n정정한다.\n', { corrects: '[m001]' })); appendFileSync(join(r, 'catalog.md'), '| m004 | 자료 m004 | 회의록 | file | converted |\n'); appendFileSync(join(r, 'truths', 'coverage.md'), '\n## m004\n- skipped: 본문 — 정정 문구만 있음\n') }, 'EVIDENCE-CORRECTION-UNREVIEWED', 'an unreviewed correction is a warning, shown', true)
  await one(r => writeFileSync(join(r, 'truths', 'evidence', 't009.json'), '{}'), 'EVIDENCE-ORPHAN', 'an evidence file for no card: EVIDENCE-ORPHAN')
  await one(r => writeFileSync(join(r, 'truths', 'evidence', 'notes.txt'), 'x'), 'EVIDENCE-NAME', 'a stray file in truths/evidence/: EVIDENCE-NAME')
  await one(r => { mkdirSync(join(r, 'truths', 'history')); writeFileSync(join(r, 'truths', 'history', 't001.jsonl'), '{"key":') }, 'HISTORY-MALFORMED', 'a damaged history: HISTORY-MALFORMED')
  await one(async r => {
    mkdirSync(join(r, 'truths', 'history'))
    writeFileSync(join(r, 'truths', 'history', 't001.jsonl'), JSON.stringify({ key: 'k1', payload: 'b'.repeat(64), date: '2026-11-16', reason: '정정', ruling: null, replaced_by: null, before_digest: 'absent', after_digest: 'e'.repeat(64), before_card: null, before_evidence: null }) + '\n')
  }, 'HISTORY-CHAIN', 'a history that does not end at the current card is an audit warning', true)
  await one(r => writeFileSync(join(r, '.weavedoc-state', 'currency-review.json'), JSON.stringify({ version: 1, pending: [{ id: 'r001', verdict: 'record', cards: ['t001', 't077'], line_sha: 'a'.repeat(64), said: null }] }) + '\n'), 'CURRENCY-DANGLING', 'a review of a card nobody holds: CURRENCY-DANGLING')
  await one(r => writeFileSync(join(r, 'truths', 't002.md'), card4('t002', { claim: '배송은 영업일 기준 7일 이내다', source: 'm002' })), 'EVIDENCE-SOURCE-MISMATCH', 'a source mirror that is not the primary: EVIDENCE-SOURCE-MISMATCH')
  await one(r => { const p = join(r, 'materials', 'm002', 'converted.md'); writeFileSync(p, readFileSync(p, 'utf8').replace('status: converted', 'status: retracted')) }, 'EVIDENCE-SUPPORT-RETRACTED', 'a retracted supporting material is a warning', true)
  {
    // census: an evidence-only corroborating material counts as cited; on v4 a fragments material is map's work
    const r = await base({ mats: { m005: { body: '# 새 자료\n\n아직 카드가 없는 새 사실이다.\n', extra: { answer_basis: 'fragments' } } } })
    const out = wd(r, 'census').stdout
    check(/unmapped:[^\n]*m005/.test(out) && !/answerable from fragments/.test(out), 'v4 census lists an uncarded fragments-basis material as unmapped (its lines answer nothing)', out)
  }
}

// ---- 6. attest and the unit digest -----------------------------------------------------------------
{
  groups++
  const root = await base()
  const tm = await lib(root, 'truth-model.mjs')
  const m = await mineOf(root)
  const r = wd(root, 'attest', 'verified', '1', 'one-pass', 't001')
  check(r.rc === 0, 'attest verified on a sealed v4 card', r.out)
  const row = readFileSync(join(root, 'truths', 'verify-ledger.tsv'), 'utf8').trim().split('\n').pop().split('\t')
  check(row[1] === tm.unitDigestV4(m, 't001'), 'the attested digest is the unit digest (card + evidence)', row)
  check((await model(root)).assess('t001').V.state === 'verified', 'and the model reads it verified')
  // the evidence file changing stales the verification; the history file does not
  mkdirSync(join(root, 'truths', 'history'))
  writeFileSync(join(root, 'truths', 'history', 't001.jsonl'), '')
  check((await model(root)).assess('t001').V.state === 'verified', 'an (empty) history file changes no verification')
  await writeEvidence(root, 't001', [{ material: 'm001', quote: Q1, location: '§납기' }])
  check((await model(root)).assess('t001').V.reason === 'changed-after-verify', 'an evidence edit is a change to the verified unit')
  unlinkSync(join(root, 'truths', 'evidence', 't001.json'))
  const r2 = wd(root, 'attest', 'verified', '1', 'one-pass', 't001')
  check(r2.rc === 2 && /no evidence file/.test(r2.out), 'attest refuses `verified` for a card with no quote to have been read against', r2.out)
  check(wd(root, 'attest', 'failed', '1', 'one-pass', 't001').rc === 0, 'failed stays recordable')
}

// ---- 7. the document gate and contextDigest v4 --------------------------------------------------------
{
  groups++
  const root = await base({ mats: { m009: { body: '# 다른\n\n다른 자료의 한 줄이다.\n' } } })
  const tm = await lib(root, 'truth-model.mjs')
  const m = await mineOf(root)
  mkdirSync(join(root, 'documents', 'd1'))
  const plan = (fm = {}) => writeFileSync(join(root, 'documents', 'd1', 'plan.md'), '---\n' + Object.entries({ doc_id: 'd1', doc_type: 'report', tone: '담백하게', status: 'planned', cited_truths: '[t001]', scope_tags: '[시험]', ...fm }).map(([k, v]) => `${k}: ${v}`).join('\n') + '\n---\n\n# 개요\n\n<!-- purpose: 시험 | tags: 시험 | required -->\n')
  plan({ required_truths: '[t002]' })
  check(vjson(root).rc === 0, 'a plan naming an existing usable required truth validates')
  const ids = tm.docTruthIds(m, 'd1')
  check(ids.all.join(',') === 't001,t002', 'the ground is cited ∪ required', ids)
  const cd = () => tm.contextDigestFor(m, 'd1')
  const c0 = cd()
  // must NOT move: a ledger row (attest), a history append, an unrelated material
  wd(root, 'attest', 'verified', '1', 'one-pass', 't001')
  check(cd() === c0, 'attesting a cited card does not move the context (verification is judged live, not frozen)')
  mkdirSync(join(root, 'truths', 'history')); writeFileSync(join(root, 'truths', 'history', 't001.jsonl'), '')
  check(cd() === c0, 'a history file does not move the context')
  appendFileSync(join(root, 'materials', 'm009', 'converted.md'), '\n무관한 덧붙임.\n')
  check(cd() === c0, 'an unrelated material does not move the context')
  // MUST move: evidence, a corroborating material, a new correction aimed at an evidence material,
  // conflict / currency membership, required_truths itself
  const moves = async (mut, msg) => { const before = cd(); await mut(); check(cd() !== before, msg) }
  await moves(() => appendFileSync(join(root, 'materials', 'm002', 'converted.md'), '\n덧붙임.\n'), 'a corroborating material of a required truth moves the context (the v3 source-only gap)')
  await moves(async () => { mkdirSync(join(root, 'materials', 'm010')); writeFileSync(join(root, 'materials', 'm010', 'converted.md'), material('m010', '# 정정\n\n정정한다.\n', { corrects: '[m001 §납기]' })) }, 'a NEW correction aimed at an evidence material moves the context, with every old byte unchanged')
  rmSync(join(root, 'materials', 'm010'), { recursive: true })   // it served its check; the gate below is about the plan
  await moves(() => writeFileSync(join(root, '.weavedoc-state', 'conflicts.json'), JSON.stringify({ version: 1, open: [{ id: 'c001', targets: ['t001'], candidates: [], created: '2026-11-16' }] }) + '\n'), 'a conflict naming a cited card moves the context')
  await moves(() => writeFileSync(join(root, '.weavedoc-state', 'currency-review.json'), JSON.stringify({ version: 1, pending: [{ id: 'r001', verdict: 'scoped', cards: ['t002', 't001'], line_sha: 'a'.repeat(64), said: null }] }) + '\n'), 'a currency review naming a ground card moves the context')
  await moves(() => writeEvidence(root, 't002', [{ material: 'm001', quote: '배송은 영업일 기준 7일 이내다.' }]), 'an evidence edit moves the context')
  await moves(() => plan({ required_truths: '[t002, t003]' }), 'required_truths itself moves the context')
  // the gate
  const v1 = vjson(root)
  check(codes(v1).includes('PLAN-REQUIRED-MISSING'), 'a required truth that does not exist: PLAN-REQUIRED-MISSING', codes(v1))
  check(codes(v1).includes('PLAN-REQUIRED-INELIGIBLE'), 'a required truth under review / contested: PLAN-REQUIRED-INELIGIBLE (never skipped)', codes(v1))
  writeFileSync(join(root, '.weavedoc-state', 'conflicts.json'), JSON.stringify({ version: 1, open: [] }) + '\n')
  writeFileSync(join(root, '.weavedoc-state', 'currency-review.json'), JSON.stringify({ version: 1, pending: [] }) + '\n')
  plan({ required_truths: '[t002]', authority: 'strict' })
  check(codes(vjson(root)).includes('PLAN-REQUIRED-INELIGIBLE'), 'at a strict document an unverified required truth is not usable')
  plan({ required_truths: '[t002]' })
  check(vjson(root).rc === 0, 'back at standard it is usable and stated as unverified elsewhere')
  writeFileSync(join(root, 'documents', 'd1', 'final.md'), '# 개요\n\n납기는 9월 30일이다.<!-- t:t001 -->\n')
  check(codes(vjson(root)).includes('PLAN-REQUIRED-UNCITED'), 'a consecrated final must cite every required truth')
  plan({ required_truths: '[t002]', cited_truths: '[t001, t002]' })
  writeFileSync(join(root, '.weavedoc-state', 'conflicts.json'), JSON.stringify({ version: 1, open: [{ id: 'c002', targets: ['t001'], candidates: [], created: '2026-11-16' }] }) + '\n')
  check(codes(vjson(root)).includes('DOC-GROUND-INELIGIBLE'), 'a final resting on a contested card: DOC-GROUND-INELIGIBLE')
}

// ---- 8. the v3 readers stay for the migration, while no public command answers a v3 mine; displace refuses on v4 ---------------------------------------------
{
  groups++
  const r3 = await makeMine4({ mats: { m001: { body: BODY1 } }, version: 3 })
  writeFileSync(join(r3, 'truths', 't001.md'), `---\nid: t001\nclaim: 납기는 9월 30일이다\nsource: m001\nlocation: "§납기"\ntags: [시험]\n---\n${Q1}\n`)
  // (no reindex: the runtime refuses a v3 mine; the internal readers below need none)
  const tm = await lib(r3, 'truth-model.mjs'); const mm = await lib(r3, 'mine.mjs'); const vf = await lib(r3, 'verify.mjs')
  const m3 = mm.openMine(join(r3, '.weavedoc', 'bin'), r3)
  check(!tm.isV4(m3) && tm.truthUnitDigest(m3, 't001') === vf.truthDigest(join(r3, 'truths', 't001.md')), 'a v3 mine keeps the whole-file digest')
  mkdirSync(join(r3, 'documents', 'd1'))
  writeFileSync(join(r3, 'documents', 'd1', 'plan.md'), '---\ndoc_id: d1\ndoc_type: report\ntone: 담백하게\nstatus: planned\ncited_truths: [t001]\n---\n')
  check(tm.contextDigestFor(m3, 'd1') === mm.contextDigest(m3, 'd1'), 'a v3 mine keeps the v3 contextDigest')
  const v3 = vjson(r3)
  // 0.12.0: the v3 readers above stay for the migration; no public command judges a v3 mine
  check(v3.rc === 1 && v3.examined === null && v3.diagnostics.map(d => d.code).join() === 'VER-V3-MIGRATE' && v3.schema_version === 4, 'a v3 mine is refused toward migrate v4 by validate — judged by no v3 rule', v3)
  const s3 = wd(r3, 'search', '--json', '납기')
  check(s3.rc === 2 && /migrate v4/.test(s3.out), 'search refuses a v3 mine toward migrate v4', s3.out)
  const r4 = await base()
  // P2 ported adjudicate, propagate and `conflict remove`; P3-A ported search, pull, impact, effects and
  // retag (tests/current-truth-properties.mjs); displace has no schema-4 role at all.
  for (const args of [['displace', 'x.jsonl']]) {
    const r = wd(r4, ...args)
    check(r.rc === 2 && /not available on a schema-4 mine/.test(r.out), `${args[0]} refuses on a v4 mine by name`, r.out)
  }
  for (const args of [['search', '--json', '납기'], ['pull', '납기'], ['impact', 'm001'], ['effects']]) {
    const r = wd(r4, ...args)
    check(r.rc === 0 && !/not available/.test(r.out), `${args[0]} reads a v4 mine through the current-truth model`, r.out)
  }
  check(JSON.parse(wd(r4, 'search', '--json', '납기').stdout).protocol === 2, 'search on a v4 mine is protocol 2')
  check(wd(r4, 'retag', '시험', '검사', '--dry').rc !== 2 || !/not available/.test(wd(r4, 'retag', '시험', '검사', '--dry').out), 'retag --dry (read-only) is not refused')
  check(wd(r4, 'conflict', 'list').rc === 0, 'conflict list (read-only) runs')
  check(/schema: 4/.test(wd(r4, 'version').out), 'version reports schema 4')
}

// ---- 9. an anchor covers the WHOLE quote (P2 review R10) -------------------------------------------
// A quote is placed under one heading path only when every line it spans sits under that path. A
// quote that runs across a heading has no single section, so a correction aimed at ANY section of its
// material reaches it (§9.4: anchor null → check). Primary and corroborating entries alike.
{
  groups++
  const CROSS = '배송은 영업일 기준 7일 이내다.\n\n## 대금\n\n대금은 계약 후 30일 안에 지급한다.'
  const REWRAP = '배송은 영업일 기준 7일 이내다.\n## 대금\n대금은 계약 후 30일 안에 지급한다.'
  const QPAY = '대금은 계약 후 30일 안에 지급한다.'
  const tm = await lib(REPO, 'truth-model.mjs')
  const buf1 = Buffer.from(material('m001', BODY1), 'utf8')
  check(tm.anchorOf(buf1, CROSS) === null, 'a quote running from the 납기 section into 대금 has no anchor', tm.anchorOf(buf1, CROSS))
  check(tm.anchorOf(buf1, REWRAP) === null, 'a re-wrapped v3 quote across the same heading has none either', tm.anchorOf(buf1, REWRAP))
  check(JSON.stringify(tm.anchorOf(buf1, Q1)) === JSON.stringify({ path: ['계약', '납기'], occ: 1 }), 'a quote inside one section keeps its section', tm.anchorOf(buf1, Q1))
  check(JSON.stringify(tm.anchorOf(buf1, QPAY)?.path) === JSON.stringify(['계약', '대금']), 'a quote inside the later section is placed there', tm.anchorOf(buf1, QPAY))
  const DUP = '# 계약\n\n## 납기\n\n같은 문장이 두 번 나온다.\n\n## 대금\n\n같은 문장이 두 번 나온다.\n'
  const bufD = Buffer.from(material('m005', DUP), 'utf8')
  const dupLine = material('m005', DUP).split('\n').lastIndexOf('같은 문장이 두 번 나온다.') + 1
  check(tm.anchorOf(bufD, '같은 문장이 두 번 나온다.') === null, 'the same string under two sections, no line to choose by: no anchor')
  check(JSON.stringify(tm.anchorOf(bufD, '같은 문장이 두 번 나온다.', dupLine)?.path) === JSON.stringify(['계약', '대금']), 'the line chooses the occurrence — and its own section', [dupLine, tm.anchorOf(bufD, '같은 문장이 두 번 나온다.', dupLine)])
  const COR = { body: '# 정정\n\n대금 절을 정정한다.\n', extra: { corrects: '[m001 §대금]' } }
  const r = await makeMine4({
    mats: { m001: { body: BODY1 }, m002: { body: BODY2 }, m005: { body: DUP }, m009: COR },
    cards: {
      t001: { claim: '배송은 7일, 대금은 30일이다', source: 'm001' },
      t002: { claim: '납기는 9월 30일이다', source: 'm001' },
      t003: { claim: '납기는 9월 30일이다', source: 'm001' },
      t004: { claim: '대금은 계약 후 30일 안에 지급한다', source: 'm001' },
      t005: { claim: '배송은 7일, 대금은 30일이다', source: 'm001' },
      t006: { claim: '같은 문장이 두 번 나온다', source: 'm005' }
    },
    ev: {
      t001: [{ material: 'm001', quote: CROSS }],
      t002: [{ material: 'm001', quote: Q1 }, { material: 'm001', quote: CROSS }],
      t003: [{ material: 'm001', quote: Q1 }],
      t004: [{ material: 'm001', quote: QPAY }],
      t005: [{ material: 'm001', quote: REWRAP }],
      t006: [{ material: 'm005', quote: '같은 문장이 두 번 나온다.', anchor: { path: ['계약', '대금'], occ: 1 } }]
    }
  })
  const mo = await model(r)
  const S = id => mo.assess(id).S
  check(mo.assess('t001').primary.anchor === null, 'the multi-section primary quote is recorded with no anchor', mo.assess('t001').primary)
  check(S('t001').state === 'check' && S('t001').reasons.some(x => /m009 corrects m001/.test(x)) && !mo.eligible('t001', 'delegated').ok, 'a correction aimed at the LATER section reaches a quote that runs into it — check, not eligible', S('t001'))
  check(S('t002').state === 'check' && S('t002').reasons.some(x => /corroborating e2/.test(x)), 'the same for a corroborating entry that runs across sections', S('t002'))
  check(S('t003').state === 'ok', 'a single-section quote outside the corrected section stays ok', S('t003'))
  check(S('t004').state === 'check', 'a single-section quote inside the corrected section is check', S('t004'))
  check(S('t005').state === 'check', 'a re-wrapped quote across the heading is check too', S('t005'))
  check(S('t006').state === 'ok', 'a duplicated string anchored by its occurrence under 대금 is placed there (the correction aims at m001, not m005)', S('t006'))
  // An anchor recorded for the first section of a quote that runs into the next one is not one the
  // bytes can produce: it reads broken, not ok.
  const r2 = await makeMine4({
    mats: { m001: { body: BODY1 } },
    cards: { t001: { claim: '배송은 7일, 대금은 30일이다', source: 'm001' } },
    ev: { t001: [{ material: 'm001', quote: CROSS, anchor: { path: ['계약', '납기'], occ: 1 } }] }
  })
  const s2 = (await model(r2)).assess('t001').S
  check(s2.state === 'broken' && s2.evidence[0].codes.includes('EVIDENCE-ANCHOR'), 'a first-section anchor recorded for a multi-section quote is EVIDENCE-ANCHOR', s2)
}

// ---- 10. a state file that exists but cannot be read is never "absent" (P2 review R11) -----------------
// ENOENT alone means absent. A directory wearing the marker's or the journal's name, or a read error,
// is present and unreadable: the model, validate, the writer and the CLI all refuse the same way.
{
  groups++
  const tree = root => {
    const out = {}
    const walk = d => { for (const n of readdirSync(join(root, d), { withFileTypes: true })) { const p = d ? `${d}/${n.name}` : n.name; if (p === '.weavedoc' || n.name.endsWith('.lock')) continue; if (n.isDirectory()) { out[`${p}/`] = 'dir'; walk(p) } else out[p] = sha(readFileSync(join(root, p))) } }
    walk('')
    return JSON.stringify(Object.entries(out).sort())
  }
  const change = root => { const f = join(root, '..', `fixb-${process.pid}-${groups}-${Math.random().toString(36).slice(2)}.json`); temps.push(f); writeFileSync(f, JSON.stringify({ key: 'user:r11', reason: '시험', ops: [{ op: 'put', truth: 't050', expect: 'absent', card: { claim: '대금은 계약 후 30일 안에 지급한다', tags: ['시험'] }, evidence: [{ role: 'primary', material: 'm001', location: '§대금', quote: '대금은 계약 후 30일 안에 지급한다.' }] }] })); return f }
  {
    const r = await base()
    mkdirSync(join(r, '.weavedoc-state', 'truth-apply.inflight.json'))
    const mo = await model(r)
    check(mo.writes.state === 'damaged' && mo.assess('t001').W.state === 'unknown' && !mo.eligible('t001', 'delegated').ok, 'a directory wearing the marker name: W unknown, nothing eligible', [mo.writes, mo.assess('t001').W])
    check(mo.files.get('.weavedoc-state/truth-apply.inflight.json') !== '-', 'the snapshot does not record it as absent', mo.files.get('.weavedoc-state/truth-apply.inflight.json'))
    const v = vjson(r)
    check(v.rc !== 0 && codes(v).includes('TRUTH-APPLY-INFLIGHT'), 'validate blocks on it', v.diagnostics)
    const before = tree(r)
    const w = wd(r, 'truth', 'apply', change(r))
    check(w.rc !== 0 && tree(r) === before, 'truth apply refuses and writes nothing', w.out)
    for (const sub of ['resume', 'abort']) { const x = wd(r, 'truth', sub); check(x.rc !== 0 && tree(r) === before, `truth ${sub} refuses and writes nothing`, x.out) }
  }
  {
    const r = await base()
    mkdirSync(join(r, '.weavedoc-state', 'migration-v4.json'))
    const mo = await model(r)
    check(mo.writes.state === 'migrating' && mo.assess('t001').W.state === 'inflight' && !mo.eligible('t001', 'delegated').ok, 'a directory wearing the journal name: W inflight, nothing eligible', mo.writes)
    const v = vjson(r)
    check(v.rc !== 0 && codes(v).includes('MIGRATION-INFLIGHT'), 'validate blocks on it', v.diagnostics)
    const before = tree(r)
    check(wd(r, 'scope').rc === 2 && tree(r) === before, 'the CLI guard holds the mine')
    const mm = await mineOf(r)
    const ta = await lib(r, 'truth-apply.mjs')
    const res = ta.applyChange(mm, JSON.parse(readFileSync(change(r), 'utf8')))
    check(!res.ok && tree(r) === before, 'the writer refuses under it even when called past the CLI', res)
  }
}

// ---- 11. the snapshot covers every input the answer depended on (P2 review R12) ---------------------------
// A correction can come from any material, so every material's frontmatter is read — and recorded —
// together with the material list and the card list. `drift()` re-reads exactly what was recorded
// (frontmatter only, never a body) and names what moved: the check P3's answer uses before it stands.
{
  groups++
  const r = await base()
  const mo = await model(r)
  mo.assess('t001'); mo.assess('t002')
  const dr = () => typeof mo.drift === 'function' ? mo.drift() : ['(no drift check)']
  const keys = [...mo.files.keys()]
  check(keys.includes('materials/m003/converted.md#frontmatter') && keys.includes('materials/') && keys.includes('truths/'), 'the frontmatter of every material read for corrections, the material list and the card list are recorded', keys)
  check(!keys.includes('materials/m003/converted.md'), 'an uncited material\'s body is not read')
  check(dr().length === 0, 'nothing moved: no drift', dr())
  const m3 = join(r, 'materials', 'm003', 'converted.md')
  const m3b = readFileSync(m3, 'utf8')
  writeFileSync(m3, m3b + '\n본문에 한 줄을 더했다.\n')
  check(dr().length === 0, 'a body edit of an uncited material is not an input: no drift', dr())
  writeFileSync(m3, m3b.replace('status: converted', 'status: converted\ncorrects: [m001]'))
  check(dr().includes('materials/m003/converted.md#frontmatter'), 'a correction added to a material already read is named', dr())
  check((await model(r)).assess('t001').S.state === 'check', 'and a fresh model sees it: check')
  writeFileSync(m3, m3b)
  check(dr().length === 0, 'restored: no drift (the check is by bytes, not by time)', dr())
  mkdirSync(join(r, 'materials', 'm004'))
  writeFileSync(join(r, 'materials', 'm004', 'converted.md'), material('m004', '# 정정\n\n납기를 정정한다.\n', { corrects: '[m001 §납기]' }))
  check(dr().includes('materials/'), 'a new correcting material changes the material list', dr())
  check((await model(r)).assess('t001').S.state === 'check', 'which a fresh model reads as check')
  rmSync(join(r, 'materials', 'm004'), { recursive: true, force: true })
  check(dr().length === 0, 'removed again: no drift', dr())
  writeFileSync(join(r, 'truths', 't060.md'), card4('t060', { claim: '새 카드', source: 'm001' }))
  check(dr().includes('truths/'), 'a new card changes the card list', dr())
  unlinkSync(join(r, 'truths', 't060.md'))
  const cf = join(r, '.weavedoc-state', 'conflicts.json'); const cfb = readFileSync(cf)
  writeFileSync(cf, JSON.stringify({ version: 1, open: [{ id: 'c001', targets: ['t001'], candidates: [{ claim: '다른 값', source: 'm002' }], created: '2026-11-17' }] }, null, 2) + '\n')
  check(dr().includes('.weavedoc-state/conflicts.json'), 'the conflict ledger is an input', dr())
  writeFileSync(cf, cfb)
  writeFileSync(join(r, '.weavedoc-state', 'truth-apply.inflight.json'), '{}')
  check(dr().includes('.weavedoc-state/truth-apply.inflight.json'), 'a marker appearing is named', dr())
  unlinkSync(join(r, '.weavedoc-state', 'truth-apply.inflight.json'))
  const tm = await lib(r, 'truth-model.mjs')
  const e1 = join(r, 'truths', 'evidence', 't001.json')
  const ed = JSON.parse(readFileSync(e1, 'utf8')); ed.evidence[0].location = '§납기'; writeFileSync(e1, tm.serializeEvidence(ed))
  check(dr().includes('truths/evidence/t001.json'), 'a cited card\'s evidence is an input', dr())
  check(typeof tm.snapshotDrift === 'function' && JSON.stringify(tm.snapshotDrift(mo.m, new Map(mo.files))) === JSON.stringify(dr()), 'the same check runs over a stored snapshot (what P3 keeps)')
}

// ---- 12. a re-wrapped quote is placed by its WHOLE normalized range (Codex re-review F5) ------------------
// When a v3-sealed quote is not one exact substring (blank lines moved), its range is where the
// whitespace-normalized quote actually sits — never "the first line, then wherever its last line
// next appears", which can land inside the first line. Unplaceable or repeated: no anchor.
{
  groups++
  const tm = await lib(REPO, 'truth-model.mjs')
  const P = '# Contract\n\n## Delivery\n\nPayment due within 30 days.\n\n## Payment\n\n30 days.\n'
  const QP = 'Payment due within 30 days.\n## Payment\n30 days.'
  const bufP = Buffer.from(material('m001', P), 'utf8')
  check(tm.quoteSeal(bufP.toString('latin1').slice(bufP.toString('latin1').indexOf('# Contract')), QP).ok, 'the re-wrapped quote is a sound v3 seal (blank lines only removed)')
  check(tm.anchorOf(bufP, QP) === null, 'its last line also occurs inside its first: the range is the normalized one, across the heading — no anchor', tm.anchorOf(bufP, QP))
  const W = '# Contract\n\n## Delivery\n\nDelivery is seven\ndays from the order.\n\n## Payment\n\nPayment is thirty days.\n'
  const QW = 'Delivery is seven\n\ndays from the order.'
  const bufW = Buffer.from(material('m002', W), 'utf8')
  check(JSON.stringify(tm.anchorOf(bufW, QW)) === JSON.stringify({ path: ['Contract', 'Delivery'], occ: 1 }), 'a quote whose whitespace moved inside ONE section keeps that section', tm.anchorOf(bufW, QW))
  const R = '# Contract\n\n## Delivery\n\nDue in\nten days.\n\n## Payment\n\nDue in\nten days.\n'
  const bufR = Buffer.from(material('m003', R), 'utf8')
  const QR = 'Due in\n\nten days.'
  check(tm.anchorOf(bufR, QR) === null, 'the same normalized quote under two sections, no line to choose by: no anchor')
  const lineR = material('m003', R).split('\n').lastIndexOf('Due in') + 1
  check(JSON.stringify(tm.anchorOf(bufR, QR, lineR)?.path) === JSON.stringify(['Contract', 'Payment']), 'a line chooses the occurrence that starts there', tm.anchorOf(bufR, QR, lineR))
  const COR = { body: '# Correction\n\nPayment within 14 days.\n', extra: { corrects: '[m001 §Payment]' } }
  const r = await makeMine4({
    mats: { m001: { body: P }, m002: { body: W }, m009: COR },
    cards: { t001: { claim: 'Payment within 30 days', source: 'm001' }, t002: { claim: 'Delivery is seven days from the order', source: 'm002' } },
    ev: { t001: [{ material: 'm001', quote: QP }], t002: [{ material: 'm002', quote: QW }] }
  })
  const mo = await model(r)
  check(mo.assess('t001').primary.anchor === null && mo.assess('t001').S.state === 'check' && !mo.eligible('t001', 'delegated').ok, 'the later-section correction reaches the re-wrapped quote — check, not eligible', mo.assess('t001').S)
  check(mo.assess('t002').S.state === 'ok', 'a single-section re-wrapped quote under no correction stays ok', mo.assess('t002').S)
}

if (failed.length) { console.log(failed.join('\n---\n')); console.log(`FAILED ${failed.length}`); process.exit(1) }
console.log(`truth-model-properties: groups=${groups} cases=${cases}`)
