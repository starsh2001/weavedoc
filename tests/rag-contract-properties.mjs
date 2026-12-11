// Fragment addresses and the rulings' file contract. 0.12.0: on schema 4 a material's own
// lines answer nothing — no fragment answers, so no ruling displaces one, and `displace` refuses. What
// stays is pinned here:
//   1–2 the cutter and the address resolver — pure functions the runtime still uses (anchors, the
//       migration's reading of a v3 mine's [displaced] lines), checked directly
//   3   coverage mode is validated on its own axis; answer_basis is a schema-3 field with no answer right
//   4   a not-run verify.md (round 0, no date) is still validated by its own rule
//   5   the retired path is refused, not kept: displace (rulings, releases, conflict-bound) refuses on
//       schema 4 and writes nothing; a conflict removal is one truth apply in the change log
//   6   adjudicate's ask builds its entry from the cards' evidence and the uncarded line, both sides whole
// The black-box groups 0.11 ran on v3 fragments-basis mines (displace lines, releases, the conflict
// remove guard for fragments-basis candidates, corroboration settling a candidate) left with the public
// path they pinned; FORMATS "Schema 4" and tests/README say what replaced each. Throwaway schema-4 mines
// (tests/v4-fixture.mjs); exact totals at the end are the vacuity guard (the regress meta case pins them).
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { cutFragments, resolveAddress, spanOf, sliceSpan, uncoveredLines, FRAG_CAP } from '../.weavedoc/bin/lib/fragments.mjs'
import { makeMine, today, tmpFile, verifyMd, wd } from './v4-fixture.mjs'

let cases = 0; let groups = 0
const failed = []
const check = (cond, msg, input = '') => {
  cases++
  if (process.env.WD_PROP_COLLECT && !cond) { failed.push(`${msg}\n  INPUT=${JSON.stringify(input).slice(0, 600)}`); return }
  assert.ok(cond, `${msg}\nINPUT=${typeof input === 'string' ? input : JSON.stringify(input)}`)
}
const jsonl = (root, name, objs) => tmpFile(root, name, objs.map(o => JSON.stringify(o)).join('\n') + '\n')
const vmd = root => { try { return readFileSync(join(root, 'truths', 'verify.md'), 'utf8') } catch (e) { return e.code } }
const validateCodes = root => { const r = wd(root, 'validate'); return { rc: r.rc, codes: [...r.out.matchAll(/\[([A-Z][A-Z0-9-]+)\]/g)].map(x => x[1]), out: r.out } }

const DOC = '# 회의록\n\n## 1. 개요\n\n회의는 3월에 열렸다.\n\n## 2. 납기\n\n| 항목 | 값 |\n|---|---|\n| 납기 | 2026-09-30 |\n| 지체상금 | 1일 0.05% |\n\n배터리 교체 주기는 6개월이다.\n\n## 3. 기타\n\n같은 문장이다.\n\n같은 문장이다.\n\n> [machine-note] 기계가 붙인 메모\n'

