# WeaveDoc

**Weave your scattered documents into a single source of truth.**

WeaveDoc is a set of [Claude Code](https://claude.com/claude-code) and [Codex](https://developers.openai.com/codex/) skills + a small runtime that refine the documents a project already has into **one source** — the *mine* — and keep finding the contradictions and gaps inside it until a person has ruled on each. You drop materials in; it converts and declares each one, extracts every fact as a cited card (a verbatim quote, and where in the material it sits), hunts where the cards disagree, and records what is missing. **The machine organises; every ruling is yours.** Whatever you take out of the source is an output: an answer to a question — the base form, `weavedoc-ask` — or a document, the extension, which passes a mandatory fidelity gate before it ships. Another project can read the mine too.

> **No contradiction is the goal, not a guarantee.** An AI does not see everything, so a contradiction can surface late — when a new material arrives, while answering, while writing. What WeaveDoc keeps every time is narrower: **a contradiction is never hidden.** A known one waits in the conflict ledger until a person rules on it — meanwhile no side is made the answer, an answer shows both, and no document ships over it — and wherever one is found it takes the same path: an entry in the ledger, then your ruling.

> **Scope:** WeaveDoc refines materials you supply and vouch for; it does not decide what is true — you do — and it does not write code. Integration with other tools is left to you.

## The problem it targets

- **Scattered sources** — a project's facts live across documents, chats and drafts that quietly disagree, and nobody can say which version is current.
- **Hallucination** — AI tools fill holes with plausible inventions instead of saying a fact is not there.
- **Silent picks** — when sources disagree, a tool picks one and never says it did.

WeaveDoc's answer: one source where every fact is a cited card; every known disagreement surfaced and laid before you one at a time; every gap recorded and consciously filled or accepted; and every output held to one contract — cite the card, show both sides of what is unruled, say a blank is a blank, and send back what it turns up instead of quietly absorbing it.

## How it works

```
refinement — the core, repeated whenever materials arrive
  init (once) → gather → map → verify (cold-checks each hop, reads the index for conflicts) ⇄ your rulings · gaps (what is missing?)

output — on top of the source
  ask                                   an answer from the cards (the base form)
  plan → write → review ⇄ refine       a document (the extension); its final re-enters as a material

whatever an output turns up — a contradiction, a new fact, a correction — goes back to refinement
```

- **Materials first.** Everything is built from materials you provide — files, or a conversation you declare as the source. Each is converted as a mirror (nothing added) and declared on the record, so a material that appeared from nowhere is visible as such.
- **Cards, not summaries.** Every fact becomes a card: a one-line claim over a verbatim quote of its material, with its location, tags, and who authored the value (stated · adopted · derived). A card that exists is canonical; a correction edits it in place.
- **Contradictions never hidden.** verify reads the whole claim index for disagreements — **including where your own sources disagree with each other**. An obvious one goes into the conflict ledger, never onto a card, and is laid before you one at a time; a lesser tension is recorded with both sides and reported, not asked. Until you rule, it blocks any document from shipping, and an answer shows both sides.
- **Gaps known.** gaps records what the source implies but lacks — a "TBD", an undefined name, a count that does not add up — and each one is filled or accepted, never silently passed.
- **One contract for every output.** An answer and a document follow the same rules (`.weavedoc/FORMATS.md`, "The output contract"): cite the card, take no side on what is unruled, say a blank is a blank, carry the labels, disclose what is not yet verified, and send back what turns up. A document's **fidelity gate** checks the first two — grounding and no side-taking — before final, a check that cannot be skipped or edited away. On top of the gate, a cold multi-persona review polishes; it advises and never blocks.
- **The source grows.** New materials, your rulings, and what outputs send back — a finished document re-enters as a material, a fact you state enters when you declare it — keep refining the one source.

## The skills

| Skill | Workflow | What it does |
|---|---|---|
| `weavedoc-init` | setup | First-time setup and reconfiguration. Creates the workspace, `project.md` (the project's character · roles · tone), and `.weavedoc/config.yaml`; plants the harness pointers and hooks. |
| `weavedoc-gather` | refinement | Collect materials from `inbox/` (or a declared conversation), classify each (role + topics), convert to readable markdown, declare it. → `materials/`, `catalog.md`. |
| `weavedoc-map` | refinement | Extract atomic truths from materials one material at a time, tag and classify them; lay each conflict before you for a ruling; correct existing truths on demand. → `truths/*.md`, `truths/changelog.md`, indexes via `reindex`. |
| `weavedoc-verify` | refinement | One cold pass per step — material (원본↔converted.md, one reviewer per material) and truths (each card against its quote, one reading of the whole claim index for contradictions — swept in reads above 300 KB — and a judge pass that asks you only about obvious semantic conflicts). → material `status: verified`, `truths/verify.md`, conflict entries. |
| `weavedoc-gaps` | refinement | Mine completeness register — declared markers, dangling references, count mismatches, peer asymmetry; every gap consciously **filled or accepted**. → `gaps.md`. |
| `weavedoc-ask` | output · answer | Answer a question from the cards under the output contract — every claim cited, both sides of anything unruled, a blank said as a blank; what an answer turns up goes back to map · gather · gaps. **Writes nothing to the mine.** Plants the consumer pointer in another project on request. |
| `weavedoc-plan` | output · document | Propose a document structure (template) + tone + outline, mapping each section to its materials; ask about structural gaps. → `documents/<id>/plan.md`. |
| `weavedoc-write` | output · document | Write the draft from the plan, grounded in materials and cited; queue genuinely-missing necessary facts and ask them. → `draft.md`. |
| `weavedoc-review` | output · document | **Fidelity gate** (mandatory: contradiction / unsupported / missing-required) + cold advisory multi-persona review. → `review.md`. |
| `weavedoc-refine` | output · document | Resolve every fidelity violation (all of them) + advisory findings per the gate; loop until clean. Only a clean gate produces `final.md`. |

## Artifacts

```
project.md              the project: character · roles · tone
inbox/                  drop raw materials here — a queue: gather MOVES each file
                        into its material folder on intake, so an empty inbox = nothing pending
materials/<id>/
  source.<ext>          the original, moved in — the AUDIT layer. A root `.ignore` shields it
                        (and inbox/) from content searches, so a casual grep can never hand you
                        raw, superseded text; open it deliberately by path when auditing
  converted.md          readable markdown + metadata (role · topics · summary)
catalog.md              index of all materials (generated)
truths/
  t<NNN>.md            atomic facts extracted from materials (tagged, with status + provenance; ids zero-padded to 3+ digits: t001, t042, t1000)
  index.md             flat one-line-per-truth index (generated by reindex only)
  tree.md              tag-grouped view for dashboard (generated by reindex only)
  coverage.md          extraction coverage manifest (element → truth ids — the extraction's audit surface)
  changelog.md         append-only run log — what changed, run by run
  verify.md            truths-verification state (run status · verified units · human queue · adjudications)
documents/<doc-id>/
  plan.md               template · tone · outline · section→material map
  draft.md              the draft, improved in place
  review.md             fidelity violations (mandatory gate) + advisory findings
  final.md              the finished document (only through a clean fidelity gate)
questions.md            the open-questions queue (open | proposed | answered)
gaps.md                 the mine completeness register (# Open / # Accepted)
.weavedoc/config.yaml   language · paths · fidelity · review settings
.weavedoc/schema         the format contract (machine SoT; FORMATS.md mirrors it)
.weavedoc/READ.md        the read protocol — how ANY consumer safely reads the mine
.weavedoc/bin/weavedoc.mjs  deterministic checks — validate · pull · impact · status · scope ·
                         readset · adjudicate · intake · attest · seal-review · consecrate ·
                         gaps · census · reindex · retag · version · lang · locale · interview ·
                         activate
.weavedoc/bin/lib/       the runtime's modules (the behavior lives here, not in the entrypoint)
.weavedoc/VERSION        the version (SemVer, bumped every bundle) — the git tag and the
                         CHANGELOG section heading follow this file; identity is `version`'s
                         fingerprint, not the version number
```

**Field names and section headers are fixed English — the parser contract. Content is written in your project's language** (`config.language`, set once at init). Plain language, no coined terms. Artifact spec: [.weavedoc/FORMATS.md](.weavedoc/FORMATS.md). Parser/state architecture: [.weavedoc/PARSER-MODEL.md](.weavedoc/PARSER-MODEL.md).

## Using it

WeaveDoc ships the same ten skills for Claude Code and Codex. To use it in a project:

1. Copy `.weavedoc/` and the skill root for your harness: `.claude/skills/weavedoc-*` for Claude Code, `.agents/skills/weavedoc-*` for Codex, or both for a dual-harness repo.
2. Ask Claude Code or Codex: **"weavedoc init"** — it creates the workspace and `.weavedoc/config.yaml`, plants the matching instruction pointers, and wires both hook surfaces.
3. **Refinement:** drop materials into `inbox/`, then **"gather"** → **"map"**, with **"verify"** after each to cold-check the hop and **"gaps"** to check what is missing. Rule each obvious conflict verify puts before you — or later; it waits in the ledger. Lesser tensions are recorded with both sides, not asked.
4. **Ask:** **"원천에서 찾아줘 — …"** / **"what does the mine say about …"** — an answer from the cards, each fact with its source.
5. **Write a document** when you want one: **"plan the report"** → **"write it"** → **"review it"** (→ **"refine"** until clean).

On Codex, project hooks run only in a trusted project. After init, review `/hooks` once and trust the project when prompted; `.codex/hooks.json` then observes the skill's explicit `activate` handshake and applies the same per-session write gate as Claude Code.

**One writer per mine.** WeaveDoc is a single-writer tool: run one mutating session (and one mutating command) against a mine at a time. Two writers can lose committed work silently — and a lost review seal or verification row is *evidence*, so re-running the command is not the repair (FORMATS.md states the contract and the recovery). The CLI refuses a second mutating command at the door; it cannot see an agent editing mine files directly, so don't point two working sessions at one mine.

**Git worktrees: one mine, named by its root.** A worktree is a checkout of its own, and the runtime finds its mine by walking up from the working directory — so a worktree session would open the worktree's tracked copy (a second mine, outside the original's lock, with its own id allocator) or, where `.weavedoc/` is not tracked, no mine at all. A host that runs sessions in worktrees (Hammoc does) names the ONE mine instead: `WEAVEDOC_ROOT=<original checkout>` for the session, or `node <runtime> --root <dir> <command>` per call (the flag wins over the variable; an empty variable is unset). A named root must hold `.weavedoc/` — otherwise every command refuses with exit 2 rather than fall back to another mine. Every command then takes the mine, its lock (`<root>/.weavedoc/mine.lock` — writing commands from every worktree meet that one lock, and the second is refused exactly as on one checkout), config and schema from that root. The skills and both hook templates spell the runtime `node "${WEAVEDOC_ROOT:+$WEAVEDOC_ROOT/}.weavedoc/bin/…"`: the prefix is empty — today's relative path — unless the variable is set. PowerShell expands that POSIX syntax to nothing, so each skill's platform callout gives the PowerShell spelling; Codex runs hooks through `cmd.exe` on Windows, so its template carries a `commandWindows` twin; and the hook scripts read the variable themselves, so a worktree's own copy of them still judges the named mine. `version` lists `capabilities: root-override` for a host to probe. The agent's own file work follows the same root: every skill — and `READ.md`, and the planted pointer blocks — says that each mine path (`materials/`, `truths/`, `documents/`, `.weavedoc/` …) lies under `$WEAVEDOC_ROOT` when it is set, so the host grants that folder to the session (Claude Code as an additional directory, Codex as a writable root). Hook entries planted before 0.7.7 spell the scripts by a bare relative path; they still work wherever the worktree carries its own `.weavedoc/`, and `validate` names them with `HOOKS-RELATIVE` / `CODEX-HOOKS-RELATIVE` — a notice, never a block — because a repository that does not track `.weavedoc/` needs them replanted (re-run `weavedoc-init`).

**Reading the mine from another project.** A project that only *reads* a mine kept elsewhere — a creative project drawing on the source, say — carries a **consumer pointer** in its `CLAUDE.md` and `AGENTS.md`: `.weavedoc/templates/consumer-block.md` with the mine's native absolute path in place of `{MINE}` (forward slashes — `D:/work/mine` on Windows) (ask `weavedoc-ask`, in the mine's project, to plant it). It names the mine, sends every session to that mine's `READ.md` before any data is read, and spells the lookup `node "<mine>/.weavedoc/bin/weavedoc.mjs" --root "<mine>" pull <term>` — `--root`, because without it the runtime answers from the first mine it finds walking up from the working directory, and a reading project that is a mine itself, or sits inside one, would get its own mine's answer. The host has to let that project's sessions read the mine's folder. Its markers are its own, so a project that is also a mine keeps both blocks, and nothing in the reading project writes to the mine: what its answers turn up goes back through the mine's own project.

