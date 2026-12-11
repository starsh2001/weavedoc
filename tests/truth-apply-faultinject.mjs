// Fault-injection driver for `weavedoc truth apply` and schema-4 `adjudicate` (current-truth plan
// §9.3). Runs the command on the mine given, through the shipped module, and KILLS the process
// (exit 9) the moment the named step is reached — the stand-in for a power cut. Never called by
// production code; only the property suites spawn it.
//
//   node tests/truth-apply-faultinject.mjs <mine-root> <change.json> <step>
//   node tests/truth-apply-faultinject.mjs <mine-root> <verdicts.jsonl> <step> adjudicate
//   steps: marker · file:<i> (after the i-th file of the plan is written)
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const [root, input, step, mode] = process.argv.slice(2)
const lib = mod => import(pathToFileURL(join(root, '.weavedoc', 'bin', 'lib', mod)).href)
const { openMine } = await lib('mine.mjs')
const m = openMine(join(root, '.weavedoc', 'bin'), root)
const hooks = { at: s => { if (s === step) process.exit(9) } }
if (mode === 'adjudicate') {
  const { cmdAdjudicate } = await lib('cmd-adjudicate.mjs')
  const rc = cmdAdjudicate(m, s => process.stdout.write(`${s}\n`), [input], hooks)
  process.exit(rc)
}
const { applyChange } = await lib('truth-apply.mjs')
const r = applyChange(m, JSON.parse(readFileSync(input, 'utf8')), hooks)
process.stdout.write(JSON.stringify({ ok: r.ok, error: r.error ?? null, errors: r.errors ?? null }) + '\n')
process.exit(r.ok ? 0 : 1)
