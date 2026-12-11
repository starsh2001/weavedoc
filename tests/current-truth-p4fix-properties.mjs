// Schema 4, P4 fix (Codex P4 review, docs/design/current-truth-p4-review-2026-11-17.md) — the
// counterexamples, pinned before the fix, on throwaway mines:
//   R1  the version field is read ONE way everywhere: a canonical integer (no sign, no leading zero).
//       `03` / `02` / `04` are unreadable for every ordinary command, validate and the executable spec —
//       never a v3/v2 refusal skipped, never a protocol-1 packet, never a schema-4 pass; the canonical
//       `3` still goes to `migrate v4`, `2` to the pinned bridge, `4` reads
//   R2  the supported ceiling is the RUNTIME's (4), not the mine's `.weavedoc/schema` value: a mine
//       declaring 5 with its schema file saying 5 is refused as from the future (search, validate,
//       the JSON's schema_version, `version`); a customised schema file at 4 still reads
//   R3  the truth apply marker is under the same path boundary as every planned file: a
//       `.weavedoc-state` redirected outside the mine (a Windows junction, a POSIX symlink) refuses
//       apply, resume and abort before the marker is created, read or removed — the bytes inside and
//       outside the mine are unchanged; a normal mine still applies
// Every refusal checks both trees unchanged. Totals at the end are the vacuity guard.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, readlinkSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { REPO, makeMine, sha, tmpFile, track, wd, wdj } from './v4-fixture.mjs'

let cases = 0; let groups = 0
const failed = []
const check = (cond, msg, input = '') => {
  cases++
  if (process.env.WD_PROP_COLLECT && !cond) { failed.push(`${msg}\n  INPUT=${JSON.stringify(input).slice(0, 600)}`); return }
  assert.ok(cond, `${msg}\nINPUT=${typeof input === 'string' ? input : JSON.stringify(input).slice(0, 2000)}`)
}
// every file under a folder by its bytes, links recorded as links (never followed)
const tree = d => {
  const out = {}
  const walk = (p, rel) => {
    for (const e of readdirSync(p)) {
      const f = join(p, e); const r = rel ? `${rel}/${e}` : e; const st = lstatSync(f)
      if (st.isSymbolicLink()) out[r] = `link:${readlinkSync(f)}`
      else if (st.isDirectory()) walk(f, r)
      else out[r] = sha(readFileSync(f))
    }
  }
  walk(d, ''); return JSON.stringify(out)
}
const setVersion = (root, v) => {
  for (const f of ['project.md', '.weavedoc/config.yaml']) { const p = join(root, f); writeFileSync(p, readFileSync(p, 'utf8').replace(/^version: .*$/m, `version: ${v}`)) }
}
const one = () => makeMine({ m001: { body: '# 계약\n\n제7조 위약금은 10%로 한다.\n' } }, { t001: { claim: '위약금은 10%다', source: 'm001', quote: '제7조 위약금은 10%로 한다.', tags: ['위약'] } })