**Copy the whole folder, including `.weavedoc/.gitattributes`.** It pins LF for everything under `.weavedoc/` **in your repository**, and it is load-bearing: this repo's own root `.gitattributes` does not travel with a copied folder, so without it a Windows clone under the default `core.autocrlf=true` rewrites the runtime's bytes. Measured on a real mine: 97 CR bytes in `schema`, 381 in the entrypoint, the fingerprint moving `ea390a9e0fbc` → `d1324e0a09b7`, and `validate` reporting 372 problems on a mine that is clean. (The parser no longer breaks on a CRLF schema since bundle `2026-08-07.8`; the pin is what keeps the FINGERPRINT comparable across machines.)

**Empty configured directories need a marker.** Git stores files, never directories, so a `documents/` that holds nothing yet is simply absent from a clone and `validate` then blocks with `CFG-PATH-MISSING`. `weavedoc-init` writes a `.gitkeep` into each configured path for this reason; if you built the mine by hand, add them.

**Keeping installs in sync.** `node .weavedoc/bin/weavedoc.mjs version` prints four lines: the **version** (`.weavedoc/VERSION`), the **fingerprint** (bin+schema content hash — compare THIS, two installs can share a version while their bin differs), the **schema version** this runtime reads, and the **capabilities** a host can probe for instead of comparing versions (`root-override` — see *Git worktrees* above; `version --json` carries the same list). Releases add a SemVer tag whose bundle manifest covers every behavior-deciding file. If you evolve the skills/runtime *inside* a project (the testbed pattern), backport here and bump `VERSION` — the runtime once grew two weeks ahead inside a testbed while this repo went stale.

