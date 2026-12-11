#!/usr/bin/env node
// Fault injection for retag's transaction boundary, for the NODE runner. 0.12.0: on schema 4
// retag is ONE truth apply (cards, project.md required_tags, every plan's scope_tags), so its boundary is
// truth apply's — the marker holding every planned file's before and after bytes, then the writes. This
// harness stops the process dead at one of truth apply's steps (`marker`, or `file:<n>` — after the n-th
// planned file is written), exactly as a crash would; the case then checks what `truth abort` and
// `truth resume` do with what is left. (0.11's write/restore seam drove v3 retag's own backup-and-
// rollback; that transaction is gone with v3 retag, and truth apply's replaces it.)
//
//   node tests/retag-faultinject.mjs <old> <new> <stop-step>
//
// The seam is cmdRetag's `ops` argument, which forwards `at` to truth apply's hooks; the CLI passes the
// real ops, which have none. No runtime switch, no environment channel. Exits 9 at the stop.
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { openMine } from '../.weavedoc/bin/lib/mine.mjs'
import { cmdRetag, realOps } from '../.weavedoc/bin/lib/cmd-retag.mjs'
import { cmdReindex } from '../.weavedoc/bin/lib/cmd-reindex.mjs'
import { cmdValidate } from '../.weavedoc/bin/lib/cmd-validate.mjs'

const SCRIPT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', '.weavedoc', 'bin')
const [oldTag, newTag, stop] = process.argv.slice(2)
if (!oldTag || !newTag || !/^(marker|file:[0-9]+)$/.test(stop ?? '')) {
  process.stderr.write('usage: retag-faultinject.mjs <old> <new> <marker|file:N>\n')
  process.exit(2)
}

const mine = openMine(SCRIPT_DIR)
const outln = s => process.stdout.write(Buffer.isBuffer(s) ? Buffer.concat([s, Buffer.from('\n')]) : s + '\n')
const errln = s => process.stderr.write(s + '\n')
const ops = { ...realOps, at: s => { if (s === stop) { process.stdout.write(`stopped at ${s}\n`); process.exit(9) } } }
process.exit(cmdRetag(mine, outln, errln, [oldTag, newTag],
  () => cmdReindex(mine, () => {}, () => {}, []),
  collect => cmdValidate(mine, collect, false),
  ops))
