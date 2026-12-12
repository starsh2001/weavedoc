// `weavedoc search` and the optional embedding lane. 0.12.0: the mine is schema 4 and search
// is protocol 2 — current facts only (claim, tags, meaning fields, adopted full_text). 0.11 pinned these
// on protocol 1's fragment packet of a v3 mine; what that packet promised and the current reader keeps
// is pinned here again on facts, and what it no longer has is pinned as a refusal:
//   1 the lexical lane over current facts: short Korean terms, particles, abbreviations, phrases
//   2 the packet: protocol 2, lanes said, ranks are positions, no fragment path (--open/--audit refuse)
//   3 what may not answer: a fact a correction reaches, a fact grounded on a retracted material, a value
//     only a material line holds (an audit lead, never a fact), displace refused
//   4 open conflicts ride as references; a judged pair rides with its fact
//   5 read-only, and the snapshot race: retry once, refuse on the second change
//   6 the embedding lane: not configured, prepare, reuse, change, failure modes, cache integrity
//   7 the retrieval config stays outside every seal; capability is advertised
//   8 a verification row changed mid-read is re-read
//   9 real cosine for unnormalised vectors; a damaged cached vector is corrupt
// The embedding command is a FAKE written here — a deterministic "concept" embedder in plain Node — so
// the lane's contract is tested without a model and without sending anything anywhere. Exact totals at
// the end are the vacuity guard.
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { queryTerms } from '../.weavedoc/bin/lib/search.mjs'
import { LEDGER_HEADER, ledgerRow, lib, makeMine, material, tmpFile, today, unitOf, verifyMd, wd } from './v4-fixture.mjs'

let cases = 0; let groups = 0
const failed = []
const check = (cond, msg, input = '') => {
  cases++
  if (process.env.WD_PROP_COLLECT && !cond) { failed.push(`${msg}\n  INPUT=${JSON.stringify(input).slice(0, 600)}`); return }
  assert.ok(cond, `${msg}\nINPUT=${typeof input === 'string' ? input : JSON.stringify(input).slice(0, 2000)}`)
}
const search = (root, ...q) => { const r = wd(root, 'search', '--json', ...q); try { return JSON.parse(r.stdout) } catch { throw new Error(`search did not print JSON (rc ${r.rc}): ${r.out}`) } }
const treeDigest = dir => {
  const out = []
  const walk = d => { for (const n of readdirSync(d).sort()) { const p = join(d, n); if (n === '.weavedoc-cache' || n === '.weavedoc') continue; if (statSync(p).isDirectory()) walk(p); else out.push(`${p}:${readFileSync(p).toString('base64')}`) } }
  walk(dir)
  return out.join('\n')
}

const A = '# 계약\n\n## 2. 납기\n\n| 항목 | 값 |\n|---|---|\n| 납기 | 2026-09-30 |\n| SLA | 데이터 가용률 99.5% |\n\n## 3. 통신\n\n망 이중화는 LTE-M과 위성 회선으로 한다.\n\n배터리 교체 주기는 6개월이다.\n\n## 4. 점검\n\n점검은 매월 한다.\n'
const B = '# 회의록\n\n## 1. 결정\n\n현장 작업은 풍속 초속 14m 이상 예보 시 착수하지 아니한다.\n\n준공 보고는 매 분기 말에 한다.\n'
const CARDS = {
  t001: { claim: '납기는 2026-09-30이다', source: 'm001', quote: '| 납기 | 2026-09-30 |', tags: ['일정'] },
  t002: { claim: 'SLA는 데이터 가용률 99.5%이다', source: 'm001', quote: '| SLA | 데이터 가용률 99.5% |', tags: ['품질'] },
  t003: { claim: '망 이중화는 LTE-M과 위성 회선으로 한다', source: 'm001', quote: '망 이중화는 LTE-M과 위성 회선으로 한다.', tags: ['통신'] },
  t004: { claim: '배터리 교체 주기는 6개월이다', source: 'm001', quote: '배터리 교체 주기는 6개월이다.', tags: ['배터리'] },
  t005: { claim: '점검은 매월 한다', source: 'm001', quote: '점검은 매월 한다.', tags: ['점검'] },
  t006: { claim: '현장 작업은 풍속 초속 14m 이상 예보 시 착수하지 아니한다', source: 'm002', quote: '현장 작업은 풍속 초속 14m 이상 예보 시 착수하지 아니한다.', tags: ['안전'] },
  t007: { claim: '준공 보고는 매 분기 말에 한다', source: 'm002', quote: '준공 보고는 매 분기 말에 한다.', tags: ['보고'] }
}

