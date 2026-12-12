// The semantic lane after 0.12.4: several queries in one read (`--or`), the semantic window (a fact is
// judged only when its score reaches it), the vector pack, and the resident embedding helper — started
// only when "resident": true, reused, visible in `embed status` and `status`, stoppable, replaced when
// its process is gone, falling back to the one-shot run when it cannot serve, exiting by itself after
// its idle time. A Node fake speaks the embedding contract both ways (one-shot and --serve), so the
// suite needs no Python and no model. Exact totals at the end are the vacuity guard.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { makeMine, tmpFile, wd, wdj } from './v4-fixture.mjs'

let groups = 0; let cases = 0
const failed = []
const check = (cond, msg, input = '') => { cases++; try { assert.ok(cond, msg) } catch { failed.push(`${msg}\n  ${typeof input === 'string' ? input.slice(0, 600) : JSON.stringify(input).slice(0, 600)}`) } }
const alive = pid => { try { process.kill(pid, 0); return true } catch (e) { return e.code === 'EPERM' } }
const pause = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)
const started = []
process.on('exit', () => { for (const p of started) { try { process.kill(p) } catch {} } })

// one-shot and --serve, the same vectors: one dimension per concept word, plus a small constant
const FAKE = `
const fs = require('fs'), net = require('net'), crypto = require('crypto')
const C = [['배송','납기'], ['대금','지급'], ['보증'], ['회의']]
const vec = t => { const v = C.map(ws => ws.some(w => t.includes(w)) ? 1 : 0); v.push(0.1); const s = Math.sqrt(v.reduce((a, x) => a + x * x, 0)); return v.map(x => x / s) }
const line = ({ id, text }) => JSON.stringify({ id, model: 'fake', revision: 'r1', dim: 5, vector: vec(text) })
const a = process.argv.slice(2)
if (process.env.FAKE_LOG) fs.appendFileSync(process.env.FAKE_LOG, (a.includes('--serve') ? 'serve' : 'oneshot') + '\\n')
if (!a.includes('--serve') || process.env.FAKE_NO_SERVE) {
  if (a.includes('--serve')) process.exit(1)
  const items = fs.readFileSync(0, 'utf8').split('\\n').filter(Boolean).map(l => JSON.parse(l))
  process.stdout.write(items.map(line).join('\\n') + '\\n')
} else {
  const desc = a[a.indexOf('--descriptor') + 1]; const idle = Number(a[a.indexOf('--idle') + 1])
  const token = crypto.randomBytes(8).toString('hex'); let last = Date.now()
  const quit = () => { try { if (JSON.parse(fs.readFileSync(desc, 'utf8')).pid === process.pid) fs.unlinkSync(desc) } catch {} process.exit(0) }
  const srv = net.createServer(s => { let b = ''; s.on('data', c => { b += c; if (!b.includes('\\n')) return
    const r = JSON.parse(b.split('\\n')[0]); last = Date.now()
    if (r.token !== token) { s.end('{"ok":false,"error":"token"}\\n'); return }
    if (r.op === 'ping') s.end(JSON.stringify({ ok: true, pid: process.pid, idle_left_s: Math.round(idle * 60 - (Date.now() - last) / 1000) }) + '\\n')
    else if (r.op === 'stop') { s.end('{"ok":true}\\n'); setTimeout(quit, 20) }
    else { if (process.env.FAKE_LOG) fs.appendFileSync(process.env.FAKE_LOG, 'served ' + r.items.length + '\\n'); s.end(r.items.map(line).join('\\n') + '\\n') } }) })
  srv.listen(0, '127.0.0.1', () => {
    fs.writeFileSync(desc + '.tmp', JSON.stringify({ protocol: 1, pid: process.pid, port: srv.address().port, token, model: 'fake', revision: 'r1', dim: 5, started: 'now', idle_minutes: idle, model_mb: 1 }))
    fs.renameSync(desc + '.tmp', desc)
    setInterval(() => { if (Date.now() - last > idle * 60000) quit() }, 100)
  })
}
`
const DOC = '# 계약\n\n## 납기\n\n배송은 영업일 기준 7일 이내다.\n\n## 대금\n\n대금은 계약 후 30일 안에 지급한다.\n\n## 보증\n\n보증 기간은 출고 후 3년이다.\n\n## 회의\n\n회의는 매주 월요일에 열린다.\n'
const CARDS = {
  t001: { claim: '배송은 영업일 기준 7일 이내다', source: 'm001', quote: '배송은 영업일 기준 7일 이내다.' },
  t002: { claim: '대금은 계약 후 30일 안에 지급한다', source: 'm001', quote: '대금은 계약 후 30일 안에 지급한다.' },
  t003: { claim: '보증 기간은 출고 후 3년이다', source: 'm001', quote: '보증 기간은 출고 후 3년이다.' },
  t004: { claim: '회의는 매주 월요일에 열린다', source: 'm001', quote: '회의는 매주 월요일에 열린다.' }
}
function mine (embedExtra = {}, env = {}) {
  const root = makeMine({ m001: { body: DOC } }, CARDS)
  const fake = tmpFile(root, 'fake-embed.cjs', FAKE)
  const log = tmpFile(root, 'fake.log', '')
  writeFileSync(join(root, '.weavedoc-retrieval.json'), JSON.stringify({ embed: { command: [process.execPath, fake], model: 'fake', revision: 'r1', dim: 5, ...embedExtra } }))
  wd.env = { FAKE_LOG: log, ...env }
  const pr = wd(root, 'search', '--prepare')
  if (pr.rc !== 0) throw new Error('prepare failed: ' + pr.out)
  writeFileSync(log, '')
  return { root, log }
}
const cache = root => { const b = join(root, '.weavedoc-cache', 'emb'); return join(b, readdirSync(b).find(n => !n.startsWith('.'))) }
const helper = root => { const p = join(cache(root), 'helper.json'); return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : null }
const logOf = log => readFileSync(log, 'utf8').split('\n').filter(Boolean)