// R1 — one reading of the version field
{
  groups++
  for (const v of ['03', '02', '04', '004']) {
    const root = one(); setVersion(root, v); const before = tree(root)
    const s = wd(root, 'search', '--json', '위약')
    check(s.rc === 2 && s.stdout === '' && /schema version unreadable/.test(s.out) && /canonical integer/.test(s.out), `version '${v}': search refuses as unreadable — no packet of any protocol`, s.out)
    const l = wd(root, 'list', '--json')
    check(l.rc === 2 && l.stdout === '', `version '${v}': list refuses`, l.out)
    const val = wdj(root, 'validate', '--json')
    check(val.rc === 1 && val.j?.examined === null && val.j.diagnostics.map(d => d.code).join() === 'VER-NOT-INT', `version '${v}': validate reports VER-NOT-INT alone and judges nothing else`, val.out)
    check(tree(root) === before, `version '${v}': nothing written`, '')
  }
  const lib = await import(pathToFileURL(join(REPO, '.weavedoc', 'bin', 'lib', 'artifact-contracts.mjs')).href)
  for (const v of ['03', '02', '04']) check(lib.resolveArtifactVersion(v, v).reason === 'not-integer', `the executable spec reads '${v}' as not a canonical integer, as the gates do`, lib.resolveArtifactVersion(v, v))
  check(lib.resolveArtifactVersion('4', '4').ok === true && lib.resolveArtifactVersion('3', '3').code === 'VERSION-BELOW-FLOOR', 'the spec still reads 4 and sends 3 below the floor', '')
  // the canonical spellings keep their answers
  const r3 = one(); setVersion(r3, '3')
  const s3 = wd(r3, 'search', '--json', '위약')
  check(s3.rc === 2 && /schema v3 and this runtime reads schema 4/.test(s3.out) && /migrate v4 --check/.test(s3.out), "canonical '3' is still refused toward migrate v4", s3.out)
  const v3 = wdj(r3, 'validate', '--json')
  check(v3.j?.diagnostics.map(d => d.code).join() === 'VER-V3-MIGRATE', "canonical '3': validate VER-V3-MIGRATE", v3.out)
  const r2 = one(); setVersion(r2, '2')
  const s2 = wd(r2, 'search', '--json', '위약')
  check(s2.rc === 2 && /pinned bridge runtime v0\.6\.14 \(commit ccdd8f8\)/.test(s2.out), "canonical '2' is still refused toward the pinned bridge", s2.out)
  const r4 = one(); const s4 = wdj(r4, 'search', '--json', '위약')
  check(s4.rc === 0 && s4.j?.protocol === 2 && s4.j.facts.length === 1, "canonical '4' reads", s4.out)
  const disagree = one(); writeFileSync(join(disagree, 'project.md'), readFileSync(join(disagree, 'project.md'), 'utf8').replace(/^version: 4$/m, 'version: 04'))
  const d = wd(disagree, 'search', '--json', '위약')
  check(d.rc === 2 && d.stdout === '', "project '04' beside config '4' is refused (unreadable before any comparison)", d.out)
}

// R2 — the ceiling is the runtime's
{
  groups++
  const root = one(); setVersion(root, '5')
  const sf = join(root, '.weavedoc', 'schema'); writeFileSync(sf, readFileSync(sf, 'utf8').replace(/^schema\.version: 4$/m, 'schema.version: 5'))
  const before = tree(root)
  const s = wd(root, 'search', '--json', '위약')
  check(s.rc === 2 && s.stdout === '' && /newer than this runtime reads \(≤4\)/.test(s.out), "a mine declaring 5 is refused even when its schema file says 5 — the runtime reads 4", s.out)
  const v = wdj(root, 'validate', '--json')
  check(v.rc === 1 && v.j?.diagnostics.map(x => x.code).join() === 'VER-FUTURE' && v.j.schema_version === 4, 'validate: VER-FUTURE, and the JSON names the runtime schema (4), not the file value', v.out)
  const ver = wd(root, 'version')
  check(/^schema: 4 /m.test(ver.out), "'version' prints the runtime's schema, not the mine's schema file", ver.out)
  const vj = wdj(root, 'version', '--json')
  check(vj.j?.schema_version === 4, "'version --json' schema_version is the runtime's", vj.out)
  check(tree(root) === before, 'nothing written', '')
  // a customised schema file at 4 still reads (the file is a customisation input, not a ceiling)
  const ok = one(); const sf2 = join(ok, '.weavedoc', 'schema')
  writeFileSync(sf2, readFileSync(sf2, 'utf8').replace(/^material\.fm\.enum\.origin: .*$/m, 'material.fm.enum.origin: file|user-answer|prior-doc|conversation|research|scan'))
  const s2 = wdj(ok, 'search', '--json', '위약')
  check(s2.rc === 0 && s2.j?.protocol === 2 && s2.j.facts.length === 1, 'a customised schema file at version 4 still reads', s2.out)
  // a schema file that says 3 cannot lower the runtime either: a v4 mine still reads
  const low = one(); const sf3 = join(low, '.weavedoc', 'schema'); writeFileSync(sf3, readFileSync(sf3, 'utf8').replace(/^schema\.version: 4$/m, 'schema.version: 3'))
  const s3 = wdj(low, 'search', '--json', '위약')
  check(s3.rc === 0 && s3.j?.protocol === 2, 'a schema file saying 3 does not lower the runtime: a v4 mine reads', s3.out)
}