// group 1 — the lexical lane over current facts.
{
  groups++
  const root = makeMine({ m001: { body: A }, m002: { body: B } }, CARDS)
  const top = p => p.facts[0]?.claim ?? ''
  check(top(search(root, '망')).includes('망 이중화'), 'a one-syllable Korean term finds its fact', '')
  check(top(search(root, '배터리를', '교체하는', '주기')).includes('배터리 교체 주기'), 'particle-bound query words still meet the stem (2-grams)', '')
  check(top(search(root, 'SLA')).includes('SLA'), 'an English abbreviation is matched', '')
  check(top(search(root, 'LTE-M')).includes('LTE-M'), 'a hyphenated abbreviation is matched as a phrase', '')
  const terms = queryTerms('LTE-M 회선')
  check(terms.some(t => t.t === 'lte-m 회선' && t.w === 2) && terms.some(t => t.t === 'lte'), 'a multi-word query keeps its words and adds itself as a phrase term', terms)
  const none = search(root, '태양광패널')
  check(none.ok && none.none_found === true && /not proof/.test(none.note), 'zero results is "found nothing", never proof of absence', none)
  check(wd(root, 'search', '태양광패널').out.includes('not proof the mine lacks it'), 'the human output says the same', '')
}

// group 2 — the packet: protocol 2; no fragment path.
{
  groups++
  const root = makeMine({ m001: { body: A }, m002: { body: B } }, CARDS)
  const p = search(root, '점검은 매월 한다')
  check(p.protocol === 2 && p.command === 'search' && p.ok === true && !('fragments' in p), 'protocol 2 — facts, no fragments', Object.keys(p))
  check(p.lanes.lexical.state === 'ran' && p.lanes.semantic.state === 'not-configured', 'the lanes that ran, and the one that did not, are said', p.lanes)
  const f = p.facts[0]
  check(f.id === 't005' && f.rank === 1 && Object.values(f.lanes).every(v => Number.isInteger(v)) && !('score' in f), 'a rank is a position; no score is printed as confidence', f)
  check(f.cite?.material === 'm001' && f.cite.location === '§' && !('quote' in f), 'a fact carries its citation, never its quote (the quote is an audit read)', f)
  const o = wd(root, 'search', '--open', 'm001:L10', '--json'); const au = wd(root, 'search', '--audit', '점검')
  check(o.rc === 2 && au.rc === 2, '--open and --audit (the fragment paths) refuse on schema 4', [o.out, au.out])
}