**One version for every bundle.** `VERSION` is SemVer and moves on every bundle, so it is the CHANGELOG section heading and the git tag, and there is no second label to keep in sync. `tests/doccheck.sh` ties `VERSION` to the CHANGELOG's top section on every regression sweep, and the release job refuses to publish a tag that is not `v` + `VERSION`. (Before v0.6.6, `VERSION` held a date stamp and the release version existed only in git tags.)

## Deterministic checks

`.weavedoc/bin/weavedoc.mjs` ships a dependency-free checker — **the mechanical floor under the AI fidelity gate.** It needs **Node 18+** and nothing else: `node:fs`, `node:path` and `node:crypto` only, no `package.json`, no `npm install`. Deployment is unchanged — copy the folder.

> **One runtime now.** The original Bash implementation at `.weavedoc/bin/weavedoc` was the parity reference this one was graded against; it shipped alongside for exactly one release and was removed in bundle `2026-08-05.3`. The two agreed on the whole regression suite, on 350 broken mines command by command, and on the resulting bytes on disk for every write command — that last comparison is pinned in `tests/baseline/parity-final-2026-08-05.md`, so "were they really the same" has an answer that does not depend on anyone's memory.
>
> On Windows, invoke through **PowerShell** rather than Git Bash: Git Bash pays ~290ms per process to emulate Unix (373ms vs 80ms for one invocation). Never wrap it in a `.ps1` — the execution policy applies to `.ps1` files and a downloaded one is blocked under `RemoteSigned`, while `node script.mjs` is not subject to it at all.
>
> Linux, Windows and macOS all gate the release.