// group 1 — the cutter: structure, coverage, CRLF and UTF-8, caps, kinds.
{
  groups++
  const c = cutFragments(DOC, 'm001')
  check(uncoveredLines(c).length === 0, 'every line is a fragment, a context row, a heading, a blank or a comment', uncoveredLines(c))
  const rows = c.fragments.filter(f => f.kind === 'table-row')
  check(rows.length === 2 && rows.every(r => r.ctx === '| 항목 | 값 |\n|---|---|'), 'a table row is one fragment carrying its header rows as context', rows)
  check(rows.every(r => !r.quote.includes('항목')), 'the header is context, never part of the quote', rows)
  const same = c.fragments.filter(f => f.quote === '같은 문장이다.')
  check(same.length === 2 && same[0].occ === 1 && same[1].occ === 2 && same[0].fhash === same[1].fhash, 'a repeated sentence under one path is two fragments told apart by occ', same)
  check(same[0].path.join('>') === '회의록>3. 기타', 'the path is the heading names', same[0].path)
  const note = c.fragments.find(f => f.kind === 'machine-note')
  check(note && note.evidence === false, 'a machine-note block is its own fragment and never evidence', note)
  const crlf = cutFragments(DOC.replace(/\n/g, '\r\n'), 'm001')
  check(JSON.stringify(crlf.fragments.map(f => [f.fhash, f.lines, f.occ])) === JSON.stringify(c.fragments.map(f => [f.fhash, f.lines, f.occ])), 'CRLF and LF cut into identical fragments', '')
  check(cutFragments(Buffer.from(DOC, 'utf8'), 'm001').fragments.every((f, i) => f.quote === c.fragments[i].quote), 'a Buffer and a string give the same UTF-8 quotes', '')
  const long = '# 긴 절\n\n' + Array.from({ length: 60 }, (_, i) => `한국어 긴 문장 ${i}번째 줄입니다 — 줄 경계에서만 잘립니다.`).join('\n') + '\n'
  const lc = cutFragments(long, 'm009')
  check(lc.fragments.length > 1 && lc.fragments.every(f => Buffer.byteLength(f.quote) <= FRAG_CAP), 'a paragraph over the cap is cut, each piece within it', lc.fragments.map(f => Buffer.byteLength(f.quote)))
  check(lc.fragments.map(f => f.quote).join('\n') === long.split('\n').slice(2, 62).join('\n'), 'the pieces rejoin to the paragraph byte for byte — cut only at line boundaries', '')
  const fenced = cutFragments('# a\n\n```\nx\n\n## not a heading\n```\n', 'm1')
  check(fenced.fragments.length === 1 && fenced.fragments[0].kind === 'code' && fenced.fragments[0].path.join('>') === 'a', 'a fence is one fragment and a heading inside it is not structure', fenced.fragments)
  check(cutFragments('# a\n\n값 [기계 제안값] 158cm\n', 'm1').fragments[0].machineProposed === true, 'a [기계 제안값] mark is flagged on its fragment', '')
}

// group 2 — addresses: a revision change never re-binds silently.
{
  groups++
  const base = { rev: 'a'.repeat(64), fragments: cutFragments(DOC, 'm001').fragments }
  const f = base.fragments.find(x => x.quote.startsWith('배터리'))
  const addr = { rev: base.rev, pathKey: f.pathKey, occ: f.occ, fhash: f.fhash }
  check(resolveAddress(addr, base).state === 'exact', 'same revision resolves exactly', '')
  const shifted = { rev: 'b'.repeat(64), fragments: cutFragments(DOC.replace('## 1. 개요\n\n', '## 1. 개요\n\n앞에 끼운 문단.\n\n'), 'm001').fragments }
  const r = resolveAddress(addr, shifted)
  check(r.state === 'moved' && r.fragment.lines[0] !== f.lines[0], 'an insertion above moves the fragment: reported moved, never exact', r)
  const edited = { rev: 'c'.repeat(64), fragments: cutFragments(DOC.replace('6개월', '12개월'), 'm001').fragments }
  check(resolveAddress(addr, edited).state === 'gone', 'an edited fragment is gone, not re-bound to its new words', '')
  const dupe = { rev: 'd'.repeat(64), fragments: cutFragments(DOC.replace('배터리 교체 주기는 6개월이다.\n', '배터리 교체 주기는 6개월이다.\n\n배터리 교체 주기는 6개월이다.\n'), 'm001').fragments }
  check(resolveAddress(addr, dupe).state === 'ambiguous', 'two identical fragments under the path: ambiguous, nothing chosen', '')
  const otherPath = { rev: 'e'.repeat(64), fragments: cutFragments(DOC.replace('## 2. 납기', '## 2. 일정'), 'm001').fragments }
  check(resolveAddress(addr, otherPath).state === 'gone', 'the same words under another heading are another fragment', '')
  const sp = spanOf('| 납기 | 2026-09-30 |', '납기 |  2026-09-30')
  check(sp !== null && sliceSpan('| 납기 | 2026-09-30 |', sp) === '납기 | 2026-09-30', 'a quote is located in the seal domain and sliced back as exact bytes', sp)
  check(spanOf('abc', 'abd') === null, 'absent words have no span', '')
}