// group 3 — what may not answer.
{
  groups++
  const root = makeMine({
    m001: { body: A },
    m002: { body: '# 정정\n\n## 1. 정정\n\n배터리 교체 주기 6개월은 오기이며 12개월로 정정한다.\n', extra: { corrects: '[m001 §3]' } },
    m003: { body: '# 옛 자료\n\n배터리 교체 주기는 3개월이다.\n', extra: { answer_basis: 'fragments' } },
    m004: { body: '# 초안\n\n준공 보고는 매월 한다.\n' }
  }, { t004: CARDS.t004, t001: CARDS.t001, t008: { claim: '준공 보고는 매월 한다', source: 'm004', quote: '준공 보고는 매월 한다.', tags: ['보고'] } })
  const p = search(root, '배터리 교체 주기')
  check(!p.facts.some(f => f.id === 't004') && p.blocked.some(r => r.id === 't004' && r.category === 'uncurated'), 'a fact a correction reaches is a reference (uncurated), never a fact, until the correction is reviewed', p)
  check(p.facts.length === 0 && !JSON.stringify(p).includes('3개월'), 'a value only a material line holds (answer_basis or not) is no answer — not in the packet at all', p)
  const leads = JSON.parse(wd(root, 'search', '--sources', '--json', '3개월').stdout)
  check(leads.audit === true && leads.hits.some(h => h.material === 'm003' && h.label === 'cleanup lead — not a current fact'), 'search --sources finds it as a cleanup lead, labelled', leads)
  writeFileSync(join(root, 'materials', 'm004', 'converted.md'), material('m004', '# 초안\n\n준공 보고는 매월 한다.\n', { status: 'retracted' }))
  const q = search(root, '준공 보고')
  check(!q.facts.some(f => f.id === 't008') && q.blocked.some(r => r.id === 't008' && r.category === 'blocked'), 'a fact grounded on a retracted material is blocked', q)
  const d = wd(root, 'displace', tmpFile(root, 'd.jsonl', JSON.stringify({ material: 'm001', location: '§3', quote: '망 이중화는 LTE-M과 위성 회선으로 한다.', issue: 'x', said: 'y' }) + '\n'))
  check(d.rc === 2 && /schema-4/.test(d.out), 'displace refuses on schema 4 (a ruling is applied by truth apply)', d.out)
}

// group 4 — open conflicts ride as references; a judged pair rides with its fact.
{
  groups++
  const root = makeMine({ m001: { body: '# 일정\n\n착수는 3월 2일이다.\n' }, m002: { body: '# 일정\n\n착수는 3월 9일이다.\n\n준공은 9월이다.\n' } },
    { t001: { claim: '착수는 3월 2일이다', source: 'm001', quote: '착수는 3월 2일이다.' }, t002: { claim: '준공은 9월이다', source: 'm002', quote: '준공은 9월이다.' } })
  const e = tmpFile(root, 'e.json', JSON.stringify({ targets: ['t001'], candidates: [{ claim: '착수 3월 2일', source: 'm001', location: '§일정', quote: '착수는 3월 2일이다.' }, { claim: '착수 3월 9일', source: 'm002', location: '§일정', quote: '착수는 3월 9일이다.' }], created: today, note: '착수일' }))
  wd(root, 'conflict', 'add', e)
  const p = search(root, '착수')
  check(p.conflicts.length === 1 && p.conflicts[0].candidates === 2 && p.pending.some(r => r.id === 't001' && r.conflicts.includes('c001')), 'the open conflict is a reference with both sides counted, and its card is pending — never a winner', p)
  writeFileSync(join(root, 'truths', 'verify.md'), verifyMd(`- [record] t002 ↔ m002 §일정 — 두 날짜가 맞선다 (${today}, run 1)\n`, { status: 'in-progress' }))
  const q = search(root, '준공')
  check(q.facts.find(f => f.id === 't002')?.relations.some(r => r.verdict === 'record'), 'a judged pair rides with its fact', q.facts)
}

// group 5 — read-only, and the snapshot race.
{
  groups++
  const root = makeMine({ m001: { body: A }, m002: { body: B } }, CARDS)
  const before = treeDigest(root)
  search(root, '점검'); wd(root, 'search', '--sources', '점검'); wd(root, 'list', '--json')
  check(treeDigest(root) === before, 'search, search --sources and list write nothing in the mine', '')
  const { openMine } = await lib(root, 'mine.mjs')
  const { searchCurrent } = await lib(root, 'current-truth.mjs')
  const m = openMine(join(root, '.weavedoc', 'bin'), root)
  const f = join(root, 'materials', 'm001', 'converted.md')
  let n = 0
  const once = searchCurrent(m, '점검', {}, { afterRead: a => { if (a === 0) { n++; writeFileSync(f, readFileSync(f, 'utf8') + '\n추가 문단.\n') } } })
  check(once.ok && once.retried === 1 && n === 1, 'a change to an evidence material during the read is met with one re-read', { ok: once.ok, retried: once.retried })
  const always = searchCurrent(m, '점검', {}, { afterRead: () => writeFileSync(f, readFileSync(f, 'utf8') + 'x') })
  check(always.ok === false && always.error === 'mine-changed' && always.changed.includes('materials/m001/converted.md'), 'a second change is a refusal naming what moved, never a stitched packet', always)
  const st = join(root, '.weavedoc-state', 'conflicts.json')
  const cf = searchCurrent(m, '점검', {}, { afterRead: () => writeFileSync(st, readFileSync(st, 'utf8') + ' ') })
  check(cf.ok === false && cf.changed.includes('.weavedoc-state/conflicts.json'), 'the conflict ledger is part of the snapshot', cf.changed)
  const add = searchCurrent(m, '점검', {}, { afterRead: a => { mkdirSync(join(root, 'materials', `m01${a}`), { recursive: true }); writeFileSync(join(root, 'materials', `m01${a}`, 'converted.md'), material(`m01${a}`, '# 새\n\n점검.\n')) } })
  check(add.ok === false && add.changed.includes('materials/'), 'a material appearing mid-read is a change of the list', add.changed)
}