- `validate` — format + truth coherence (schema v3): the version gate first (a non-v3 mine gets ONE answer — which migration path — and no verdict about anything else), the two state files present and parseable (`STATE-MISSING`/`STATE-MALFORMED` — unreadable state never reads as empty), open conflicts block (`CONFLICT-OPEN`), frontmatter/ids, no card wears a v2 state field (`TRUTH-V2-FIELD`), catalog ↔ materials orphans both ways, every truth `source` resolves to a live material (a `retracted` material grounds nothing — re-ground or delete the card), `provenance` enum valid and `derived` truths show their `derived_from` chain, **each truth's body appears verbatim in its source** (the anti-laundering seal), every `required_tags` tag has at least one truth, `index.md` ↔ truth files in sync both ways, `truths/coverage.md` cross-checks, `origin: research` materials carry `url`+`retrieved_at` and their truths are not `provenance: stated`, every Human queue state word is one the schema declares (`open`, or `ruled` — the only closing word; `HQ-STATE`) and every `[open]` entry carries an ownership tag, no `final.md` ships with a non-empty `# Fidelity violations`. Exits non-zero with the list.
- `census` — the mine's authoritative statistics: truth files vs index entries and `coverage records N/M of TOTAL (K legacy-exempt)`, plus the materials behind the shortfall — `→ unmapped:` (no coverage record, no card) and `→ no coverage record, cards exist:` (mapped before coverage; a ruling, not extraction) — the raw total is always shown, because `16/26` and `16/16 (+10 exempt)` describe the same mine and a reader comparing two reports would otherwise see progress that never happened. (No status tallies and no numbering-hole ledger since schema v3: every existing card is canonical, and a hole is the allocator's normal trace of a deletion, never a question.) **`coverage records` counts materials that hold at least one line in `truths/coverage.md`; it is a ledger count, not a completeness warranty** — one recorded element out of fifty still counts the material. "Is everything that should be extracted here?" is a different axis, owned by `weavedoc-gaps` and the truths verify lane. Skills report these numbers, never eye-counts.
- `reindex [--check]` — regenerates `truths/index.md` + `tree.md` from truth frontmatter; the **only** writer of those files (`--check` diffs without writing).
- `retag <old> <new> [--dry]` — renames/merges a tag across truths `tags` / `required_tags` / `scope_tags`, then reindexes; free-text mentions are listed for review, not rewritten.
- `pull <term>` — protocol-correct mine lookup for consumers *outside* the pipeline (creative sessions, other tools, `weavedoc-ask`, another project through `--root`): searches claims+tags and card bodies in one pass (index matches first, body-only labelled below); every card it lists is canonical (schema v3 — an undecided disagreement lives in conflicts.json and blocks shipping, never wears a card), with `as_of` / derived / plan-stage / retracted-source labels attached. See `.weavedoc/READ.md`; `init` plants byte-identical pointer blocks in `CLAUDE.md` and `AGENTS.md`, and `validate` warns (`CLAUDE-BLOCK-STALE` / `AGENTS-BLOCK-STALE`) when either pointer is no longer the one this bundle ships — it is injected before any file is read, so a stale one primes rather than merely misinforms.
- `gaps` — the mechanical declared-marker scan (미정/TBD/unchecked checkboxes) that floors the `weavedoc-gaps` skill.
- `impact <material-id>` — which truths were extracted from a material and which documents cite it (the blast radius when a source is superseded or re-opened).
- `scope` — what a verify round still owes, split by evidence class: **verified (digest-bound)** — a `truths/verify-ledger.tsv` row whose sha256 matches the unit's current bytes · **legacy-unbound** — a digest-less v1 record (a material's own `status: verified`, or a markdown `## Verified units` row) that is preserved history but binds no bytes · **stale** — digest mismatch, the unit changed after verification · **failed** · **unverified**. A round owes `unverified + stale + failed`; legacy-unbound is re-verified by risk priority, not wholesale. It also prints the **intake** lane — `declared (digest-bound) · no-source · legacy-unbound · stale · undeclared` — and this is where the intake digests are actually compared, because it is the command that re-reads every original (`validate` and `census` report row presence only, and say so). The verify skill reads its round scope from here rather than deciding it — asked which truths a round owed, a real run answered "all of them" and put five cold reviewers across 264 truths, three rounds deep, when the answer was 40.
- `readset [--kb <n>] <dir> [<tNNN>...]` — what verify's reading pass reads, computed from `scope` (ids named after `<dir>` join the scope: legacy-unbound cards a run re-covers by risk). Up to 300 KB the claim index is read **whole** by one reader and the command only says so. Above it, it writes one file per read into `<dir>` (new or empty, outside the mine): a group of the scope's cards under `## Scope`, a chunk of the rest of the mine under `## Mine`, each read within the bound, so that **every scope card meets every card outside its group in exactly one read**, and the cards of one group meet in each of its reads — a whole-mine scope included, its groups each meeting the groups before them. Beside the reads it writes `groups.txt`, one line of ids per group: verify finishes a large run one group at a time and attests each group's line as it lands, so a run that stops resumes at the first group still owed and reads nothing twice. Nothing is picked: measured on a 2,617-card mine, choosing each new card's nearest cards lost a user's instruction card at rank 360, while sweeping found every planted conflict. Similarity only decides which cards share a chunk. Read-only for the mine. Refuses, naming the cause: a stale index (`reindex` first) or a truth file the index cannot represent, an owed card with no index line, a card line too large for any read, a directory inside the mine (however spelled) or not empty, a directory it cannot write. `--kb` moves the bound (the suite uses it; verify does not).
- `adjudicate <verdicts.jsonl> [--findings <findings.jsonl>]` — applies verify's judge verdicts, one JSON object per line and a closed key set (`verdict`, `cards`, `issue`; `lines` for a side no card holds — its quote checked verbatim against the material, as a card's is — `tighter` on a bind, `fix` on an artifact, `said` for the user's words). `record` · `bind` · `scoped` · `compatible` · `same` · `wrong` · `ruled` become one line each in `truths/verify.md` `## Adjudications` (found by the shared section scanner), carrying the open run's number, one judge verdict per pair per run; an `ask` becomes a conflict-ledger entry in map's three shapes, built from the cards' own claims, sources and quotes (ids from the allocator), plus an `[asked]` line, so neither a re-application nor one after the user ruled opens the pair again; an `artifact` (a card misstating its quote) and a `same`'s corroboration are listed as map's work. All or nothing — one bad line and nothing is written — and a stopped run is applied again safely. With `--findings`, the verdicts must number the findings. Prints the funnel (count per verdict) the verify report sums. Only inside an open run (`truths/verify.md` `in-progress`).
- `intake [--no-source] <material-id> <note>` — the **declaration** write path, and the mine's only mechanical gate on what comes IN. It records that something was handed over — a tree digest over every `source.*` in the material folder, how many files it covers, and a note saying how it arrived — as an append-only row in `materials/intake-ledger.tsv` (last row per id wins, so a re-declaration is an append). What it closes: the agent that writes a material also writes the cards citing it, so an **invented** material is structurally perfect — quotes match, coverage closes, seals pass — and every check downstream of a forgeable root only states the forgery more confidently. It does **not** prevent fabrication (an agent can invent a `source.md` and declare it); it takes fabrication off the *default* path and makes it visible: a silent file write becomes a command, a row, and a digest bound to bytes that had to exist. `--no-source` is the ruled exception for a material with no original to bind to — it demands the ruling in the note, binds no bytes, and is counted apart everywhere. `validate` warns `MAT-UNDECLARED` for a material with no row (**a warning, never a block** — every mine predates the ledger, and a check that reddens every project is a check nobody reads); a pre-ledger backlog is bound in place with `--anchor-existing`, one deliberate act by a person.
- `attest <verified|failed> <round> <standard> <id...>` — the verification write path: computes each unit's digest (the one spelling of the hash rule — truth = whole file; material = `converted.md` minus its lifecycle `status:` line), appends sidecar rows (append-only, last row per id wins), and mirrors a readable line into `## Verified units`. All-or-nothing on an unresolvable id; a retracted material is refused (the material lifecycle survives v3 — every truth card that exists is attestable).
- `seal-review <doc-id> [draft|final]` — pins a finished review round to the exact bytes it reviewed (`reviewed_digest`) and the ground its verdict rests on (`review_context_digest`: cited truths, their sources, config, schema). `validate` hard-fails a final whose bytes or context differ from its sealed review; a digest-less (v1) review reads as legacy-unbound — shown, non-blocking.
- `consecrate <doc-id>` — the only write path to final: re-checks the gate with validate's own reader, verifies seal + draft + context, stages a candidate on the same filesystem, runs **one** full validation with the candidate in place, and atomically promotes — any failure preserves the original final byte-for-byte.
- (There is no migration command. The v2→v3 migrator retired in 0.6.15, the way the v1 path did before it: **pinned to the last bundle that carried it** — v0.6.14, commit `ccdd8f8`. A v2 mine is refused toward that checkout by the version gate; a v1 mine toward the v0.5.21 bridge (commit `a1c3687`) first. See [UPGRADING.md](UPGRADING.md).)
- `conflict list | add <entry.json> | remove <cNNN>` — the open-disagreement ledger (`.weavedoc-state/conflicts.json`). Detection is the AI's judgment and arrives already made; the ruling is the human's and never happens here — `add` records a disagreement (payload as a JSON file, prose never rides argv; the id is granted by the allocator so a caller can neither pick nor reuse a number), `remove` records that a ruling was applied elsewhere, by deleting the entry. Every open entry blocks shipping.
- `alloc <conflict|material|truth>` — grant the next id from the monotonic allocator (`.weavedoc-state/id-sequences.json`) and print it. Skills never mint ids by max+1 scanning: canonical-current deletes cards, and a rescanned highest-deleted number would point an old citation at a different fact.
- `status` — each document's stage and its next step, plus the open Human-queue split (you decide / recommendation ready / machine can just do). `status --open` lists the waiting items themselves — every open conflict · question · Human-queue entry · fidelity violation · gap, one line each, through the same judges validate uses (the register reader, the gate's own body reader, the one Human-queue classifier the counters share) — so a closing report can paste the list instead of re-composing it. `version` — version · fingerprint · schema version · capabilities. It closes with **where you are and what you could start**: a `phase:` line (mine-building · document-writing, with the documents in flight) and an `available` block naming every action with work ACTUALLY waiting — files in the inbox, materials with no coverage record and no card (the same judgment census prints — a material done with zero cards is not map work), units with no verification record, a document mid-pipeline — each with its reason. It **lists, it never picks**: WeaveDoc has no obligatory order, so choosing among what is available stays the user's, and an action with no reason is simply absent (a block that named every legal skill would name nearly all of them, always). The verify entry is deliberately the WEAKER claim and says so — `scope` owns the verdict that compares digests.
- `lang` — the project's prose language from config (skills read every reply's language from this). `locale` — the OS language probe init uses for its default (a short code + exit 0, or empty + exit 1 meaning "init should ask").
- `interview [claude|codex]` — init's fixed setup questions as two ready-made payloads for the active harness (`AskUserQuestion`, or Codex's `request_user_input_async` — its default mode refuses `request_user_input`). The step it removes is an agent hand-encoding Hangul on the way into a tool call: the Claude form is **entirely ASCII**, every Korean character pre-escaped; the Codex form is plain UTF-8, because Codex shows command output inside a JSON string, where escapes arrive doubled. In both forms the labels are the config values; Codex's options are bare labels, so each option's description is listed in the question text. Like `version`/`lang`/`locale` it opens no mine and takes no schema-version gate.
- `activate <weavedoc-skill>` — Codex's explicit session handshake. The command itself is side-effect-free; the project `PostToolUse` hook receives the session id and records the same short-lived ownership lease that Claude Code derives from its `Skill` event.

