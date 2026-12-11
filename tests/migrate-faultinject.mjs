// Fault-injection driver for `weavedoc migrate v4` (current-truth plan §6.3). Runs --apply or
// --rollback through the shipped module on the mine given and KILLS the process (exit 9) when the
// named step is reached — the stand-in for a power cut. Only tests/migrate-properties.mjs runs it.
//
//   node tests/migrate-faultinject.mjs <mine-root> apply|rollback <step>
//   apply steps:    backup · backed-up · evidence:file · evidence · cards:file · cards · ledger · state
//                   · after:<path> · reindex:manifest · reindex:journal · reindex · version · done:manifest · done
//                   and wrote:<path> after every file written (a hook after EVERY write)
//   rollback steps: rolling-back · restore:<path> · rolled-back:manifest
// tests/migrate-properties.mjs group 7 stops at every one of them in-process; this driver is the
// real-process kill for the named steps.
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const [root, mode, step] = process.argv.slice(2)
const lib = mod => import(pathToFileURL(join(root, '.weavedoc', 'bin', 'lib', mod)).href)
const { openMine } = await lib('mine.mjs')
const { applyMigration, rollbackMigration } = await lib('cmd-migrate.mjs')
const m = openMine(join(root, '.weavedoc', 'bin'), root)
const hooks = { at: s => { if (s === step || (step.endsWith('*') && s.startsWith(step.slice(0, -1)))) process.exit(9) } }
const r = mode === 'rollback' ? rollbackMigration(m, {}, hooks) : applyMigration(m, {}, hooks)
process.stdout.write(JSON.stringify({ ok: r.ok, error: r.error ?? null, blockers: r.blockers ?? null, problems: r.problems ?? null }) + '\n')
process.exit(r.ok ? 0 : 1)