// group 3 — coverage mode is validated on its own axis; answer_basis grants no answer.
{
  groups++
  const root = makeMine({ m001: { body: DOC }, m002: { body: DOC, extra: { answer_basis: 'fragments' } } },
    { t001: { claim: '배터리 교체 주기는 6개월이다', source: 'm001', quote: '배터리 교체 주기는 6개월이다.', tags: ['배터리'] } })
  writeFileSync(join(root, 'truths', 'coverage.md'), '## m001\n- mode: selected\n- §2 납기 — skipped: 시험\n\n## m002\n- mode: full\n- mode: selected\n')
  const v2 = validateCodes(root)
  check(v2.codes.filter(c => c === 'COVERAGE-MODE').length === 1 && v2.out.includes('carries 2 mode lines'), 'two mode lines in one section are refused', v2.out)
  writeFileSync(join(root, 'truths', 'coverage.md'), '## m001\n- mode: partial\n')
  check(validateCodes(root).codes.includes('COVERAGE-MODE'), 'an unknown mode word is refused', '')
  writeFileSync(join(root, 'truths', 'coverage.md'), '## m001\n- mode: selected\n- §2 배터리 → t001\n- skipped: §1 — 시험\n')
  const v3 = validateCodes(root)
  check(!v3.codes.includes('COVERAGE-MODE') && v3.rc === 0, 'a selected section validates', v3.out)
  const s = JSON.parse(wd(root, 'search', '--json', '배터리').stdout)
  check(s.facts.length === 1 && s.facts[0].id === 't001' && !('fragments' in s), 'a material declaring answer_basis: fragments answers nothing on schema 4 — only the card does', s)
  const e = JSON.parse(wd(root, 'effects', '--json').stdout)
  check(e.ok && e.affected.length === 0 && /not used on schema 4/.test(e.displacements), 'effects reads a mine with no correction or retraction as nothing out of force; displacements have no role', e)
}

// group 4 — a not-run verify.md (a ruling before any verify) is validated by its own rule.
{
  groups++
  const root = makeMine({ m001: { body: DOC } }, { t001: { claim: '회의는 3월에 열렸다', source: 'm001', quote: '회의는 3월에 열렸다.' } })
  const t = '---\nstatus: not-run\nround: 0\nverified_at:\n---\n\n## Verified units\n\n## Human queue\n- (없음)\n\n## Adjudications\n'
  writeFileSync(join(root, 'truths', 'verify.md'), t)
  const v = validateCodes(root)
  check(v.rc === 0 && !v.codes.includes('DATE-INVALID') && !v.codes.includes('FM-MISSING'), 'a not-run file validates without inventing a date', v.out)
  check(!wd(root, 'status').out.includes('verified'), 'status claims no verification for a not-run file', '')
  writeFileSync(join(root, 'truths', 'verify.md'), t.replace('round: 0', 'round: 1'))
  check(validateCodes(root).codes.includes('VERIFY-NOTRUN'), 'not-run with a round is refused', '')
  writeFileSync(join(root, 'truths', 'verify.md'), t.replace('verified_at:\n', `verified_at: ${today}\n`))
  check(validateCodes(root).codes.includes('VERIFY-NOTRUN'), 'not-run with a date is refused', '')
  writeFileSync(join(root, 'truths', 'verify.md'), t.replace('status: not-run', 'status: passed'))
  const vp = validateCodes(root)
  check(vp.codes.includes('FM-MISSING') || vp.codes.includes('DATE-INVALID'), 'a passed file keeps the old requirement: a real verified_at', vp.out)
}