**The `examined:` line.** Every `validate` run prints, before its verdict, what it actually looked at:

```
  examined: materials 27 · truths 255 (255 sealed) · documents 1 (1 consecrated, 1 gate-checked)
```

It decides nothing — it exists so that *"I did not look"* stops looking like *"I looked and found nothing"*, which is what a redirected `paths`, an unreadable schema, an empty `source:` and an unclosed frontmatter all used to produce, each of them next to a tick. Read it as:

- **`N sealed`** — truths whose body was found verbatim in its source. This is the only N/N the tool produces, and it is the number a report quotes as the mechanical guarantee.
- **`N seal FAILED`** — checked and NOT found. Never folded into `sealed`. (There is no exempt bucket: every v3 card is canonical and owes a seal — `N NOT checked` appears only when a card was never checked at all.)
- **`← N NOT checked`** — the seal never ran on them. This marker means only that, and any count above zero is worth chasing: it is the shape every silent-zero leak takes.
- **`N gate-checked`** / **`← N NOT gate-checked`** — consecrated documents whose fidelity gate the reader could actually open, versus ones where it could not.

The AI gate judges *meaning*; `validate` enforces *form and truth coherence* — a miss in one is caught by the other. Format SoT: `.weavedoc/schema`.

## Design docs

- [METHODOLOGY.md](METHODOLOGY.md) — the *what and why*: the principles and the reasoning behind them.
- [WORKFLOW.md](WORKFLOW.md) — the *how*: the steps, and how the skills are divided.
- [.weavedoc/FORMATS.md](.weavedoc/FORMATS.md) — the artifact formats (parser contract).

