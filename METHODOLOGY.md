# WeaveDoc

> Weave your scattered documents into a single source of truth — then keep finding where it contradicts itself or falls short, and close each place by a person's ruling.

WeaveDoc is a methodology for keeping **one source** — the *mine* — refined out of the documents a project actually has: reports, contracts, minutes, specs, settings, chats, drafts. An AI agent does the weaving: it converts each material and keeps it whole, answers from the cited cards and — for a material that says so (`answer_basis: fragments`) — straight from that material's own cited lines, cards the facts an output needs or a ruling decides, hunts where the cards disagree and records what is missing. A person rules. Everything taken out of the source afterwards — an answer, a document, another project's lookup — is an **output**, and every output keeps one contract with the source.

> **Scope — WeaveDoc refines declared sources; it does not invent.** Its core assumes materials you supply and vouch for, every fact grounded in a verbatim quote, and every disagreement between them ruled by you. Creative work is welcome on the *output* side — a fiction or lyrics session can draw on a mine through its read protocol (`READ.md`) or an answer from `weavedoc-ask` — but an invention is not a source: it enters the mine only if you declare it, and a document built by WeaveDoc's own pipeline may invent nothing (the fidelity gate blocks it). Some principles transfer anywhere (declare your source, cold review, plain language); the workflow is about the source.

---

## 1. What it is — one refined source, not a fact oracle

The one thing to understand first: **WeaveDoc does not know what is true, and does not pretend to.** No tool can. What it does is narrower and keepable — it keeps **one source consistent with what you declared**, and it shows you every place where it is not.

Philosophically this is *coherence*, not *correspondence*. WeaveDoc never checks a claim against reality; it checks claims against **each other and against the materials you supplied and vouched for**. So the honest promise is not "there are no errors" — it is "no contradiction it knows of is kept from you, and nothing was added that you did not declare." That is a smaller promise than "it's true," and it is the one that can be kept. "It's true" collapses the first time a confident-but-wrong sentence comes out of a bad source.

**Truth here is conferred, not discovered.** A fact becomes true *for this source* when a human vouches for the material it came from — the attested-fact sense used in law, audit, and journalism. So the division of labour is clean:

- **The human rules** — you declare the materials and you decide every disagreement between them.
- **The machine organises** — it converts, extracts, cites, compares, records, and reports what is unsettled.

`무모순 ≠ 기계가 만든 진실` — no-contradiction is not machine-made truth. The machine owns the *consistency work*; the human owns *truth* ("진실이라고 보증하는 건 사람이야" — owner, 2026-07-07). Keep those straight and every other decision below follows.

**Read like a database, written like a refinery.** Reading the mine is a lookup — `search` for the current facts that match, `list` for a whole range (each fact judged before it is shown: eligible, pending, under review, needing cleanup), stable ids and citation addresses; the quotes and the past stay beside the facts as audit reads. Writing to it is a process with gates: a material is declared before it counts, a card must quote its material verbatim, a disagreement waits for a ruling, a gap waits for a decision. Not just any value can go in, and that difference from an ordinary database is the point: it is closer to a ledger of checked facts than to a store.

---

## 2. The promise — contradictions are never hidden

No contradiction is the **goal** of refining, not a guarantee. An AI cannot see everything ("AI가 모든걸 다 잘 볼수는 없잖아" — owner, 2026-10-27): a contradiction can surface late — when a new material arrives, while answering a question, while writing a document. A promise that the source holds none would break the first time one surfaced. What WeaveDoc promises instead can be kept every time:

- **Contradictions are never hidden.** A known contradiction waits in the conflict ledger until a person rules on it. Meanwhile the machine makes no side the answer, every answer that touches the point shows both sides, and no document ships over it.
- **Every fact has a source.** Each card carries a verbatim quote of its material and where in the material that quote sits.
- **Gaps are known.** What is missing is recorded as missing and gets a decision — filled or accepted — never silently passed.

**Wherever a contradiction surfaces, it takes one path:** an entry in the conflict ledger, then the human's ruling through the decision loop. There are four places one is found:

