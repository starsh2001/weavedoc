// What "mapped" and "answerable" mean, and what the skills say about it. 0.12.0: on schema 4
// a material's own lines answer nothing — `answer_basis: fragments` grants no answer right, and a
// material no card cites and no coverage record names is map's work like any other. 0.11 pinned the
// opposite on v3 mines (fragments answering, an uncarded fragments material "not owed work"); the same
// counters are pinned here on what they mean now:
//   1 census and status keep the answer basis and the extraction mode as two counts — and on schema 4
//     an uncarded fragments material is unmapped work, a fact answers only as a card
//   2 a mine with no fragments material carries no answer-basis line
//   3 selected and full coverage are counted apart, whatever the answer basis says
//   4 the shipped texts carry the contract (both harnesses, one wording)
//   5 a conversational correction goes through the correction review, never a displacement (text;
//     displace itself refuses on schema 4)
// 0.11's group on the context a FRAGMENT answer had to carry (speaker, machine-note, plan stage,
// research labels) left with fragment answers; a fact's own labels and meaning fields are pinned in
// current-truth-properties. Black-box on throwaway schema-4 mines (tests/v4-fixture.mjs). Totals pinned
// by the regress meta case.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { REPO, makeMine, tmpFile, wd } from './v4-fixture.mjs'

let cases = 0; let groups = 0
const failed = []
const check = (cond, msg, input = '') => {
  cases++
  if (process.env.WD_PROP_COLLECT && !cond) { failed.push(`${msg}\n  INPUT=${JSON.stringify(input).slice(0, 600)}`); return }
  assert.ok(cond, `${msg}\nINPUT=${typeof input === 'string' ? input : JSON.stringify(input).slice(0, 2000)}`)
}
const search = (root, ...q) => JSON.parse(wd(root, 'search', '--json', ...q).stdout)
const FB = { answer_basis: 'fragments' }