// group 6 — the embedding lane: not configured, prepare, reuse, change, failure modes.
{
  groups++
  const root = makeMine({ m001: { body: A }, m002: { body: B } }, CARDS)
  // A deterministic fake: 4 "concepts", a vector per text from which concept words it holds.
  const cjs = tmpFile(root, 'fake-embed.cjs', `
const mode = process.env.FAKE_MODE || ''
const C = [['풍속','악천후','바람','기상'], ['납기','준공','기한'], ['배터리','전지'], ['점검','정기']]
const lines = require('fs').readFileSync(0, 'utf8').split('\\n').filter(Boolean)
const out = []
for (const l of lines) {
  const { id, text } = JSON.parse(l)
  require('fs').appendFileSync(process.env.FAKE_LOG, text.split('\\n').join(' | ') + '\\n')
  const v = C.map(ws => ws.some(w => text.includes(w)) ? 1 : 0); v.push(0.1)
  const s = Math.sqrt(v.reduce((a, x) => a + x * x, 0)); const u = v.map(x => x / s)
  out.push(JSON.stringify({ id, model: mode === 'wrong-model' ? 'other' : 'fake-concepts', revision: 'r1', dim: 5, vector: mode === 'short-vector' ? u.slice(0, 4) : u }))
}
if (mode === 'truncate') out.pop()
if (mode === 'crash') process.exit(3)
process.stdout.write(out.join('\\n') + '\\n')
`)
  const log = tmpFile(root, 'embed.log', '')
  const cfg = { embed: { command: [process.execPath, cjs], model: 'fake-concepts', revision: 'r1', dim: 5, normalized: true, query_prefix: 'query: ', passage_prefix: 'passage: ' } }
  check(search(root, '악천후 일정').lanes.semantic.state === 'not-configured', 'without a config the lane says not-configured', '')
  check(wd(root, 'search', '--prepare').out.includes('no embedding command is configured'), 'prepare without a config does nothing and says so', '')
  writeFileSync(join(root, '.weavedoc-retrieval.json'), JSON.stringify(cfg))
  wd.env = { FAKE_LOG: log }
  const p1 = wd(root, 'search', '--prepare')
  check(p1.rc === 0 && /\b0 reused\b/.test(p1.out) && /\b7 embedded\b/.test(p1.out) && /7 current truth/.test(p1.out), 'the first prepare embeds every current fact\'s text', p1.out)
  const first = readFileSync(log, 'utf8').split('\n').filter(Boolean)
  check(first.length === 7 && first.every(l => l.startsWith('passage: ')), 'passage inputs carry the configured prefix — one per current text, nothing else', first.slice(0, 3))
  check(!first.some(l => l.includes('| 항목 | 값 |') || l.includes('# 계약')), 'no material line or heading is ever an input (the lane ranks what the lexical lane ranks)', first)
  check(existsSync(join(root, '.weavedoc-cache', '.gitignore')) && readFileSync(join(root, '.weavedoc-cache', '.gitignore'), 'utf8') === '*\n', 'the cache directory ignores itself for Git', '')
  const p2 = wd(root, 'search', '--prepare')
  check(/ 0 embedded/.test(p2.out), 'a second prepare re-embeds nothing', p2.out)
  const s = search(root, '악천후 기상')
  check(s.lanes.semantic.state === 'ran' && s.facts[0].id === 't006' && s.facts[0].lanes.semantic === 1 && s.facts[0].lanes.lexical === undefined, 'a fact found only by meaning is returned, the lane named', s.facts[0])
  writeFileSync(log, '')
  const tf = join(root, 'truths', 't007.md'); writeFileSync(tf, readFileSync(tf, 'utf8').replace('준공 보고는 매 분기 말에 한다', '준공 보고는 매 분기 말일에 한다'))
  check(search(root, '악천후 일정').lanes.semantic.state === 'incomplete', 'a changed fact leaves its text uncached: incomplete, said', '')
  const p3 = wd(root, 'search', '--prepare')
  const again = readFileSync(log, 'utf8').split('\n').filter(l => l.startsWith('passage: '))
  check(p3.rc === 0 && again.length === 1 && again[0].includes('말일에'), 'only the changed text is embedded again', again)
  // failure modes: nothing from a failed batch is cached
  const tf6 = join(root, 'truths', 't006.md'); writeFileSync(tf6, readFileSync(tf6, 'utf8').replace('착수하지 아니한다', '착수하지 아니하며 바람이 세면 쉰다'))
  const cacheCount = () => { let c = 0; const w = d => { for (const n of readdirSync(d)) { const q = join(d, n); if (statSync(q).isDirectory()) w(q); else if (n.endsWith('.json')) c++ } }; w(join(root, '.weavedoc-cache')); return c }
  const c0 = cacheCount()
  for (const mode of ['truncate', 'wrong-model', 'short-vector', 'crash']) {
    wd.env = { FAKE_LOG: log, FAKE_MODE: mode }
    const r = wd(root, 'search', '--prepare')
    check(r.rc === 1 && /stopped:/.test(r.out) && cacheCount() === c0, `a ${mode} answer fails the batch and caches nothing`, r.out)
    check(search(root, '바람').lanes.semantic.state === 'failed' || mode === 'truncate' || mode === 'short-vector' || mode === 'wrong-model', 'a failing command at query time fails the lane', '')
  }
  wd.env = { FAKE_LOG: log }
  check(wd(root, 'search', '--prepare').rc === 0 && search(root, '바람').lanes.semantic.state === 'ran', 'after the command is fixed, prepare completes and the lane runs', '')
  // a torn cache file is ignored and counted, never read as a vector
  const anyFile = (() => { let hit = null; const w = d => { for (const n of readdirSync(d)) { const q = join(d, n); if (statSync(q).isDirectory()) w(q); else if (!hit && n.endsWith('.json') && !n.startsWith('pack')) hit = q } }; w(join(root, '.weavedoc-cache', 'emb')); return hit })()
  // 0.12.4: the pack holds every vector prepare saw. A torn pack is ignored whole (the files answer),
  // and a torn file the pack still covers is never read — so the pack is torn first, then the file.
  const packBin = join(anyFile, '..', '..', 'pack.bin')
  writeFileSync(packBin, Buffer.alloc(3))
  check(search(root, '바람').lanes.semantic.state === 'ran', 'a torn vector pack is ignored whole; the per-card files still answer', '')
  writeFileSync(anyFile, readFileSync(anyFile, 'utf8').slice(0, 20))
  const torn = search(root, '바람')
  check(torn.lanes.semantic.state === 'incomplete' && torn.lanes.semantic.corrupt === 1, 'a truncated cache file counts as corrupt, the lane says incomplete', torn.lanes.semantic)
  check(/1 corrupt cache file/.test(wd(root, 'search', '--prepare').out) && search(root, '바람').lanes.semantic.state === 'ran', 'prepare replaces it', '')
  wd.env = { FAKE_LOG: log, WEAVEDOC_RETRIEVAL: 'off' }
  check(search(root, '바람').lanes.semantic.state === 'off', 'WEAVEDOC_RETRIEVAL=off switches the lane off for one call', '')
  wd.env = { FAKE_LOG: log }
  check(search(root, '--lex-only', '바람').lanes.semantic.state.startsWith('skipped'), '--lex-only skips it and says so', '')
  writeFileSync(join(root, '.weavedoc-retrieval.json'), JSON.stringify({ embed: { ...cfg.embed, dim: 'five' } }))
  check(search(root, '바람').lanes.semantic.state === 'failed' && /dim/.test(search(root, '바람').lanes.semantic.reason), 'a broken config fails the lane by name; lexical still answers', '')
  writeFileSync(join(root, '.weavedoc-retrieval.json'), JSON.stringify({ embed: { ...cfg.embed, revision: 'r2' } }))
  check(search(root, '바람').lanes.semantic.state === 'failed', 'a model revision the command does not produce is refused, not mixed in', '')
  check(wd(root, 'search', '--prepare', 'm001').rc === 2, '--prepare takes no material id on schema 4 (material lines are never embedded)', '')
  wd.env = null
}