| found | by |
|---|---|
| while refining | verify's reading of the whole claim index |
| when a new material arrives | the new cards compared against the standing ones — or, when it creates no card, propagation marking the documents it may touch, and answers that show its lines beside the cards and the open entries they meet |
| while answering | an answer whose cards disagree with each other |
| while writing | write's check-before-you-cite and review's re-hunt (the gate's A0) |

A late find is not a failure of the method; it is the method working. "Settled" always means *as far as anyone currently knows*: a new contradiction or a missing fact re-opens the part of the source it touches, and the reports say so rather than calling anything done.

---

## 3. Two workflows, one methodology

**Current facts, not source lines (schema 4, 2026-11-17).** Answers and documents reuse the facts the mine has adopted — one claim each, with the conditions it needs — and never a material line, an evidence quote or a past value: those stay beside the fact as its grounding and its history. A value only a source holds is cleanup work, not an answer; a correction stops the facts it reaches from answering until each is reviewed against it. The paragraph below records the 0.11 step it replaces.

**Answering no longer waits for extraction (RAG mine, 2026-11-07 — superseded on schema 4).** A new material is converted whole and answers from its own lines through `search`; cards are made only for what an output uses (a document cites cards only, so its facts are carded by a selected map first), for a correction and for a ruling. Extraction stops being the price of entry, not the warranty: the current effect of every ruling, correction and retraction is applied to the material's lines by the machine whatever a search ranks first (`[displaced]`, `corrects`, `status: retracted`), older materials keep answering through their cards, and a whole-mine reading of the cards for contradictions is still verify's — a search is never that reading. The design and its measurements: `docs/design/rag-mine-plan-2026-11-07.md`, `docs/design/rag-mine-implementation-2026-11-07.md`.

**Refinement — the core.** gather brings materials in, map extracts the cards (all of a material, or only the facts asked for), verify cold-checks each hop and reads the whole claim index for disagreements, you rule on the obvious ones, gaps records what is missing — repeated whenever materials arrive. Its goal is one state, a **settled** source: every material in and declared, every material either answering from its own lines or extracted (and every fact an output uses carded), every known contradiction ruled or deliberately put off by you, verification done to the standard you set, every gap filled or accepted, and the work committed. Each of those conditions is read off an instrument the mine already has — `census` and the intake ledger, the coverage ledger, the conflict ledger, `scope`, `gaps.md`, git — and the question can be asked of a whole mine or of one new batch of materials.

**Output — on top.** Everything drawn out of the source, each an optional use of it:

- **An answer** — the base form (`weavedoc-ask`): a question looked up, read off the cards and answered under the output contract (§4). It is the most frequent use, and the other two are built of it.
- **A document** — the extension: a set of questions answered under a format and a review (plan → write → review → refine), shipped only through the fidelity gate (§6).
- **Another project's lookup** — a query from outside, made through a consumer pointer and the mine's own read protocol.

**One methodology, not two.** An output stands only on the source's contracts — the citation marker, the fidelity gate, the link that makes a document stale when a card it cites changes, a finished document re-entering as a material. Split into two methodologies, those become a version contract between two bundles, and installation, versions and integrations all double. A document is a large answer, so writing one is a mode of output, not a method of its own. And the problems real use turned up are refinement problems: splitting solves none of them, while making refining a goal of its own does. (The question returns only if document mode grows large features that need no source at all — a template library, publishing — and the boundary between the two workflows is drawn clearly now for that day.)

---

## 4. The output contract

Every output follows the same six rules — an answer, a document, another project's read. The contract itself lives in `.weavedoc/FORMATS.md` ("The output contract"); in short:

1. **Grounding** — every claim cites its card; a fact no card holds is not said.
2. **No side-taking** — a disagreement still in the conflict ledger is never answered by one of its sides: an answer shows both, with their sources, and a document holds the point open until the ruling, which is the human's.
3. **A blank is a blank** — what the source does not hold is said to be missing, never filled from world knowledge or a guess; a way to close it is offered.
4. **Labels travel** — when a value holds (`as_of`), and whether it is computed, adopted or from a plan, goes out with it.
5. **The refinement state is disclosed** — a card the output leans on that is not yet verified, or that a ledger entry targets, is named.
6. **The way back** — a contradiction, a new fact or a correction found while producing an output goes back to refinement; the output never fixes the source itself.

The last rule is what keeps the source the one place facts live. An answer that quietly absorbed what the user said in passing, or a document that "fixed" a value on its own, would start a second source the moment it happened — and the next reader would find the first one unchanged.

---

## 5. What's different from other tools

| | Free / vibe writing | **WeaveDoc** | One-shot doc generators |
|---|---|---|---|
| Where facts live | nowhere (or the model's memory) | **one source** refined from materials you declare | a prompt; maybe pasted context |
| How a claim is trusted | not | a card quoting its material verbatim, cited | generated, hoped correct |
| On a missing fact | improvises | **says it is missing** — asks, or records the gap | invents (hallucinates) or blanks |
| When sources disagree | unnoticed | **surfaced, laid before you, ruled by you** | silently picks one |
| Before a document ships | nothing | a **fidelity gate** it must pass | usually nothing |
| Over time | drifts | the source **grows**, and outputs feed back | each doc is a fresh guess |

The point is not "more review." It is **a source you can lean on**: every fact traceable to a quote, every known disagreement in view until ruled, every known gap decided — and outputs that never claim more than the source holds.

---

## 6. The fidelity gate — where a document proves the contract

A document is the output with the most at stake, so before one can be finished it passes one mandatory, blocking check: the **fidelity gate** — the output contract's first two rules, grounding and no side-taking, checked before the document leaves. It is fidelity to the declared source, in two directions — both are *violations of the source*, just opposite ones:

- **No contradiction** — the draft must not assert anything that conflicts with a material (or with another cited claim). *Always on.*
- **No omission** — the draft must not leave out something the source *requires*. *On when it matters* — for normative documents (contracts, statements of work, regulatory filings), a missing mandatory clause is itself a violation. Toggled by `config.fidelity.completeness`.

Adding-what-conflicts and dropping-what's-required are the two ways to be unfaithful; together they are the whole document warranty, and an unsupported claim — rule 1 of the contract broken — is blocked with them.

**The gate must not be buried.** A separate, *advisory* pass — cold multi-persona review for clarity, logic, persuasiveness — runs on top, but it is **not** the gate. The difference is **blocking power**: a fidelity violation *blocks*; a quality note is a *suggestion* you can ship past. Quality is the human's call (and a nice-to-have); fidelity is the machine's check (and non-negotiable). Do not rank them on one severity scale — they are different kinds of thing.

> Why the gate, not the review, is the spine of a document: quality review that *feels* mandatory but is really advisory degrades into a rubber stamp, and — worse — lets a self-contradicting document ship. The fidelity gate is a categorical must-pass, not a high-severity finding.

---

## 7. The source grows — and outputs come back

Refining is not a stage before writing that ends. The source keeps growing: materials arrive, rulings land, and outputs send back what they turn up. A confirmed document **re-enters as a material**; a fact the user states while asking enters once they declare it; a contradiction an output found becomes a ledger entry for their ruling. Sources → outputs → source. This is what makes it an *engine* (a source that grows) rather than a *generator* (a one-way spit-out).

That cycle is only safe because of the gates on the way in. If a confirmed document could carry a contradiction, folding it back in would **poison the source** everything else trusts. So:

> **The fidelity gate is the membrane between draft and canon.** No document enters the source without passing it.

This reframes "declaring a source" as a deliberate, weighty act — a **consecration**, not an upload. When you vouch for a material (at intake, by declaring a conversation, by confirming a document, or by answering a question), you are authoring truth the machine will build on and defend. It is the *act of declaring* that confers this, not who authored the words — a conversation you point at (your feedback and the AI's contributions alike) becomes a source exactly as a file does; the only line is that you must declare it, never have it absorbed unasked. WeaveDoc treats that moment as first-class — which is why an answer never absorbs what you said in passing, however useful: it names it, and waits for your word.

---

## 8. When sources disagree with each other

Multiple reference materials can contradict *each other*, not just a draft. This is the boundary case that decides whether the whole promise means anything — a source that holds a bare contradiction cannot be consistent with anything. WeaveDoc's stance:

**8.1 Detection comes first, wherever it can happen.** Catching a source-to-source conflict outranks every quality concern — in verify's reading as materials arrive, and in a document's gate, where it runs first, is never skipped and gets the most effort. The honest limit is real — you cannot mechanically guarantee that *every* subtle semantic contradiction across an arbitrary corpus is found — so the promise is stated precisely:

> "No *detected* contradiction is hidden — and none ships silently."

But "we couldn't catch it, oh well" is **not** acceptable as a posture. A miss is a *defect to fix*, not a cost to accept. Recall is an **investment**: hunt on purpose (not by luck), cross-check every structured fact (numbers·dates·amounts·obligations) exhaustively, check **at the moment of citation** (about to cite A — do the same-topic materials disagree?), flag a contestable fact cited from a *single* material when siblings exist, and re-run detection as the source grows so a late-arriving material re-opens a settled question. Honesty about the residual hard tail comes only *after* that effort — never as an excuse to do less.

**8.2 The AI detects; the human rules; the machine keeps the ledger.** Picking a winner is conferring truth — the human's job, with no exception: no authority order, no date order, no recency rule decides for them. A detected disagreement is *recorded* (an open entry in the conflict ledger — the cards themselves never wear it), the record blocks shipping until the human rules, and the ruling is *applied* (the card edited in place, evidence merged, claims split, or everything rejected) — after which the entry is deleted, because a resolved disagreement is not history the source carries. A claim rejected once that arrives again is compared fresh: nothing is suppressed by having lost before.

**8.3 Keeping both is a split, and the split is the record.** When both sides are genuinely right, there is always a hidden axis — time, viewpoint, definition, scope, or at last resort plain attribution ("Source A reports X; Source B reports Y") — and the resolution is to *write that axis into the claims* so they no longer collide. That lifts the clash from the object level (*what's true*) to the meta level (*who said what / when / under which definition*), and each rewritten claim is itself a single coherent truth. The split is the human's ruling like any other — the machine may **never elect** it, because deciding "both stand" is still a truth judgment. And no authorization record is kept beyond the cards themselves: the rewritten claims *are* the answer. This closes an escape hatch: otherwise a lazy "both sides" sentence could launder any conflict past the gate.

The invariant underneath all of this: **the source may never hold a bare contradiction it knows of.** Every known disagreement ends applied (a single truth per claim, axes written in where both stand) or stays an open entry that blocks shipping and is shown with both sides in every answer that touches it. Contamination — a floating X-and-not-X that nobody sees — is made unreachable.

---

## 9. Ask only for what's missing

WeaveDoc is autonomous by default. It does not interview you for intent it can infer, and it does not freestyle. When a document genuinely needs a fact the materials don't contain — and it cannot be responsibly inferred — it **asks**, in one batch, and each answer is saved as a `user-answer` material and cited like any other. It never invents to fill a gap, and never silently leaves a hole. Asking is not a failure mode; it is how the source grows to cover what its outputs need.

---

## 10. What to shore up when you hand it to an agent

A human writer knows when they are guessing. An agent, isolated to what it sees at once, does not — so the leak points must be made *structural*, not left to the agent's judgment:

- **It can't tell true from plausible** → so never let it assert un-grounded: every claim traces to a cited material, or it's a question, or it's a flagged blank. Never an invention.
- **It can't feel a contradiction it didn't happen to notice** → so force the hunt (§8.1), put a *deterministic* floor under it (`weavedoc validate`) that catches the graph-level misses the AI's judgment can't guarantee, and give a contradiction found late — while answering, while writing — the same path back as one found early.
- **It has no stake in "which source is right"** → so it must surface conflicts to you, never pick silently.
- **It can't keep its own additions apart from yours** → so authorship is a *recorded field*, not a memory: a machine proposal the user adopted enters as `adopted`, a computed value as `derived` with its assumptions spelled out, and every run logs its delta. What the human confirms is that **change list** — never "is the whole mine correct?", a question with no reviewable surface. Saying "제안값 그대로 둘게요" in chat is not enough; the file must say it, or the next session reads a machine guess as a human decision.
- **It answers from memory, and keeps what it just heard** → so an answer is read off cards opened fresh, never off the conversation, and a fact the user states in passing is named and offered back to refinement — it enters only when the user declares it (the output contract's way back). An answer that kept the fact itself would leave the source contradicting what the user said, unchanged.
- **It parks the decision in a file and reports "done — check the file"** → so the closing report carries the open items *themselves*: every conflict, open question, Human-queue entry, fidelity violation and open gap stated in the message with what's needed from the human, the file path as reference only. A pointer whose substance lives only on disk re-creates the no-reviewable-surface failure at the handoff — the human has to open files just to learn what is being asked of them. And the list is *mechanical* (`weavedoc status --open`), because a report composed from memory is a fifth reader of the same ledgers — which is exactly how the first version of that command came to call a blocking gap "nothing is waiting".

The gate, the conflict rules, the provenance field, the output contract and the validator exist because "trust the agent to be careful" is not a warranty. Structure is.

---

## 11. Distribution form

- **Target:** Claude Code and Codex terminals.
- **Form:** one byte-identical per-step skill set in each harness discovery root (`.claude/skills/weavedoc-*`, `.agents/skills/weavedoc-*`) + a shared light runtime (`.weavedoc/`: `config.yaml`, templates, `schema`, the read protocol `READ.md`, and a dependency-free Node toolbelt `bin/weavedoc.mjs` — validate · pull · census · reindex · retag · gaps). Harness differences are runtime adapters, not workflow forks. Invoked by natural language, not slash commands.
- **Ten skills, two workflows.** init sets up; gather · map · verify · gaps do the refinement; ask answers; plan · write · review · refine make a document.
- **The mine serves readers outside the pipeline too.** A creative session (lyrics, fiction) cannot go through plan→write — invention can't pass the gate, by design — but it can *read* the mine. That boundary has four doors: **ask** (an answer under the output contract), **pull** (a protocol-correct lookup), the read protocol (`READ.md`, pointed to from the project's `CLAUDE.md` and `AGENTS.md`, or from another project's consumer pointer) for everything in between, and **gather** (declared results back in, gated). A misread cannot poison the mine — write-side safety is mechanical — it can only make the outside output wrong; and if that output re-enters via gather, verify's reading of the claim index is the backstop.
- **One engine, per-project knobs.** The same machinery serves a research log and a contract; a few declared settings differ: `fidelity.completeness` (is omission a violation?), `conflicts.detection` depth, `authority` (**who decides** — `strict` | `standard` | `delegated`, orthogonal to how hard the machine checks; each skill carries its row in its `## Authority` section, and a document may override in its plan). Set once, at the declaration moment.
- **Identity vs name.** The engine is general — a refinery over any declared source. The name stays WeaveDoc: documents stand at both ends of the process — documents come in as materials, and documents are one of the outputs — and the source is what is woven between them. The tagline carries the identity ("Weave your scattered documents into a single source of truth"; in Korean, "흩어진 문서를 엮어 하나의 원천으로").
- **The unit of work is a markdown file on disk.** Not tied to a tracker or API — a board just reads these files. Delete `.weavedoc/` and the installed harness skill roots, and the tool is gone while the documents and materials stand intact.

---

## Appendix — the promise in one line

WeaveDoc promises: *every fact in the source carries its quote and its material; no contradiction it knows of is hidden — it waits in the ledger, shown with both sides in any answer that touches it, and no document ships over it, until you rule; every known gap is decided rather than passed; nothing was invented; and — when the completeness warranty (`fidelity.completeness: required`) is on — no structural gap passes a document's gate unfilled and unaccepted.* It does not promise that your sources are true — that is yours to author — and it cannot promise to detect every contradiction: no contradiction is the goal it works toward, and one found late takes the same path as one found early.

---

*Plain language, no coined terms — one source, every disagreement ruled by a person, every output faithful to it.*
