# WeaveDoc workflow and skills

> This document defines how WeaveDoc actually runs — the two workflows, their steps, what each produces, and how the skills are divided.
> The *why* lives in [METHODOLOGY.md](METHODOLOGY.md); the artifact formats live in [.weavedoc/FORMATS.md](.weavedoc/FORMATS.md) (the parser contract).

---

## 1. The big picture

WeaveDoc keeps **one source refined from your materials** — the mine — and draws every output from it. Two workflows share that source:

```
refinement — the core, repeated whenever materials arrive
  init (once) → gather → map → verify (cold-checks each hop, reads the index for conflicts) ⇄ your rulings · gaps (what is missing?)

output — on top of the source
  ask                                   an answer from the cards (the base form)
  plan → write → review ⇄ refine       a document (the extension); its final re-enters as a material

whatever an output turns up — a contradiction, a new fact, a correction — goes back to refinement
```

### Refinement — the core

The work that builds and keeps the source. gather brings materials in — converted as mirrors, classified, declared; map extracts cited cards; verify cold-checks each hop and reads the whole claim index for where the cards contradict each other; you rule on the obvious conflicts, one at a time, and the machine records the rest; gaps records what is missing so each gap is filled or accepted. It repeats as materials arrive, and its goal is one state — a **settled** source: as far as anyone currently knows, every material in and declared, every fact extracted or deliberately skipped, every known contradiction ruled (or deliberately put off by you), verification done to the standard you set, every gap decided, the work committed. A contradiction or a missing fact found later re-opens the part of the source it touches. That is normal operation, not failure. (`status` still names this work by its older label, `phase: mine-building`.)

Materials enter through several channels — a dropped file (`inbox/`), a **declared conversation** that gather distills (`origin: conversation`), an ask-loop answer (`user-answer`), or a finished document (`prior-doc`) — all converted, classified, and cited the same way. Whatever the channel, the user must *declare* the source; WeaveDoc never absorbs one unasked.

**That declaration is now written down, not remembered.** `gather` runs `weavedoc intake` for every material, which records a digest over the original's bytes in `materials/intake-ledger.tsv`; `validate` warns (`MAT-UNDECLARED`) about a material with no such row. This is the only mechanical question asked about where a material's bytes came from, and it exists because everything downstream checks the *cards against the material* — so a material the AI invented passes every one of those checks, having written both halves. It does not prevent an invention; it takes the silent path away and leaves a record.

### Output — answers first, documents on top

Everything drawn out of the source is an output, and every output follows the **output contract** ([FORMATS.md](.weavedoc/FORMATS.md), "The output contract"): cite the card; take no side on a disagreement still in the conflict ledger (an answer shows both sides, a document holds the point for your ruling); say a blank is a blank; carry the labels; disclose the cards verification still owes; and send what the output turns up back to refinement instead of fixing the source.

- **An answer** (`weavedoc-ask`) — the base form. The question is looked up with `pull`, the cards it leans on are read (their sealed bodies, not just their claims), the two open lanes are read once (`status --open` for the ledger, `scope --json` for what verification still owes), and the answer is laid out with each fact's source. It writes nothing to the mine.
- **A document** (plan → write → review ⇄ refine) — the extension: a set of questions answered under a format, a tone and a review. The fidelity gate (§3) checks the contract's grounding and no-side-taking rules before a document ships, and only a clean gate produces `final.md`. (`status` names a document in flight `phase: document-writing`.)
- **Another project** — a query from outside. A project that reads a mine kept elsewhere carries a consumer pointer (`.weavedoc/templates/consumer-block.md`) that sends its sessions to the mine's `READ.md` and spells the lookup with `--root`.

### The way back

Three loops close the line into a cycle:
- **Ask loop** — WeaveDoc asking you, not you asking it (that is `weavedoc-ask`): when a document needs a necessary fact the materials lack, WeaveDoc asks, and your answer becomes a cited `user-answer` material.
- **Growth loop** — a finished `final.md` re-enters as an `origin: prior-doc` material, so the declared source grows — and the gate is the membrane: no document carrying a known contradiction re-enters.
- **Return from any output** — a contradiction found while answering or writing becomes a conflict-ledger entry — recorded by the document step that found it, or by map for an answer — and waits for your ruling; a fact or a correction you state while asking enters through gather and map once you declare it. An output never fixes the source itself.