// group 1 — census and status: two counts, and on schema 4 no answer right for material lines.
{
  groups++
  const root = makeMine({
    m001: { body: '# 옛 자료\n\n착수는 3월이다.\n' },
    m002: { body: '# 새 자료\n\n준공은 9월이다.\n', extra: FB },
    m003: { body: '# 새 자료 2\n\n하자보수는 2년이다.\n\n대금은 3회 나누어 준다.\n', extra: FB },
    m004: { body: '# 옛 자료 2\n\n검사는 10일 안에 한다.\n' }
  }, {
    t001: { claim: '하자보수는 2년이다', source: 'm003', quote: '하자보수는 2년이다.' },
    t002: { claim: '검사는 10일 안에 한다', source: 'm004', quote: '검사는 10일 안에 한다.' }
  }, { coverage: '## m003\n- mode: selected\n- §새 자료 2 하자보수 → t001\n\n## m004\n- §옛 자료 2 → t002\n' })
  const c = wd(root, 'census').out
  check(/answer basis {2}2 fragments · 2 truths-only {2}of 4 live material\(s\)/.test(c), 'census still counts the declared answer bases', c)
  check(/coverage {2}1 full · 1 selected/.test(c), 'census counts full and selected coverage apart', c)
  check(/→ unmapped: m001 m002 —/.test(c) && !/answerable from fragments/.test(c), 'an uncarded fragments material is unmapped work like any other — never "answerable, not owed"', c)
  const s = wd(root, 'status').out
  check(/map +2 material\(s\) with no coverage record and no card: m001 m002/.test(s), 'status offers map for both unmapped materials', s)
  check(/answer basis: 2 material\(s\) declare answer_basis: fragments — on schema 4 a material's own lines answer nothing/.test(s), 'status says the declaration grants no answer', s)
  check(wd(root, 'validate').rc === 0, 'the mixed mine validates', wd(root, 'validate').out)
  const p = search(root, '하자보수')
  check(p.facts.length === 1 && p.facts[0].id === 't001' && !('fragments' in p), 'the selected-carded fact answers — as the card', p)
  check(search(root, '준공').facts.length === 0 && search(root, '준공').none_found === true, 'the uncarded fragments material answers nothing (found nothing, not proof of absence)', '')
}

// group 2 — a mine with no fragments material carries no answer-basis line.
{
  groups++
  const root = makeMine({ m001: { body: '# a\n\n값은 1이다.\n' } }, { t001: { claim: '값은 1이다', source: 'm001', quote: '값은 1이다.' } }, { coverage: '## m001\n- §a → t001\n' })
  const c = wd(root, 'census').out
  check(!c.includes('answer basis') && !c.includes('answerable'), 'census of a truths-only mine carries no answer-basis line', c)
  check(!wd(root, 'status').out.includes('answer basis'), 'status of a truths-only mine carries no answer-basis line', '')
  const empty = makeMine({ m001: { body: '# a\n\n값은 1이다.\n', extra: FB } })
  const ce = wd(empty, 'census').out
  check(ce.includes('census: no truths yet') && /answer basis {2}1 fragments/.test(ce) && /→ unmapped: m001/.test(ce), 'a zero-card fragments mine is unmapped work, not an answerable mine', ce)
  const p = search(empty, '값')
  check(p.ok && p.facts.length === 0 && p.none_found === true, 'with zero cards nothing answers', p)
  check(/map +1 material/.test(wd(empty, 'status').out), 'status sends a zero-card fragments mine to map', wd(empty, 'status').out)
}

// group 3 — selected and full coverage are counted apart, whatever the answer basis says.
{
  groups++
  const root = makeMine({ m001: { body: '# a\n\n값은 1이다.\n\n다른 값은 2이다.\n' }, m002: { body: '# b\n\n값은 3이다.\n', extra: FB } },
    { t001: { claim: '값은 1이다', source: 'm001', quote: '값은 1이다.' }, t002: { claim: '값은 3이다', source: 'm002', quote: '값은 3이다.' } },
    { coverage: '## m001\n- mode: selected\n- §a 값 → t001\n\n## m002\n- mode: full\n- §b → t002\n' })
  const p = search(root, '값')
  check(p.facts.map(f => f.id).sort().join() === 't001,t002' && !JSON.stringify(p).includes('다른 값은 2'), 'the cards answer; the uncarded line of a selected section does not', p)
  const c = wd(root, 'census').out
  check(/coverage {2}1 full · 1 selected/.test(c) && /1 fragments · 1 truths-only/.test(c), 'the two axes are counted independently', c)
}

// group 4 — the shipped texts carry the contract (both harnesses, one wording).
{
  groups++
  const read = p => readFileSync(join(REPO, p), 'utf8')
  for (const s of ['ask', 'gather', 'map', 'gaps']) check(read(`.claude/skills/weavedoc-${s}/SKILL.md`) === read(`.agents/skills/weavedoc-${s}/SKILL.md`), `weavedoc-${s} is one text in both harnesses`, '')
  const ask = read('.claude/skills/weavedoc-ask/SKILL.md')
  check(ask.includes('search --json') && ask.includes('protocol 2') && !ask.includes('may_answer') && ask.includes('이번 검색에서 현재 사실을 찾지 못했습니다'), 'ask looks up current facts with search (protocol 2), never a fragment, says a miss as a miss', '')
  check(/never `search --prepare`/.test(ask), 'ask never fills the embedding cache', '')
  const gather = read('.claude/skills/weavedoc-gather/SKILL.md')
  check(gather.includes('**no `answer_basis` line**') && gather.includes('gather never writes `truths/coverage.md`'), 'gather writes no answer_basis on schema 4 (a material answers nothing), and never coverage', '')
  const map = read('.claude/skills/weavedoc-map/SKILL.md')
  check(map.includes('a selected section is never reported as the material being mapped in full') && map.includes('- mode: selected') && map.includes('truth apply'), 'map has the selected mode, never reported as full, and writes through truth apply', '')
  const fmts = read('.weavedoc/FORMATS.md')
  check(fmts.includes('never a material line, an evidence quote or a past value') && fmts.includes('**current facts only**'), 'the output contract grounds answers and documents on current facts only', '')
  check(read('.weavedoc/READ.md').includes('Look up with `search` and `list`'), 'READ names search and list as the lookups', '')
  check(!/^answer_basis:/m.test(read('.weavedoc/templates/material.md')), 'the material template carries no answer_basis (a schema-3 field; on schema 4 a material answers nothing on its own)', '')
}

// group 5 — a conversational correction goes through the correction review, never a displacement.
{
  groups++
  const read = p => readFileSync(join(REPO, p), 'utf8')
  for (const h of ['.claude', '.agents']) {
    const g = read(`${h}/skills/weavedoc-gather/SKILL.md`); const mp = read(`${h}/skills/weavedoc-map/SKILL.md`)
    check(g.includes('**A user correction names what it corrects.**') && g.includes('a guessed narrow section is not'), `${h} gather names what a user correction corrects, never guessing a narrow section`, '')
    check(mp.includes('## Correction review — one correcting material, every fact it reaches') && mp.includes('**nothing is ever approved in bulk**'), `${h} map reviews the correction fact by fact, never in bulk`, '')
  }
  const root = makeMine({ m001: { body: '# 메일\n\n## 4월 6일\n\n- 운영자 교육은 2회 실시한다.\n' } }, { t001: { claim: '운영자 교육은 2회 실시한다', source: 'm001', quote: '- 운영자 교육은 2회 실시한다.' } })
  const d = wd(root, 'displace', tmpFile(root, 'd.jsonl', JSON.stringify({ material: 'm001', location: '§4월 6일', quote: '- 운영자 교육은 2회 실시한다.', issue: '교육 횟수 정정(대화)', said: '3회로 늘리기로 했습니다' }) + '\n'))
  check(d.rc === 2 && /not available on a schema-4 mine/.test(d.out), 'displace refuses on schema 4 — the correction review is the path', d.out)
}

if (failed.length) { for (const f of failed) console.log(`FAIL ${f}`); process.exitCode = 1 }
console.log(`rag-mode-properties: groups=${groups} cases=${cases}`)