// R3 — the marker under the path boundary
{
  groups++
  const linkDir = (target, path) => symlinkSync(target, path, process.platform === 'win32' ? 'junction' : 'dir')
  const change = (root, claim, extra = {}) => tmpFile(root, 'c.json', JSON.stringify({ key: `p4fix:${Math.random().toString(36).slice(2)}`, reason: 'P4 fix R3', ops: [{ op: 'put', truth: 't050', expect: 'absent', card: { claim, tags: ['위약'] }, evidence: [{ role: 'primary', material: 'm001', location: '§계약', quote: '제7조 위약금은 10%로 한다.' }] }], ...extra }))
  const mint = root => { const r = wd(root, 'alloc', 'truth'); return r }
  // (a) apply through a redirected state folder: refused before the marker
  {
    const root = one(); mint(root)
    const outside = track(mkdtempSync(join(tmpdir(), 'wd-p4fix-out-')))
    cpSync(join(root, '.weavedoc-state'), join(outside, 'state'), { recursive: true })
    renameSync(join(root, '.weavedoc-state'), join(outside, 'moved-away'))
    linkDir(join(outside, 'state'), join(root, '.weavedoc-state'))
    const bIn = tree(root); const bOut = tree(outside)
    const r = wd(root, 'truth', 'apply', change(root, '위약금은 계약금의 10%다'))
    check(r.rc !== 0 && /refusing to write (through a symlink|outside the project root)/.test(r.out), `apply through a ${process.platform === 'win32' ? 'junction' : 'symlink'}ed .weavedoc-state is refused by name`, r.out)
    check(!existsSync(join(outside, 'state', 'truth-apply.inflight.json')), 'no marker was created outside the mine', readdirSync(join(outside, 'state')))
    check(tree(root) === bIn && tree(outside) === bOut, 'both trees unchanged (no card, no evidence, no marker)', '')
  }
  // (b) an unfinished apply whose marker now lives outside: resume and abort refuse, the marker stays
  {
    const root = one(); mint(root)
    const k = spawnSync('node', [join(REPO, 'tests', 'truth-apply-faultinject.mjs'), root, change(root, '위약금은 계약금의 10%다'), 'marker'], { encoding: 'utf8' })
    check(existsSync(join(root, '.weavedoc-state', 'truth-apply.inflight.json')), 'the fault driver left an unfinished apply (its marker)', k.stdout + k.stderr)
    const outside = track(mkdtempSync(join(tmpdir(), 'wd-p4fix-out-')))
    renameSync(join(root, '.weavedoc-state'), join(outside, 'state'))
    linkDir(join(outside, 'state'), join(root, '.weavedoc-state'))
    const bIn = tree(root); const bOut = tree(outside)
    for (const mode of ['resume', 'abort']) {
      const r = wd(root, 'truth', mode)
      check(r.rc !== 0 && /refusing to (write|read|remove) (through a symlink|outside the project root)|through a symlink/.test(r.out), `truth ${mode} through a redirected .weavedoc-state is refused`, r.out)
      check(tree(root) === bIn && tree(outside) === bOut, `truth ${mode}: the outside marker and every byte stay`, '')
    }
    const again = wd(root, 'truth', 'apply', change(root, '다른 값'))
    check(again.rc !== 0 && tree(outside) === bOut, 'a new apply is refused too and reads or writes nothing outside', again.out)
  }
  // (c) the normal path is unchanged: apply, then an interrupted apply resumed in a real state folder
  {
    const root = one(); mint(root)
    const r = wd(root, 'truth', 'apply', change(root, '위약금은 계약금의 10%다'))
    check(r.rc === 0 && existsSync(join(root, 'truths', 't050.md')) && !existsSync(join(root, '.weavedoc-state', 'truth-apply.inflight.json')), 'a normal mine still applies and leaves no marker', r.out)
    const root2 = one(); mint(root2)
    spawnSync('node', [join(REPO, 'tests', 'truth-apply-faultinject.mjs'), root2, change(root2, '위약금은 계약금의 10%다'), 'marker'], { encoding: 'utf8' })
    const rs = wd(root2, 'truth', 'resume')
    check(rs.rc === 0 && existsSync(join(root2, 'truths', 't050.md')) && !existsSync(join(root2, '.weavedoc-state', 'truth-apply.inflight.json')), 'a normal interrupted apply still resumes', rs.out)
  }
}