Each step is its own skill, invoked by natural language. State lives on disk (`status` frontmatter); you advance by doing the next thing, and the human gates still pause you (structure approval, the ask batch, the final confirm).

---

## 2. The ten skills

Refinement is four skills plus init; the outputs are ask and the four document steps. verify and gaps are on-demand lanes that guard the mine between steps — but skipping `verify truths` costs the cross-card conflict check: map no longer hunts across cards, so a mine refined without it meets its contradictions only when a document's gate (A0) or an answer runs into them.

| Skill | Workflow · step | What it does | Out |
|---|---|---|---|
| `weavedoc-init` | setup · 0 | First-time setup. Captures the project's character (roles · tone · language) and the per-project knobs (fidelity·conflicts·review) so later steps run autonomously. | `.weavedoc/config.yaml`, `project.md`, workspace folders |
| `weavedoc-gather` | refinement · 1–2 | Intake `inbox/` — or a **declared conversation** — move in (inbox is a queue; outside sources are copied) / distill, convert to readable markdown (a **mirror** — nothing added), classify (role + topics + stage), **declare** (`weavedoc intake` — a digest over the original, or the ruled `--no-source`). Also owns **material retraction** (mark `status: retracted`, never delete; map re-grounds or removes the truths it grounded). | `materials/<id>/`, `catalog.md` |
| `weavedoc-map` | refinement · 3 | Extract truths from materials one material at a time, tag and classify them — the cross-card hunt is verify's (§4). Every value carries its author (§5). Also the entry point for **correcting** an existing truth (by re-grounding, never retyping), and the one that records a contradiction an answer found. | `truths/*.md`, `truths/coverage.md`, `truths/changelog.md`, indexes via `reindex` |
| `weavedoc-verify` | refinement · gate on 1–3 | One cold pass per step — `material` (원본↔converted.md, one reviewer per material) · `truths` (each card against its quote · one reading of the whole claim index for contradictions, swept in reads above 300 KB · a judge pass that puts only obvious semantic conflicts to the user) (§4). No rounds, no lens panel, no confirmation delta (§5). | material `status: verified`, `truths/verify.md`, conflict entries |
| `weavedoc-gaps` | refinement · coverage | Mine completeness register — declared markers, dangling references, count mismatches, peer asymmetry; every gap consciously **filled or accepted** (never a hard block). | `gaps.md` |
| `weavedoc-ask` | output · answer | Answer a question from the cards under the output contract — every claim cited, both sides of anything still in the ledger, a blank said as a blank, unverified grounding named; hand what the answer turns up to map · gather · gaps; plant the consumer pointer in another project on request. | nothing in the mine |
| `weavedoc-plan` | output · document 4 | Propose a structure + tone + section→material map; ask about structural gaps. | `documents/<doc-id>/plan.md` |
| `weavedoc-write` | output · document 5 | Draft section by section, every claim grounded and cited; check the open-conflict lane (`status --open`) before leaning on contested topics; queue necessary missing facts and ask. | `draft.md` |
| `weavedoc-review` | output · document 6 | The **fidelity gate** (mandatory) + a cold **advisory** panel (§3). | `review.md` |
| `weavedoc-refine` | output · document 7 | Resolve every fidelity violation + advisory findings per the gate; loop to a clean gate; only then `final.md`. | `final.md` |

---

## 3. Review: the fidelity gate + the advisory panel

Step 6 runs in two distinct passes — keep them separate, because one is the document's warranty and the other is polish.

### A. The fidelity gate — mandatory, not editable, never skipped

Runs first, always (even at `review.scale: skip`, which skips only the advisory panel). Its findings are **facts, not opinions**: never triaged down, never adjudicated away; any open one blocks `final.md`. In priority order:

- **A0 · Conflict detection — the #1 job.** The top priority of the whole review, with the most effort. Do **not** merely trust the open-conflict store — *actively re-hunt*: grep truths by tag, cross-check every structured fact against same-tag truths, exhaustively (depth per `config.conflicts.detection`). A violation is a claim citing a truth targeted by an open conflicts.json entry, a silent pick between an entry's candidates, or a truth-vs-truth contradiction the map missed (which becomes a new entry, never a card stamp).
- **A1 · Grounding.** A claim that traces to no material, or whose citation is invalid.
- **A2 · Completeness.** *Only if* `config.fidelity.completeness: required` — a required element/section absent.

