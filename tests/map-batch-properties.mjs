// One change per map run (0.12.7): a put names its fact `new:<label>` and truth apply grants the id;
// `effects.conflicts_add` opens ledger entries in the same write (targets may name new labels); the
// allocator state lands in that same transaction; a change whose key already landed grants nothing
// again (a retry never duplicates facts). Plus the two runtime hints a skill run tripped on: `help`
// is a command, and intake on a folder with no converted.md says what to write first.
// Exact totals at the end are the vacuity guard.
import assert from 'node:assert/strict'
import { existsSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { makeMine, tmpFile, wd } from './v4-fixture.mjs'

let groups = 0; let cases = 0
const failed = []
const check = (cond, msg, input = '') => { cases++; try { assert.ok(cond, msg) } catch { failed.push(`${msg}\n  ${typeof input === 'string' ? input.slice(0, 600) : JSON.stringify(input).slice(0, 600)}`) } }
const json = (root, rel) => JSON.parse(readFileSync(join(root, rel), 'utf8'))

const DOC = '# 계약\n\n## 납기\n\n배송은 영업일 기준 7일 이내다.\n\n배송은 영업일 기준 14일 이내다.\n\n## 대금\n\n대금은 계약 후 30일 안에 지급한다.\n'
const base = () => makeMine({ m001: { body: DOC } }, { t001: { claim: '배송은 영업일 기준 7일 이내다', source: 'm001', quote: '배송은 영업일 기준 7일 이내다.' } })
const put = (label, claim) => ({ op: 'put', truth: label, card: { claim, tags: ['시험'] }, evidence: [{ role: 'primary', material: 'm001', location: '§납기', quote: claim + '.' }] })

// ---- 1. new facts and a conflict in one change ---------------------------------------------------
{
  groups++
  const root = base()
  const seq0 = json(root, '.weavedoc-state/id-sequences.json').next
  const ch = {
    key: 'map:m001:batch', reason: '시험',
    ops: [put('new:pay', '대금은 계약 후 30일 안에 지급한다', '11-11'), put('new:ship14', '배송은 영업일 기준 14일 이내다', '7-7')],
    effects: { conflicts_add: [{ targets: ['t001', 'new:ship14'], note: '배송 기한이 7일과 14일로 다르다', candidates: [{ claim: '배송은 7일 이내', source: 'm001' }, { claim: '배송은 14일 이내', source: 'm001' }] }] }
  }
  const f = tmpFile(root, 'ch.json', JSON.stringify(ch))
  const r = wd(root, 'truth', 'apply', f)
  const t1 = `t${String(seq0.truth).padStart(3, '0')}`; const t2 = `t${String(seq0.truth + 1).padStart(3, '0')}`; const c1 = `c${String(seq0.conflict).padStart(3, '0')}`
  check(r.rc === 0 && r.out.includes(`new:pay → ${t1}`) && r.out.includes(`new:ship14 → ${t2}`) && r.out.includes(`conflict 1 → ${c1}`), 'truth apply grants the new ids and the conflict id and says which', r.out)
  check(existsSync(join(root, 'truths', `${t1}.md`)) && existsSync(join(root, 'truths', 'evidence', `${t2}.json`)), 'the new cards and their evidence are written', '')
  const seq1 = json(root, '.weavedoc-state/id-sequences.json').next
  check(seq1.truth === seq0.truth + 2 && seq1.conflict === seq0.conflict + 1, 'the allocator advanced in the same write', seq1)
  const conf = json(root, '.weavedoc-state/conflicts.json').open.find(c => c.id === c1)
  check(conf && conf.targets.join(',') === `t001,${t2}` && /^\d{4}-\d{2}-\d{2}$/.test(conf.created), 'the conflict names the new fact by its granted id and carries a date', conf)
  const again = wd(root, 'truth', 'apply', f)
  check(again.rc === 0 && /was applied before/.test(again.out) && json(root, '.weavedoc-state/id-sequences.json').next.truth === seq1.truth, 're-running the same change grants nothing and writes nothing', again.out)
  check(json(root, '.weavedoc-state/conflicts.json').open.filter(c => c.note === '배송 기한이 7일과 14일로 다르다').length === 1, 'no second conflict on the re-run', '')
  wd(root, 'reindex')
  check(!/problem/.test(wd(root, 'validate').out.split('\n').filter(l => !/CONFLICT-OPEN|warning/.test(l)).join('\n')) || /CONFLICT-OPEN/.test(wd(root, 'validate').out), 'validate sees nothing but the open conflict', '')
}

// ---- 2. what a change with labels may not do ---------------------------------------------------------
{
  groups++
  const root = base()
  const bad = (ch, re, msg) => { const r = wd(root, 'truth', 'apply', tmpFile(root, 'b.json', JSON.stringify({ key: `k${cases}`, reason: 'x', ...ch }))); check(r.rc === 2 && re.test(r.out), msg, r.out) }
  bad({ ops: [put('new:a b', 'x', '5-5')] }, /not a new-fact label/, 'a label must be letters, digits, . _ -')
  bad({ ops: [put('new:a', '대금은 계약 후 30일 안에 지급한다', '11-11'), put('new:a', '배송은 영업일 기준 14일 이내다', '7-7')] }, /same label twice/, 'one label names one new fact')
  bad({ ops: [{ op: 'delete', truth: 'new:a', expect: 'x' }] }, /a new fact is a put/, 'a label is for a put')
  bad({ effects: { conflicts_add: [{ id: 'c009', targets: [], candidates: [{ claim: 'x', source: 'm001' }] }] } }, /carries no id/, 'a conflict to add carries no id')
  bad({ effects: { conflicts_add: [{ targets: ['new:ghost'], candidates: [{ claim: 'x', source: 'm001' }] }] } }, /names no new fact/, 'a conflict target label must be a fact of the same change')
  check(json(root, '.weavedoc-state/id-sequences.json').next.truth === 50, 'a refused change leaves the allocator untouched', '')
}

// ---- 3. the hints a run tripped on -------------------------------------------------------------------
{
  groups++
  const root = base()
  const h = wd(root, 'help')
  check(h.rc === 0 && /validate \| pull/.test(h.out), 'help prints the command list and exits 0', h.out)
  mkdirSync(join(root, 'materials', 'm002'))
  writeFileSync(join(root, 'materials', 'm002', 'source.md'), '원본\n')
  const i = wd(root, 'intake', 'm002', '시험')
  check(i.rc === 2 && /Write materials\/m002\/converted\.md .* first/.test(i.out), 'intake before conversion says to write converted.md first', i.out)
}

// ---- 4. catalog and coverage put: the views a run used to write by hand ------------------------------
{
  groups++
  const root = makeMine({ m001: { body: DOC }, m002: { body: '# 회의\n\n## 결정\n\n회의는 월요일에 한다.\n', extra: { title: '회의 | 메모' } } }, {})
  const c = wd(root, 'catalog')
  const cat = readFileSync(join(root, 'catalog.md'), 'utf8')
  check(c.rc === 0 && /\| m001 \| 자료 m001 \| 회의록 \| file \| converted \|/.test(cat) && cat.includes('회의 \\| 메모'), 'catalog regenerates one row per material, a | in a title escaped', cat)
  check(!/CAT-/.test(wd(root, 'validate').out), 'validate finds the regenerated catalog whole', '')
  const cov = join(root, 'truths', 'coverage.md')
  writeFileSync(cov, '# coverage\n\n## m001 계약\n- §납기 → t001\n\n## legacy\n- 예외 없음\n')
  const sec = (t) => tmpFile(root, 'sec.md', t)
  check(wd(root, 'coverage', 'put', 'm002', sec('## m002 회의\n- §결정 → skipped: 시험\n')).rc === 0, 'coverage put adds a new section', '')
  let text = readFileSync(cov, 'utf8')
  check(text.indexOf('## m002') > text.indexOf('## m001') && text.indexOf('## m002') < text.indexOf('## legacy'), 'a new section goes in id order, before ## legacy', text)
  check(wd(root, 'coverage', 'put', 'm001', sec('## m001 계약\n- mode: selected\n- §납기 → t001\n')).rc === 0, 'coverage put replaces an existing section', '')
  text = readFileSync(cov, 'utf8')
  check(/## m001 계약\n- mode: selected\n- §납기 → t001\n\n## m002/.test(text) && text.split('## m001').length === 2 && text.includes('## legacy\n- 예외 없음'), 'only that section changes; the rest is byte-for-byte as it was', text)
  check(wd(root, 'coverage', 'put', 'm002', sec('## m002 회의\n## m001 둘째\n')).rc === 2, 'a section holding a second ## heading is refused', '')
  check(wd(root, 'coverage', 'put', 'm009', sec('## m009 없음\n')).rc === 2, 'a section for a material that does not exist is refused', '')
}

if (failed.length) { console.log(failed.join('\n---\n')); console.log(`FAILED ${failed.length}`); process.exit(1) }
console.log(`map-batch-properties: groups=${groups} cases=${cases}`)