// R4 — every state writer under the one state boundary (Codex P4 residual review): a .weavedoc-state
// redirected outside the mine (junction / directory symlink), or a state FILE that is a symlink, refuses
// alloc, conflict add/remove, propagate and migrate --apply BEFORE any side effect — the allocator, the
// ledgers, the plans and the outside bytes unchanged, no backup made; the same through the CLI and
// through the library entrypoints; a normal mine still writes, and migrate's explicit outside backup stays.
let fileLinkCases = 0
{
  groups++
  const linkDir = (target, path) => symlinkSync(target, path, process.platform === 'win32' ? 'junction' : 'dir')
  const redirect = root => {
    const outside = track(mkdtempSync(join(tmpdir(), 'wd-p4fix-state-')))
    renameSync(join(root, '.weavedoc-state'), join(outside, 'state'))
    linkDir(join(outside, 'state'), join(root, '.weavedoc-state'))
    return outside
  }
  const entry = root => tmpFile(root, 'entry.json', JSON.stringify({ targets: [], candidates: [{ claim: '수용 인원은 60명이다', source: 'm001', tags: ['위약'] }], created: '2026-11-18' }))
  const withDoc = () => {
    const root = one()
    writeFileSync(join(root, 'documents', 'd1.plan.tmp'), '')
    mkdirSync(join(root, 'documents', 'd1'), { recursive: true })
    writeFileSync(join(root, 'documents', 'd1', 'plan.md'), '---\ndoc_id: d1\ndoc_type: report\ntone: 담백\nstatus: planned\ncontinues: []\ncited_truths: [t001]\nrequired_truths: []\n---\n\n## 개요\n')
    rmSync(join(root, 'documents', 'd1.plan.tmp'))
    return root
  }
  // a conflict to remove, recorded before the redirect
  const withConflict = () => { const root = one(); const r = wd(root, 'conflict', 'add', entry(root)); return { root, ok: r.rc === 0 } }
  const runs = [
    ['alloc truth', root => wd(root, 'alloc', 'truth'), one],
    ['conflict add', root => wd(root, 'conflict', 'add', entry(root)), one],
    ['conflict remove', root => wd(root, 'conflict', 'remove', 'c001'), () => withConflict().root],
    ['propagate', root => wd(root, 'propagate'), withDoc]
  ]
  for (const [name, cmd, build] of runs) {
    const root = build(); const outside = redirect(root)
    const bIn = tree(root); const bOut = tree(outside)
    const r = cmd(root)
    check(r.rc !== 0 && /refusing to write (through a symlink|outside the project root)/.test(r.out), `${name} through a redirected .weavedoc-state is refused by name`, r.out)
    check(tree(root) === bIn && tree(outside) === bOut, `${name}: the mine (plans included) and the outside state are unchanged`, '')
  }
  // migrate --apply on a v3 mine whose state folder is redirected: refused before the backup or journal
  {
    const root = makeMine({ m001: { body: '# 계약\n\n제7조 위약금은 10%로 한다.\n' } }, {}); setVersion(root, '3')
    const outside = redirect(root); const bk = join(outside, 'backup')
    const bIn = tree(root); const bOut = tree(outside)
    const r = wd(root, 'migrate', 'v4', '--apply', '--backup-to', bk)
    check(r.rc !== 0 && /refusing to write (through a symlink|outside the project root)/.test(r.out), 'migrate --apply with a redirected .weavedoc-state is refused by name', r.out)
    check(tree(root) === bIn && tree(outside) === bOut && !existsSync(bk), 'migrate: no journal, no backup, no byte changed', '')
  }
  // the library entrypoints judge the same way (no dispatcher in front of them)
  {
    const root = one(); const outside = redirect(root); const bOut = tree(outside)
    const mm = await import(pathToFileURL(join(root, '.weavedoc', 'bin', 'lib', 'mine.mjs')).href)
    const st = await import(pathToFileURL(join(root, '.weavedoc', 'bin', 'lib', 'cmd-state.mjs')).href)
    const pg = await import(pathToFileURL(join(root, '.weavedoc', 'bin', 'lib', 'cmd-propagate.mjs')).href)
    const m = mm.openMine(join(root, '.weavedoc', 'bin'), root)
    const lines = []; const rc = st.cmdAlloc(m, l => lines.push(l), ['truth'])
    check(rc !== 0 && /refusing to write/.test(lines.join('\n')), 'cmdAlloc called directly refuses too', lines)
    const lines2 = []; const rc2 = st.cmdConflict(m, l => lines2.push(l), ['add', entry(root)])
    check(rc2 !== 0 && /refusing to write/.test(lines2.join('\n')), 'cmdConflict add called directly refuses too', lines2)
    const p = pg.propagate(m, {})
    check(p.ok === false && /refusing to write/.test(p.error ?? ''), 'propagate() called directly refuses too', p)
    check(tree(outside) === bOut, 'the direct calls changed nothing outside', '')
  }
  // a state FILE that is a symlink (POSIX: Windows needs a privilege to create one — counted apart)
  {
    const root = one(); const outside = track(mkdtempSync(join(tmpdir(), 'wd-p4fix-file-')))
    const ext = join(outside, 'id-sequences.json'); cpSync(join(root, '.weavedoc-state', 'id-sequences.json'), ext)
    rmSync(join(root, '.weavedoc-state', 'id-sequences.json'))
    let made = true; try { symlinkSync(ext, join(root, '.weavedoc-state', 'id-sequences.json'), 'file') } catch { made = false }
    if (made) {
      const bOut = tree(outside)
      const r = wd(root, 'alloc', 'truth'); fileLinkCases++
      check(r.rc !== 0 && /refusing to write through a symlink/.test(r.out), 'alloc with id-sequences.json a symlink to an outside file is refused', r.out)
      const c = wd(root, 'conflict', 'add', entry(root)); fileLinkCases++
      check(c.rc !== 0 && tree(outside) === bOut, 'conflict add (which writes the allocator) is refused too and the outside file is unchanged', c.out)
    }
  }
  // the normal paths are unchanged
  {
    const root = withDoc()
    check(wd(root, 'alloc', 'truth').rc === 0, 'a normal mine still allocates', '')
    check(wd(root, 'conflict', 'add', entry(root)).rc === 0, 'a normal mine still records a conflict', '')
    const p = wd(root, 'propagate')
    check(p.rc === 0 && existsSync(join(root, '.weavedoc-state', 'propagation.json')), 'a normal mine still propagates', p.out)
    const v3 = makeMine({ m001: { body: '# 계약\n\n제7조 위약금은 10%로 한다.\n' } }, {}); setVersion(v3, '3')
    const bk = join(track(mkdtempSync(join(tmpdir(), 'wd-p4fix-bk-'))), 'b')
    const a = wd(v3, 'migrate', 'v4', '--apply', '--backup-to', bk)
    check(a.rc === 0 && existsSync(join(bk)) && /^version: 4$/m.test(readFileSync(join(v3, 'project.md'), 'utf8')), 'migrate --apply with an explicit outside backup still works', a.out)
    const made = /Backup and manifest: (.+)$/m.exec(a.out)?.[1]?.trim()
    const rb = wd(v3, 'migrate', 'v4', '--rollback', '--backup', made ?? bk)
    check(rb.rc === 0 && /^version: 3$/m.test(readFileSync(join(v3, 'project.md'), 'utf8')), 'and its rollback from that outside backup still restores', rb.out)
  }
}

if (failed.length) { for (const f of failed) console.log(`FAIL ${f}`); process.exitCode = 1 }
console.log(`current-truth-p4fix-properties: groups=${groups} cases=${cases}`)
console.log(fileLinkCases ? `state file links: platform=${process.platform === 'win32' ? 'win32' : 'posix'} cases=${fileLinkCases}` : 'state file links: not creatable here (no symlink privilege) cases=0')