## Status

Working, half-proven. The refinement side (gather · map · verify · gaps) is battle-tested on a real project mine holding thousands of cards — most rules in the skills cite an actual failure they now prevent — and that use is also why refining is the center: the mine served as a source to draw from long before it produced a single document. `weavedoc-ask` is new in 0.8.0 and has not met a real mine yet. The document side (plan · write · review · refine) is implemented and its mechanical spine (seal → consecrate → gate digests) is regression-covered end-to-end, but no real document has been driven through the skills yet. Expect rough edges there.

## License and the name

The code is licensed under [Apache-2.0](LICENSE) — use it, modify it, fork it, ship commercial things with it.

The **name** is handled separately, as Apache-2.0 grants no trademark rights (§6): "WeaveDoc" is a trademark of Sooho Choi, and [TRADEMARK.md](TRADEMARK.md) says what that means in practice. The short version: **don't brand your product or fork "WeaveDoc"** so that people mistake it for the official one — but *functional* use of the name is expressly allowed, including the `.weavedoc/` directory, the `weavedoc-*` skill names, the `weavedoc` command, and factual statements like "based on WeaveDoc" or "compatible with WeaveDoc". A fork should not have to rename its own directories, and it doesn't.

---

*You declare the sources and rule on what disagrees; WeaveDoc weaves them into one source and never hides a contradiction.*