// group 7 — the retrieval config stays outside every seal; capability is advertised.
{
  groups++
  const root = makeMine({ m001: { body: A } }, { t005: CARDS.t005 })
  const { openMine } = await lib(root, 'mine.mjs')
  const { contextDigestFor } = await lib(root, 'truth-model.mjs')
  mkdirSync(join(root, 'documents', 'd1'))
  writeFileSync(join(root, 'documents', 'd1', 'plan.md'), '---\ndoc_id: d1\ndoc_type: report\ntone: 보고\nstatus: planned\ncited_truths: [t005]\n---\n')
  const m = openMine(join(root, '.weavedoc', 'bin'), root)
  const d0 = contextDigestFor(m, 'd1')
  writeFileSync(join(root, '.weavedoc-retrieval.json'), JSON.stringify({ embed: { command: ['x'], model: 'a', revision: 'b', dim: 3 } }))
  mkdirSync(join(root, '.weavedoc-cache', 'emb'), { recursive: true }); writeFileSync(join(root, '.weavedoc-cache', 'emb', 'junk.json'), '{}')
  check(contextDigestFor(m, 'd1') === d0, 'retrieval config and cache never move a document\'s contextDigest', '')
  const v = JSON.parse(wd(root, 'version', '--json').stdout)
  check(v.capabilities.includes('search') && v.capabilities.includes('current-truth'), 'version advertises search and current-truth', v)
  check(wd(root, 'validate').rc === 0, 'a mine with a retrieval config and a cache validates', wd(root, 'validate').out)
}