Findings are written to `review.md` `# Fidelity violations` as `- [<kind>] <where> — <what>`, kind `contradiction | unsupported | missing-required`.

### B. The advisory panel — optional, editable

Cold, empty-context persona subagents run in parallel, each told "find flaws; assume there's a problem": **logic · gap-finder · reader-proxy · editor · breaker**. Counts/effort scale by `config.review.scale`. An over-strictness triage by a separate cold *defender* subagent (mandatory at `standard` and `full`; KEEP / DOWNGRADE / DROP) drops nitpicks — **applied to advisory findings only, never to fidelity violations**. Written to `review.md` `# Findings` with severity `critical | should-fix | nice-to-have`; `adjudications` record dropped/accepted advisory calls so a later cold round doesn't re-litigate them.

### The deterministic floor

`weavedoc validate` mechanically confirms the invariants the gate rests on (§6). The AI gate judges *meaning*; `validate` enforces *form and graph*. A non-zero exit is a blocking violation regardless of the AI pass — a miss in one is caught by the other.

---

## 4. Conflict handling (source-vs-source)

Handled across verify (detect + judge), the ledger (record), the human (rule), map (apply), and
validate (block shipping) — the slice-1 division of labour: meaning is judged by the AI, decisions
are the human's, and the machine keeps the ledger and pulls the tripwire.