// ---- 1. several queries, one read, one embedding call ------------------------------------------------
{
  groups++
  const { root, log } = mine()
  const one = wdj(root, 'search', '--json', '배송')
  check(one.rc === 0 && one.j?.query === '배송' && Array.isArray(one.j.facts) && one.j.queries === undefined, 'one query keeps the single-packet shape', one.out)
  writeFileSync(log, '')
  const many = wdj(root, 'search', '--json', '배송', '--or', '대금 지급', '--or', '보증')
  check(many.rc === 0 && many.j?.queries?.length === 3 && many.j.queries.map(p => p.query).join('|') === '배송|대금 지급|보증', 'several queries answer as one packet per query, in order', many.out)
  check(many.j?.queries?.[1]?.facts?.[0]?.id === 't002' && many.j.queries[2].facts[0].id === 't003', 'each query ranks on its own words', many.j)
  check(logOf(log).filter(l => l === 'oneshot').length === 1, 'the embedding command runs once for every query of the call', logOf(log).join(','))
  const plain = wd(root, 'search', '배송', '--or', '보증')
  check(plain.rc === 0 && (plain.out.match(/^search '/gm) ?? []).length === 2, 'plain output prints one block per query', plain.out)
  check(wd(root, 'search', '배송', '--or').rc === 2 && wd(root, 'search', '--sources', '배송', '--or', '보증').rc === 2, 'an empty query or --or with --sources is a usage error')
}

// ---- 2. the semantic window -------------------------------------------------------------------------
{
  groups++
  const { root } = mine()
  const p = wdj(root, 'search', '--json', '--k', '2', '배송').j
  check(p?.lanes?.semantic?.state === 'ran' && p.lanes.semantic.window === 4, 'the window holds at least SEM_FLOOR cards (all four here) before it stops', p?.lanes)
  check(p?.facts?.[0]?.id === 't001' && p.facts.length === 2, 'k eligible facts come back in fused order', p?.facts)
}

// ---- 3. the vector pack ------------------------------------------------------------------------------
{
  groups++
  const { root } = mine()
  const dir = cache(root)
  check(existsSync(join(dir, 'pack.json')) && existsSync(join(dir, 'pack.bin')) && statSync(join(dir, 'pack.bin')).size === 4 * 5 * 8, 'prepare writes one pack holding every vector (Float64)', readdirSync(dir).join(','))
  for (const d of readdirSync(dir)) if (/^[0-9a-f]{2}$/.test(d)) for (const f of readdirSync(join(dir, d))) unlinkSync(join(dir, d, f))
  const p = wdj(root, 'search', '--json', '대금').j
  check(p?.lanes?.semantic?.state === 'ran' && p.lanes.semantic.missing === 0, 'with the per-card files gone, the pack alone serves the lane', p?.lanes)
}

// ---- 4. the resident helper ----------------------------------------------------------------------------
{
  groups++
  const off = mine()
  const s0 = wdj(off.root, 'search', '--json', '배송').j
  check(s0?.lanes?.semantic?.helper === 'off' && helper(off.root) === null, 'without "resident": true no helper starts (one-shot)', s0?.lanes)
  check(/one-shot/.test(wd(off.root, 'embed', 'status').out) && /semantic search: on .* one-shot/.test(wd(off.root, 'status').out), 'embed status and status say one-shot', '')

  const { root, log } = mine({ resident: true, idle_minutes: 5 })
  // prepare already ran through the helper (it starts on any embedding call); begin from none
  const hp = helper(root); if (hp) started.push(hp.pid)
  check(hp && alive(hp.pid), 'search --prepare also runs through the helper when consent is given', '')
  wd(root, 'embed', 'stop'); pause(300); writeFileSync(log, '')
  const s1 = wdj(root, 'search', '--json', '배송').j
  const h1 = helper(root)
  if (h1) started.push(h1.pid)
  check(s1?.lanes?.semantic?.helper === 'started' && s1.lanes.semantic.state === 'ran' && h1 && alive(h1.pid), 'with consent the first search starts the helper and is answered by it', s1?.lanes)
  const s2 = wdj(root, 'search', '--json', '대금', '--or', '보증').j
  check(s2?.queries?.[0]?.lanes?.semantic?.helper === 'resident' && helper(root)?.pid === h1?.pid, 'the next search reuses the same helper', s2?.queries?.[0]?.lanes)
  check(logOf(log).filter(l => l === 'serve').length === 1 && logOf(log).filter(l => l === 'oneshot').length === 0, 'one helper process, no one-shot runs while it serves', logOf(log).join(','))
  const es = wd(root, 'embed', 'status')
  check(new RegExp(`resident helper running — pid ${h1?.pid}`).test(es.out) && /exits after 5 min idle/.test(es.out) && /embed stop/.test(es.out), 'embed status shows the pid, the idle exit and how to stop it', es.out)
  check(new RegExp(`pid ${h1?.pid}`).test(wd(root, 'status').out), 'status shows the running helper too', '')
  const stop = wd(root, 'embed', 'stop')
  pause(300)
  check(stop.rc === 0 && !alive(h1?.pid) && helper(root) === null, 'embed stop ends the helper and removes its descriptor', stop.out)
  check(/not running/.test(wd(root, 'embed', 'status').out), 'after stop the status says not running', '')
  // a helper whose process died: the stale descriptor is replaced
  const s3 = wdj(root, 'search', '--json', '배송').j
  const h3 = helper(root); if (h3) started.push(h3.pid)
  try { process.kill(h3.pid) } catch {}
  pause(300)
  check(/stale/.test(wd(root, 'embed', 'status').out), 'a descriptor whose process is gone is reported stale', '')
  const s4 = wdj(root, 'search', '--json', '배송').j
  const h4 = helper(root); if (h4) started.push(h4.pid)
  check(s3?.lanes?.semantic?.helper === 'started' && s4?.lanes?.semantic?.helper === 'started' && h4 && h4.pid !== h3?.pid && alive(h4.pid), 'the next search starts a new helper in its place', s4?.lanes)
  wd(root, 'embed', 'stop')
}

// ---- 5. a command that cannot stay resident, and the idle exit -------------------------------------------
{
  groups++
  const { root } = mine({ resident: true }, { FAKE_NO_SERVE: '1' })
  const p = wdj(root, 'search', '--json', '배송').j
  check(p?.lanes?.semantic?.state === 'ran' && /^one-shot \(the embedding command does not stay resident/.test(p.lanes.semantic.helper ?? ''), 'a command without --serve falls back to the one-shot run; the search still answers', p?.lanes)

  const idle = mine({ resident: true, idle_minutes: 0.02 })
  wdj(idle.root, 'search', '--json', '배송')
  const h = helper(idle.root); if (h) started.push(h.pid)
  check(h && alive(h.pid), 'the helper is up after the search', '')
  pause(3500)
  check(h && !alive(h.pid) && helper(idle.root) === null, 'after its idle time the helper exits by itself and removes its descriptor', '')

  const bad = makeMine({ m001: { body: DOC } }, CARDS)
  writeFileSync(join(bad, '.weavedoc-retrieval.json'), JSON.stringify({ embed: { command: ['x'], model: 'fake', revision: 'r1', dim: 5, resident: 'yes', idle_minutes: -1 } }))
  const b = wdj(bad, 'search', '--json', '배송').j
  check(b?.lanes?.semantic?.state === 'failed' && /resident must be true or false/.test(b.lanes.semantic.reason) && /idle_minutes must be a positive number/.test(b.lanes.semantic.reason), 'resident and idle_minutes are validated', b?.lanes)
}

// ---- 6. the heads cache and the judged window (0.12.5+), no semantic lane ----------------------------
{
  groups++
  wd.env = { WEAVEDOC_RETRIEVAL: 'off' }
  const many = {}
  for (let n = 1; n <= 40; n++) { const id = `t${String(9 + n).padStart(3, "0")}`; many[id] = { claim: `배송 규칙 ${n}번은 영업일 기준 ${n}일이다`, source: 'm002', quote: `배송 규칙 ${n}번은 영업일 기준 ${n}일이다.` } }
  const body2 = '# 규칙\n\n' + Object.values(many).map(c => c.quote).join('\n\n') + '\n'
  const root = makeMine({ m001: { body: DOC }, m002: { body: body2 } }, { ...CARDS, ...many })
  const heads = join(root, '.weavedoc-cache', 'heads.json')
  const p1 = wdj(root, 'search', '--json', '--k', '3', '배송').j
  check(existsSync(heads) && Object.keys(JSON.parse(readFileSync(heads, 'utf8')).cards).length === 44, 'a search writes the heads cache for every card', '')
  check(p1?.counts?.matched === 41 && p1.counts.judged === 30 && p1.facts.length === 3, 'a common word: judged in rank order until 30 are judged and k facts found — not all 41 matches', p1?.counts)
  check(/30 of 41 matches judged/.test(wd(root, 'search', '--k', '3', '배송').out), 'the plain summary says how many matches were judged', '')
  const p2 = wdj(root, 'search', '--json', '--k', '3', '배송').j
  check(JSON.stringify(p2?.facts) === JSON.stringify(p1?.facts), 'a search ranked from the cache returns the same facts', '')
  // a hand edit (same size or not) is picked up: the card's stat moved, so it is read again
  const card = join(root, 'truths', 't004.md')
  writeFileSync(card, readFileSync(card, 'utf8').replace('회의는 매주 월요일에 열린다', '회의는 매주 화요일에 열린다'))
  const p3 = wdj(root, 'search', '--json', '화요일').j
  check(p3?.facts?.some(f => f.id === 't004') && JSON.parse(readFileSync(heads, 'utf8')).cards.t004.claim.includes('화요일'), 'an edited card is re-read and re-cached on the next search', p3?.facts)
  // a damaged cache is ignored whole and rewritten
  writeFileSync(heads, '{ not json')
  const p4 = wdj(root, 'search', '--json', '대금').j
  check(p4?.facts?.[0]?.id === 't002' && JSON.parse(readFileSync(heads, 'utf8')).version === 1, 'a damaged heads cache is ignored and rewritten', p4?.facts)
  // the cache only ranks: a poisoned entry with a matching stat changes no returned value
  const hc = JSON.parse(readFileSync(heads, 'utf8')); hc.cards.t001.claim = '배송은 100년 걸린다'
  writeFileSync(heads, JSON.stringify(hc))
  const p5 = wdj(root, 'search', '--json', '배송').j
  check(p5?.facts?.find(f => f.id === 't001')?.claim === '배송은 영업일 기준 7일 이내다', 'a wrong cache entry can move a rank, never a returned claim (facts are read from the card)', p5?.facts)
  // a card removed since the cache was written is dropped from it
  unlinkSync(join(root, 'truths', 't003.md'))
  wdj(root, 'search', '--json', '보증')
  check(!('t003' in JSON.parse(readFileSync(heads, 'utf8')).cards), 'a card that no longer exists is pruned from the cache', '')
}

if (failed.length) { console.log(failed.join('\n---\n')); console.log(`FAILED ${failed.length}`); process.exit(1) }
console.log(`semantic-lane-properties: groups=${groups} cases=${cases}`)