// group 5 — the retired path is refused, not kept.
{
  groups++
  const root = makeMine({ m001: { body: DOC }, m002: { body: '# 정정\n\n배터리 교체 주기는 12개월이다.\n' } },
    { t001: { claim: '배터리 교체 주기는 6개월이다', source: 'm001', quote: '배터리 교체 주기는 6개월이다.', tags: ['배터리'] } })
  const rule = { material: 'm001', location: '§2', quote: '배터리 교체 주기는 6개월이다.', issue: '6개월 기각', said: '6개월은 틀렸어' }
  for (const [label, rows] of [['a ruling on a line', [rule]], ['a release', [{ release: '0123456789abcdef', issue: '해제', said: '풀어' }]], ['a conflict-bound displacement', [{ conflict: 'c001', candidate: 1, by: 't001', issue: 'x', said: 'y' }]]]) {
    const before = vmd(root)
    const r = wd(root, 'displace', jsonl(root, 'd', rows))
    check(r.rc === 2 && /not available on a schema-4 mine/.test(r.out) && vmd(root) === before, `displace (${label}) refuses on schema 4 and writes nothing`, r.out)
  }
  // a conflict removal is a ruling's effect: one truth apply, in the change log, under conflict:cNNN
  const e = tmpFile(root, 'e.json', JSON.stringify({ targets: ['t001'], candidates: [{ claim: '6개월', source: 'm001', location: '§2', quote: '배터리 교체 주기는 6개월이다.' }, { claim: '12개월', source: 'm002', location: '§정정', quote: '배터리 교체 주기는 12개월이다.' }], created: today, note: '교체 주기' }))
  check(wd(root, 'conflict', 'add', e).rc === 0, 'the conflict is recorded')
  const r = wd(root, 'conflict', 'remove', 'c001')
  const log = readFileSync(join(root, 'truths', 'history', 'changes.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l))
  const entry = log.find(x => x.key === 'conflict:c001')
  check(r.rc === 0 && entry && entry.effects.conflicts_remove.length === 1 && entry.effects.conflicts_remove[0].entry.candidates.length === 2, 'conflict remove is one truth apply: the removed entry kept whole in the change log', [r.out, entry])
}

// group 6 — adjudicate's ask builds its entry from the cards' evidence and the uncarded line.
{
  groups++
  const root = makeMine({ m001: { body: DOC }, m002: { body: '# 정정\n\n배터리 교체 주기는 12개월이다.\n' } },
    { t001: { claim: '배터리 교체 주기는 6개월이다', source: 'm001', location: '§2', quote: '배터리 교체 주기는 6개월이다.', tags: ['배터리'] } })
  writeFileSync(join(root, 'truths', 'verify.md'), verifyMd('', { status: 'in-progress' }))
  const a = wd(root, 'adjudicate', jsonl(root, 'v', [{ verdict: 'ask', cards: ['t001'], lines: [{ material: 'm002', location: '§정정', quote: '배터리 교체 주기는 12개월이다.' }], issue: '배터리 주기' }]))
  check(a.rc === 0, 'the ask lands', a.out)
  const open = JSON.parse(readFileSync(join(root, '.weavedoc-state', 'conflicts.json'), 'utf8')).open
  check(open.length === 1 && open[0].targets.includes('t001') && open[0].candidates.length === 2 && open[0].candidates[0].source === 'm001' && open[0].candidates[0].quote === '배터리 교체 주기는 6개월이다.' && open[0].candidates[0].location === '§2' && open[0].candidates[1].source === 'm002', 'card-vs-line asks hold both sides as candidates — the card side quoted from its evidence', open)
  const s = JSON.parse(wd(root, 'search', '--json', '배터리').stdout)
  check(s.facts.length === 0 && s.pending.some(r => r.id === 't001'), 'until the ruling the card is pending — never a fact', s)
}

if (failed.length) { for (const f of failed) console.log(`FAIL ${f}`); process.exitCode = 1 }
console.log(`rag-contract-properties: groups=${groups} cases=${cases}`)