1. **Detect** (`verify truths` — the AI's judgment, 0.9.0): one cold reader takes the whole claim
   index (above 300 KB one reader per `readset` read, every new card meeting every other card once)
   and lists where the cards cannot all be taken at face value; a cold judge rules each find. Only an **obvious semantic
   conflict** goes on to the ledger and the human; a lesser tension, two rules that both bind (the
   tighter named), two values true in different scopes, a compatible pair or one fact stated twice
   is recorded in `truths/verify.md` `## Adjudications` and reported in one line, never asked, and a
   card that misstated its own quote is corrected instead. `weavedoc adjudicate` writes all of it
   from the judge's verdict file (0.10.0). Measured on a 100 KB mine: the reading found all six known tensions for a tenth of what
   per-tag cross-checks spent finding fewer. Detection is not verify's alone — map records a
   disagreement it meets while extracting, write checks before it cites, review's A0 re-hunts, and
   an answer can find two cards disagreeing (`weavedoc-ask`). Every such find comes to this same
   ledger: write and review record theirs through the CLI, and an answer, which writes nothing,
   hands its find to map. No contradiction is a goal, and a late find is the method working.
2. **Record** (the machine's ledger): a detected disagreement becomes an entry in
   `.weavedoc-state/conflicts.json` — targets (the standing cards, `[]` when nothing is
   settled), candidates (each claim with its source, losslessly), created. No card changes.
   The machine never settles a winner on its own — no authority order, no date order, no
   recency (a `(추천)` in the ask is advice, never an application). While any entry is open,
   `validate` is nonzero and `consecrate` refuses.
3. **Rule** (the human): laid before them **one entry at a time** through the decision loop
   (FORMATS, "The decision loop") — the disagreement in words with ids last, a recommended
   option allowed, a free-form answer always open; stopping mid-docket is normal, and a later
   run resumes from `status --open`. The rulings: keep the current value · adopt a candidate ·
   same fact (one fact, both groundings) · scoped (both valid at once, each with its scope in
   the claim) · replaced (one value replaced the other) · record (the statement itself is the
   subject) · bind (both constraints hold; the tighter governs) · reject all. Two statements
   disputing one current value are never kept side by side as "A says / B says".
4. **Apply** (`map`, on the ruling): ONE `truth apply` change — the fact put, scoped,
   corroborated or deleted, and the entry removed in the same change. The fact's history keeps
   the earlier value, the ruling and the removed entry whole; the current card holds only the
   current fact. A rejected value that comes back is compared fresh, with that history read.

On schema 4 a fact carries no conflict state: a fact an open entry targets is `pending` in
every read (never an answer), and the entry — not the card — is what blocks. See
[.weavedoc/FORMATS.md](.weavedoc/FORMATS.md).

---

## 5. Who authored a value — provenance and the confirmation surface

The fidelity gate keeps the record faithful to the sources. This layer guards the **other door** — machine output entering the human's record — where a testbed run showed every major failure walks in: proposed values recorded like user statements, silently-chosen conventions riding into computed "facts", interpretations hardened into negative propositions.

- **Provenance on every truth** — `stated` (the source says it) / `adopted` (machine proposed, user adopted — the adoption exchange preserved in the source material) / `derived` (machine computed — must carry `derived_from` + `assumptions` for every premise no material states, and time-varying claims an `as_of` phase/date anchor). "The machine never silently picks" must hold **in the files**, not just in chat.
- **A run log** — `truths/changelog.md`: map · verify each append their run's delta (added / edited / removed, each with its provenance tag; `superseded:` is a v2-era spelling kept readable in migrated logs).
- **No confirmation delta, and never "정확합니까?"** (0.9.0). verify no longer renders every added card for the user to confirm — a measured run put 112 cards in front of the user at once. What the machine decided **alone** (`derived` values, hardened hedges, machine-made negative propositions) is noticed in one line in the closing report; an `adopted` value the user chose in a visible exchange is **never re-asked** — what it was owed was proof of faithful transcription, paid in place at application time (0.6.13's confirmation-axis correction, kept). The cards themselves are checked against their quotes by verify's cold fidelity pass, and the mechanical guarantee is stated ("축자 인용 존재는 validate가 N/N 확인").
- **The closing report carries the open items themselves.** Whatever a run leaves waiting on the human — conflicts, questions, Human-queue entries, fidelity violations, gaps — is stated in the closing message: what it is · the issue in one line · what's needed, the file path as reference after the substance, never instead of it. "questions.md를 확인하세요" alone is the same no-reviewable-surface failure moved to the handoff (ruled 2026-08-06; every skill carries the rule as "Surface, don't point"). `weavedoc status --open` prints the full list mechanically — the closing report renders that output, never a from-memory recount.
- **Verification never moves its own baseline** — a pass fixes the conversion, never `source.*`; new information enters as a correction material, machine annotations only as marked `> [note]` / `> [machine-note]` lines in converted.md.
- **Adjacent record guards, same door.** `provenance: adopted` keeps a machine-originated value the user waved through traceable as machine-originated — adopted/derived truths form the priority re-verify set. Material `stage` (`plan` | `applied`) stops plan/proposal content masquerading as usage history. `questions.md` runs `open → proposed → answered`, and `answered` requires a quotable user utterance recorded with the entry — silence is never confirmation.

---

## 6. Deterministic checks (`.weavedoc/bin/weavedoc.mjs`)

A dependency-free checker — the mechanical floor under the AI gate. Requirement: **Node 18+**, and nothing else (`node:fs`, `node:path`, `node:crypto` only — no `package.json`, no `npm install`). The bash 4 + GNU awk/sed floor belonged to the runtime this replaced, deleted in bundle `2026-08-05.3`. Linux, Windows and macOS all gate the release. Format source of truth is `.weavedoc/schema` (which `FORMATS.md` mirrors).

- **`validate`** — format + truth coherence, exits non-zero with the list:
  - required frontmatter · enums · `id` matches filename · role ∈ project roles;
  - catalog ↔ materials (orphans both ways);
  - every truth `source` resolves to an existing material;
  - **no v2 state field on any card** (`TRUTH-V2-FIELD`: `status`/`conflict_with`/`resolution`/`superseded` — state growing back onto cards is discarded machinery returning);
  - **the state files parse or everything stops** (`STATE-MISSING`/`STATE-MALFORMED` — an unreadable conflicts store never reads as "no conflicts");
  - **any open conflicts.json entry blocks shipping** (`CONFLICT-OPEN`), and dangling entry references are named (`CONF-TARGET-DANGLING`/`CONF-SOURCE-DANGLING`);
  - **the allocator is never behind the mine** (`IDSEQ-BEHIND` — a next counter at or below an observed id is a collision waiting);
  - **every `required_tags` tag has at least one truth**;
  - **no `final.md` with a non-empty `# Fidelity violations`** (the membrane, mechanically);
  - **`provenance` enum valid; `derived` truths carry `derived_from`** (a derivation must show its chain);
  - **each truth's body appears verbatim in its source** (the anti-laundering seal — a paraphrase fails);
  - **`index.md` ↔ truth files in sync** (ids both ways — hand-edit drift fails validate);
  - **a `retracted` material grounds nothing** (`TRUTH-SOURCE-DANGLING` — a canonical card on withdrawn evidence is re-grounded by map or removed);
  - **`truths/coverage.md` cross-checks** — sections resolve to materials, mentioned ids exist, every truth from a sectioned material appears in its section;
  - **`origin: research` materials carry `url` + `retrieved_at`**, and their truths are never `provenance: stated` (nobody *stated* a fetched value — the laundering `origin: research` blocks at the material level would otherwise resume one level down);
  - **`corrects` references resolve** and nothing corrects itself;
  - **`truths/verify.md` frontmatter/enums valid**;
  - **every `[open]` Human queue entry carries an ownership tag**;
  - config enums valid.
- **`reindex [--check]`** — regenerates `truths/index.md` + `tree.md` from truth frontmatter, the **only** writer of those files (hand-editing them consumed ~45% of a real map run's tool calls and corrupted an entry). `--check` diffs without writing.
- **`census`** — the mine's authoritative statistics: truth files vs index entries, coverage-manifest count, and the unmapped materials by id (judged by the coverage ledger, not card presence — a material skipped whole is done with zero cards). Skills report **these** numbers, never eye-counts (a real run misreported the mine by 3). No status tally and no numbering-hole accounting (schema v3): every card that exists is canonical, so "live" IS the file count, and a numbering hole is the allocator's normal trace — deletion removes the card and the number is never re-granted, so there is nothing to interrogate. The coverage denominator subtracts user-ruled `## legacy` exemptions so the ratio can actually reach N/N (a real mine sat at 16/26 with no path to closing it, and a metric that can't be closed stops being read).
- **`retag <old> <new> [--dry]`** — renames/merges a tag across every guaranteed-format site (truths `tags`, project `required_tags`, plan `scope_tags`), then reindexes; on schema 4 as ONE truth apply, so the rename is atomic and every re-put fact keeps its history. Free-text mentions (gaps.md, questions.md, verify.md) are listed for review, never rewritten blind.
- **`search` / `list` / `truth content|evidence|history` / `truth corrections`** (schema 4) — the current-truth readers: search protocol 2 (current facts only, k on eligible results), list (a tag range judged whole, then paged, with a snapshot-bound cursor), the exact bytes of an adopted full-text artifact, the audit reads of a fact's grounding and past, and the per-correction review list. FORMATS, *Current-truth readers*.
- **`pull <term>`** — the read-side counterpart of census: a protocol-correct lookup for consumers **outside** the pipeline (creative sessions, other tools, ad-hoc questions). On schema 4 it lists the facts whose tags or current text hold the term — eligible ones as facts, the rest with why — through the same model as search. On schema 3 it searches claims+tags and card bodies in one pass (index matches first, body-only matches labelled below) and applies `.weavedoc/READ.md` mechanically — every listed card is canonical (schema v3), with `as_of`/derived/adopted/plan-stage/retracted-source labels attached. `init` plants byte-identical idempotent pointer blocks in `CLAUDE.md` and `AGENTS.md` so either harness hits the protocol before reading the mine raw — a **pointer only**, never a summary of READ.md. `validate` compares each against its shipped template (`CLAUDE-BLOCK-STALE` / `AGENTS-BLOCK-STALE`) because nothing else reaches outside the mine to update it.
- **`gaps`** — census + the mechanical declared-marker scan (markers + unchecked checkboxes) that floors the `weavedoc-gaps` skill.
- **`scope`** — what a verify round still owes, **split by evidence class** (the contract since the digest sidecar landed; this line described the pre-sidecar two-way split until v0.5.7): **verified (digest-bound)** — a `truths/verify-ledger.tsv` row whose sha256 matches the unit's current bytes · **legacy-unbound** — a digest-less v1 record (a material's own `status: verified`, or a markdown `## Verified units` row) that is preserved history but binds no bytes · **stale** — digest mismatch, the unit changed after verification · **failed** · **unverified**. A round owes `unverified + stale + failed`; legacy-unbound is re-verified by risk priority, not wholesale. `weavedoc-verify` reads its round scope from this instead of deciding it, **and re-covering a listed unit needs a reason written into `verify.md` first** — asked which truths a round owed, a real run answered "all of them" and put five cold reviewers across 264 truths, three rounds deep, when the answer was 40. In the markdown `## Verified units` section the layout is free (table or bullets); what an entry must do is **end with the verdict word `verified`**, and an entry ending in anything else (`**미통과**`, `R3 미실행`, a legacy note) covers nothing and is named rather than silently ignored.
- **`impact <material-id>`** — which truths were extracted from this material, which documents cite them (the blast radius when a source is superseded or re-opened); on schema 4 every fact grounded on it through any evidence entry, the corrections aimed at it, and the documents whose `cited ∪ required` holds one.
- **`status`** — each document's stage + next step, **plus the open Human-queue split** (`user-only` / `recommended` / `machine`), so a completeness line can never read "열린 갭 0 · 열린 질문 0" while decisions sit waiting on the user. **`status --open`** lists the waiting items *themselves* — every open conflict · question · Human-queue entry · fidelity violation · gap, one line each — the mechanical source the skills' closing reports render ("Surface, don't point"). It owns no parser: gaps, review, Human queue and questions are selected from the same shared scanner and typed ledger models their validation/counting consumers use. v0.5.5 shipped it with a copy of the looser tally rule instead and reported a blocking gap as "nothing is waiting" — hence the rule, and the suite's count-equality guard. **`lang` / `locale`** — project language, and OS-language detection for init. **`interview [claude|codex]`** — init's fixed setup questions as two ready-to-paste `AskUserQuestion` or `request_user_input_async` payloads — the Claude form pure ASCII with the Korean pre-escaped, the Codex form plain UTF-8 (Codex shows command output inside a JSON string, where escapes arrive doubled): the questionnaire's canonical copy lives in the runtime rather than in skill prose, so nobody transcribes Hangul into a tool call. **`activate <weavedoc-skill>`** — Codex's side-effect-free handshake; `PostToolUse` binds it to the current session's short-lived ownership lease. It closes with **where you are and what you could start**: a `phase:` line (mine-building · document-writing, with the documents in flight) and an `available` block naming every action with work ACTUALLY waiting — files in the inbox, materials nothing has mined, units with no verification record, a document mid-pipeline — each with its reason. It **lists, it never picks**: WeaveDoc has no obligatory order, so choosing among what is available stays the user's, and an action with no reason is simply absent (a block that named every legal skill would name nearly all of them, always). The verify entry is deliberately the WEAKER claim and says so — `scope` owns the verdict that compares digests.

It's a bonus enforcement floor (CI-friendly); the core loop runs on the skills + the gate without it, but `refine` runs `validate` before writing `final.md`, so consecration can't slip a graph-level violation.

---

## 7. Sessions and how the skills are divided

- **The gate and the advisory panel spawn cold reviewers as subagents** (empty context = independence). Run the skills from the main session; never run a weavedoc skill *as* a subagent (it then can't spawn reviewers and degrades to a warm self-check).
- **One writing session per mine, at a time** (the single-writer contract — FORMATS.md). Cold reviewers read; they never write. Two sessions writing to one mine can lose committed work silently, and re-running the command is *not* the repair for a lost seal or verification row. The CLI refuses a second mutating command, but it cannot see an agent editing mine files directly — so don't point two working sessions at the same mine.
- **One step per skill** keeps any single session bounded — no session carries the whole build. Each skill reads only what it needs from disk at the time.
- **The split is by *step*, not by role.** Each step ends and hands to the next explicitly. WeaveDoc fixes only the order of steps, the gate, the conflict rules and the output contract — it leaves *what to write* within each step open. The methodology is built into the skills; this document is the map.

---

*The why: [METHODOLOGY.md](METHODOLOGY.md). The formats: [.weavedoc/FORMATS.md](.weavedoc/FORMATS.md).*