// group 8 — a verification row changed mid-read is re-read.
{
  groups++
  const root = makeMine({ m001: { body: A } }, { t005: CARDS.t005 })
  const { openMine } = await lib(root, 'mine.mjs')
  const { searchCurrent } = await lib(root, 'current-truth.mjs')
  const m = openMine(join(root, '.weavedoc', 'bin'), root)
  const lf = join(root, 'truths', m.ledgerFile())
  const dg = await unitOf(root, 't005')
  writeFileSync(lf, LEDGER_HEADER + ledgerRow('t005', dg))
  const before = searchCurrent(m, '점검', {})
  check(before.facts[0]?.verification.state === 'verified', 'the ledger row reads verified', before.facts[0])
  const flip = searchCurrent(m, '점검', {}, { afterRead: a => { if (a === 0) writeFileSync(lf, LEDGER_HEADER + ledgerRow('t005', dg) + ledgerRow('t005', dg, 'failed')) } })
  check(flip.ok && flip.retried === 1 && flip.facts.length === 0 && flip.blocked.some(r => r.id === 't005' && r.axes.V === 'failed'), 'a verdict changed mid-read is re-read, never returned as the old one', { retried: flip.retried, blocked: flip.blocked })
  const always = searchCurrent(m, '점검', {}, { afterRead: () => writeFileSync(lf, readFileSync(lf, 'utf8') + ledgerRow('t005', dg)) })
  check(always.ok === false && always.changed.some(c => c.includes(m.ledgerFile())), 'a ledger that keeps changing is a refusal naming it', always.changed)
}

// group 9 — real cosine for unnormalised vectors; a damaged cached vector is corrupt.
{
  groups++
  const root = makeMine({ m001: { body: A }, m002: { body: B } }, { t004: CARDS.t004, t006: CARDS.t006, t005: CARDS.t005 })
  const { cosine, readCached, unitKey } = await lib(root, 'embed.mjs')
  const q = Float64Array.from([1, 0])
  const far = cosine(q, Float64Array.from([20, 200])); const same = cosine(q, Float64Array.from([1, 0]))
  check(Math.abs(far - 0.0995) < 1e-3 && Math.abs(same - 1) < 1e-9 && far < same, 'cosine is the real cosine: a long vector at a wide angle ranks below a short one on the axis', { far, same })
  check(cosine(q, Float64Array.from([0, 0])) === null, 'a zero vector has no cosine (null), never 0 or NaN', '')
  const { openMine } = await lib(root, 'mine.mjs')
  const m = openMine(join(root, '.weavedoc', 'bin'), root)
  const mk = normalized => { const e = { model: 'x', revision: 'r', dim: 2, normalized, query_prefix: '', passage_prefix: '' }; e.modelKey = normalized ? 'aaaaaaaaaaaa' : 'bbbbbbbbbbbb'; return e }
  const put = (e, input, v) => { const k = unitKey(e, input); const d = join(root, '.weavedoc-cache', 'emb', e.modelKey, k.slice(0, 2)); mkdirSync(d, { recursive: true }); writeFileSync(join(d, `${k}.json`), JSON.stringify({ k, model: 'x', revision: 'r', v })); return k }
  const en = mk(true); const eu = mk(false)
  check(readCached(m, en, put(en, 'bad', ['bad', 0])).state === 'corrupt', 'a non-numeric component is corrupt', '')
  check(readCached(m, en, put(en, 'nan', [null, 1])).state === 'corrupt', 'a null/non-finite component is corrupt', '')
  check(readCached(m, en, put(en, 'long', [3, 4])).state === 'corrupt', 'a non-unit vector under normalized:true is corrupt', '')
  check(readCached(m, eu, put(eu, 'zero', [0, 0])).state === 'corrupt', 'a zero vector is corrupt even when unnormalised', '')
  check(readCached(m, eu, put(eu, 'ok', [3, 4])).state === 'ok' && readCached(m, en, put(en, 'unit', [0.6, 0.8])).state === 'ok', 'well-formed vectors still read', '')
  // End to end: an unnormalised embedder whose magnitudes would flip a dot-product ranking.
  const fake = tmpFile(root, 'fake-un.cjs', `
const lines = require('fs').readFileSync(0, 'utf8').split('\\n').filter(Boolean)
const out = lines.map(l => { const { id, text } = JSON.parse(l)
  const v = text.includes('풍속') ? [100, 100] : text.includes('배터리') ? [0.1, 0] : [0, 0.001]
  const q = text.startsWith('Q:') ? [1, 0] : v
  return JSON.stringify({ id, model: 'fake-un', revision: 'r1', dim: 2, vector: q }) })
process.stdout.write(out.join('\\n') + '\\n')`)
  writeFileSync(join(root, '.weavedoc-retrieval.json'), JSON.stringify({ embed: { command: [process.execPath, fake], model: 'fake-un', revision: 'r1', dim: 2, normalized: false, query_prefix: 'Q:', passage_prefix: 'P:' } }))
  const pre = wd(root, 'search', '--prepare')
  check(pre.rc === 0, 'an unnormalised embedder prepares', pre.out)
  const s = search(root, 'zzzz 무관')
  const top = s.facts.find(f => f.lanes.semantic === 1)
  check(s.lanes.semantic.state === 'ran' && top && top.claim.includes('배터리'), 'the semantic lane ranks by angle, not by magnitude (the [0.1,0] battery fact beats the [100,100] wind fact)', s.facts.map(f => [f.claim.slice(0, 12), f.lanes]))
}

if (failed.length) { for (const f of failed) console.log(`FAIL ${f}`); process.exitCode = 1 }
console.log(`rag-search-properties: groups=${groups} cases=${cases}`)
