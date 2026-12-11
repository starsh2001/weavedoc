#!/usr/bin/env bash
# Docs ↔ code consistency (Phase 5, WD-DOC-001 완료 조건: 문서에 기재된 명령이 자동 검사된다).
# Runs as the suite's meta_doc_sync case and stays green only while three surfaces agree:
# dispatch ↔ README ↔ the bin header comment, and VERSION ↔ CHANGELOG's top section.
set -u
REPO=$(cd "$(dirname "$0")/.." >/dev/null 2>&1 && pwd)
BIN="$REPO/.weavedoc/bin/weavedoc.mjs"
fail=0
say() { echo "doccheck: $*"; fail=1; }

# 1. Every dispatch command is documented in README and in the entrypoint's header comment.
# The dispatch is a JS `switch` — `case 'name':`, one per line, some opening a block. The bash
# spelling this replaces read `  name)` out of a `case ... esac`; the surface changed, the rule did
# not. VACUITY GUARD: an extraction that silently returned nothing would make every loop below run
# zero times and this whole file print "docs and code agree" — the failure mode a check like this
# has to refuse, since its own emptiness looks exactly like success.
cmds=$(grep -oE "^  case '[a-z-]+':" "$BIN" | sed -E "s/.*'([a-z-]+)'.*/\1/" | LC_ALL=C sort -u)
n=$(printf '%s\n' "$cmds" | grep -c . || true)
[ "${n:-0}" -ge 10 ] || say "dispatch extraction found only ${n:-0} command(s) in $BIN — the parse is broken, not the docs"
for c in $cmds; do
  grep -q "\`$c" "$REPO/README.md" || say "command '$c' is in dispatch but not in README"
  grep -qE "^//   $c( |\$)" "$BIN" || say "command '$c' is in dispatch but not in the entrypoint header comment"
done

# 2. Every token the README summary block names is a real command — the REVERSE direction, and the
# only one there is: check 1 asks "is every command documented", this asks "is everything documented
# a command". The anchor is a prose line, so it broke the moment the summary was rewritten for the
# Node entrypoint (2026-08-05.3): the sed range matched nothing, `toks` came out empty, the loop ran
# ZERO times, and doccheck printed "docs and code agree" over a check that had stopped existing.
# Found by a cold review. Hence the anchor is now loose about spacing, and — the actual lesson —
# THIS EXTRACTION HAS ITS OWN VACUITY GUARD. A check whose emptiness is indistinguishable from its
# success has to refuse to be empty.
toks=$(sed -n '/bin\/weavedoc\(\.mjs\)\? \+deterministic/,+3p' "$REPO/README.md" \
  | grep -oE '[a-z][a-z-]+' \
  | grep -vE '^(weavedoc|bin|lib|deterministic|checks|md|mjs|the|runtime|s|modules|behavior|lives|here|not|in|entrypoint)$' | LC_ALL=C sort -u)
nt=$(printf '%s\n' "$toks" | grep -c . || true)
[ "${nt:-0}" -ge 10 ] || say "README summary-block extraction found only ${nt:-0} token(s) — the anchor no longer matches the block, so this check is measuring nothing"
for t in $toks; do
  printf '%s\n' "$cmds" | grep -qx "$t" || say "README summary names '$t' but dispatch has no such command"
done

# 4. The no-command USAGE line names every dispatch command. It is a fourth surface that can drift
# — and it had: `upgrade` was in the dispatch, the README, and the header roster, and missing from
# the one line a user actually sees on a typo (v0.5.1 external review). Same vacuity rule as the
# others: an extraction that comes back empty is a broken parse, not agreeing docs.
usage=$(sed -n "/^const USAGE = /,/^$/p" "$BIN" | grep -oE "'[^']*'" | tr -d "'" | tr -d '\n')
[ -n "$usage" ] || say "USAGE extraction found nothing in $BIN — the parse is broken, not the docs"
for c in $cmds; do
  case "$usage" in *"$c"*) ;; *) say "command '$c' is in dispatch but not in the USAGE line" ;; esac
done

# 5. Every path validate treats as configured is a path weavedoc-init promises a marker for. These
# two are the halves of one guarantee — "git stores no empty directories, so a configured path that
# is still empty must carry a tracked file" — and they live in different kinds of artifact: one in
# JS, one in a markdown skill nobody can execute. A test can run the first half (the suite's
# configured-path matrix does); the second half is instructions, and the only mechanism available
# for instructions is to check that they still say it. That is a TEXT check and it is named as one:
# it cannot prove the skill is followed, only that the sentence a follower would read is there.
# Deleting the `.gitkeep` instruction turned the clone case green through v0.5.20 because the case
# created the marker itself (external review, v0.5.21); this is the link that goes red instead.
init="$REPO/.claude/skills/weavedoc-init/SKILL.md"
paths=$(grep -oE "for \(const k of \[[^]]*\]\) \{" "$REPO/.weavedoc/bin/lib/cmd-validate.mjs"   | grep -oE "'[a-z]+'" | tr -d "'" | LC_ALL=C sort -u)
np=$(printf '%s
' "$paths" | grep -c . || true)
[ "${np:-0}" -ge 4 ] || say "configured-path extraction found only ${np:-0} key(s) in cmd-validate.mjs — the parse is broken, not the docs"
grep -q '`.gitkeep`' "$init" || say "weavedoc-init no longer instructs a .gitkeep marker — an empty configured directory will not survive a clone"
for k in $paths; do
  grep -q "\`$k/\`" "$init" || say "validate treats '$k' as a configured path but weavedoc-init never names \`$k/\`"
done

# 6. The bar-crossing reset rule is one contract with five owners. The rule ("a ticket-downgrade
# that crosses the blocking bar leaves the round not clean", bundle 2026-08-08.16) lives in the
# engine and the two SKILLs that OPERATE the convergence count — and in the two documents that
# DESCRIBE that count (FORMATS' verify.md field contract, the shipped review.md template comment),
# which is exactly where .17 found it missing after .16 synced only the operating owners. A cold
# session resumes a loop from whichever document it opens first, so one describer still saying
# "resets only on a failing round" un-teaches the rule (the two-documents-two-answers class, twice
# in two days across .15–.17; the census that closed .17 was manual and one-shot — this makes it
# standing). Same honesty as check 5: a TEXT check — it proves the sentence is present in all five
# places, never that a reader follows it. The token is the rule's own vocabulary; renaming the
# concept legitimately moves this list too. No extraction step, so no separate vacuity guard: a
# missing file fails grep the same as a missing sentence.
# (0.9.0: verify stopped counting rounds — one pass per step — so its SKILL left this list and the
# FORMATS owner is now review.md's field contract. Four owners.)
for f in \
  ".claude/skills/weavedoc-review/references/reviewers.md" \
  ".claude/skills/weavedoc-review/SKILL.md" \
  ".weavedoc/FORMATS.md" \
  ".weavedoc/templates/review.md"; do
  grep -qE 'bar-cross|crosses the blocking bar' "$REPO/$f" \
    || say "the bar-crossing reset rule is missing from $f — four owners share this contract (engine, the counting SKILL, FORMATS' review.md field contract, review template); one silent absence re-opens the two-documents-two-answers split (.15-.17)"
done

# 7. The tag discipline is map's to carry — four sentences, text-checked (acceptance test 19 of
# the v3 plan). Same honesty as checks 5 and 6: a TEXT check proves the sentence a follower would
# read is present, never that it is followed — skills cannot be executed, so the sentence's
# presence IS the whole mechanical purchase available. The tokens are the rules' own vocabulary
# (§3: read tree.md's list first · reuse similar tags · ask when ambiguous · re-check on edit);
# rewording the discipline legitimately moves this list too. No extraction step, so no separate
# vacuity guard: a missing file fails grep the same as a missing sentence.
map="$REPO/.claude/skills/weavedoc-map/SKILL.md"
for s in \
  "read the existing tag list first" \
  "Reuse similar tags" \
  "tag choice is ambiguous, keep both" \
  "re-check that its tags still fit"; do
  grep -qF "$s" "$map" || say "map's tag discipline lost a rule: '$s' — the tag vocabulary is the machine's whole search net (§3), and this text check is acceptance test 19's teeth"
done

# 8. The CLAUDE.md pointer block has ONE copy, it is a pointer, and the command it names exists.
# The block is planted by init into a downstream project's CLAUDE.md, where it is injected into
# every session BEFORE any file is read — so a wrong line there does not just mislead, it primes.
# Measured (Echo, 2026-08-13): the block still said "(status filtering, as_of, provenance)" after
# migration had moved READ.md and 271 cards to v3, and it told the reader to run a bash script that
# had been deleted three months earlier. Both survived because the text lived only in SKILL.md prose
# and nothing compared it to anything. Now the bundle ships the block as a file and `validate`
# byte-compares it; these are the checks a shipped FILE makes possible.
blk="$REPO/.weavedoc/templates/claude-block.md"
if [ ! -f "$blk" ]; then
  say "the shipped CLAUDE.md block ($blk) is missing — validate's CLAUDE-BLOCK-STALE check has no other half and every planted block goes unchecked"
else
  grep -q '<!-- weavedoc:begin -->' "$blk" || say "the shipped CLAUDE.md block has no begin marker — init copies this file verbatim, so the markers must be IN it"
  grep -q '<!-- weavedoc:end -->' "$blk"   || say "the shipped CLAUDE.md block has no end marker — init copies this file verbatim, so the markers must be IN it"
  grep -qF '.weavedoc/READ.md' "$blk"      || say "the shipped CLAUDE.md block no longer names .weavedoc/READ.md — a pointer that points nowhere is the whole artifact gone"
  # A TEXT check, and named as one (same honesty as checks 5-7): it cannot prove the block avoids
  # every summary, only that it has stopped carrying the ONE piece of versioned vocabulary that
  # caused the incident. `status` is the v2 card axis v3 deleted; a block that mentions it is
  # describing READ.md's contents rather than pointing at them.
  grep -q 'status' "$blk" && say "the shipped CLAUDE.md block names 'status' — the block is a POINTER and may not restate READ.md's rules; a summary in CLAUDE.md is read before the file it summarises and wins against it"
fi
grep -qF 'claude-block.md' "$init" || say "weavedoc-init no longer points at .weavedoc/templates/claude-block.md — the block would be retyped from prose again, which is how it drifted out of the schema's vocabulary the first time"
ablk="$REPO/.weavedoc/templates/agents-block.md"
if [ ! -f "$ablk" ]; then
  say "the shipped AGENTS.md block ($ablk) is missing — validate's AGENTS-BLOCK-STALE check has no other half"
else
  cmp -s "$blk" "$ablk" || say "claude-block.md and agents-block.md differ — the two harnesses would enter the same mine with different read rules"
fi
grep -qF 'agents-block.md' "$init" || say "weavedoc-init no longer points at .weavedoc/templates/agents-block.md — Codex would not receive the owned READ.md pointer"

# 8b. The hooks template is the pointer block's twin — the second planted artifact the bundle checks.
# Same three pins: the template FILE exists (HOOKS-STALE has no other half without it), init names it
# (or the entries get retyped from prose, which is how the CLAUDE block drifted the first time), and
# the template carries the marker substring init identifies our entries by — an entry without it can
# never be recognised as ours, so it would survive every upgrade unreplaced.
hjson="$REPO/.weavedoc/templates/hooks.json"
if [ ! -f "$hjson" ]; then
  say "the shipped hooks template ($hjson) is missing — validate's HOOKS-STALE check has no other half, and every planted gate goes unchecked"
else
  grep -qF '.weavedoc/bin/hooks/' "$hjson" \
    || say "the hooks template carries no '.weavedoc/bin/hooks/' marker — init and validate both identify our entries by that substring, so these could never be recognised as ours nor replaced on upgrade"
fi
grep -qF 'hooks.json' "$init" \
  || say "weavedoc-init no longer points at .weavedoc/templates/hooks.json — the hook entries would be retyped from prose, which is the drift this pin exists to stop"
chjson="$REPO/.weavedoc/templates/codex-hooks.json"
if [ ! -f "$chjson" ]; then
  say "the shipped Codex hooks template ($chjson) is missing — validate's CODEX-HOOKS-STALE check has no other half"
else
  grep -qF '.weavedoc/bin/hooks/' "$chjson" \
    || say "the Codex hooks template carries no '.weavedoc/bin/hooks/' marker — init and validate could not recognize its entries"
  grep -qF '"matcher": "Bash"' "$chjson" \
    || say "the Codex hooks template does not observe Bash — the activation handshake could never mint a session lease"
fi
grep -qF 'codex-hooks.json' "$init" \
  || say "weavedoc-init no longer points at .weavedoc/templates/codex-hooks.json — Codex hook wiring would drift from the bundle"

# 9. No live surface spells the runtime as an executable that does not exist. The bash entrypoint
# `.weavedoc/bin/weavedoc` was deleted in bundle 2026-08-05.3; every call is `node …weavedoc.mjs`.
# Matched with a trailing space, which is what makes it a COMMAND — README's prose mentions the
# deleted file by name (`.weavedoc/bin/weavedoc`, backtick-closed) as history and must stay legal.
# notes/ and CHANGELOG.md are excluded on purpose: they record runs that really did use bash, and
# rewriting a measurement to satisfy a grep is falsifying the record.
stale_cmd=$(grep -rnE '\.weavedoc/bin/weavedoc[[:space:]]' \
  "$REPO/.weavedoc" "$REPO/.claude/skills" "$REPO/.agents/skills" \
  "$REPO/README.md" "$REPO/WORKFLOW.md" "$REPO/METHODOLOGY.md" "$REPO/UPGRADING.md" 2>/dev/null || true)
[ -z "$stale_cmd" ] || say "a live surface invokes the deleted bash entrypoint (it is 'node .weavedoc/bin/weavedoc.mjs <cmd>'): $stale_cmd"

# 10. The step report has ONE owner and every skill points at it. The report is the surface a human
# reads to decide what happens next, and before it was fixed each skill improvised its own opening
# and closing — so the user re-learned the shape every run (measured in the sibling project
# GroveSpec, whose skeleton this mirrors). A shape that only SOME skills carry is worse than none:
# the reader cannot tell a skill with nothing open from a skill that never had the slot. Hence both
# directions — the contract exists in FORMATS, and no skill is missing its pointer. Same honesty as
# checks 5-7: a TEXT check. It proves the sentence a follower would read is present, never that the
# run obeyed it — skills are not executable, so presence is the whole mechanical purchase there is.
# VACUITY GUARD on the skill enumeration: an empty glob would run this loop zero times and print
# agreement over every skill unchecked.
grep -q '^## The step report' "$REPO/.weavedoc/FORMATS.md" \
  || say "FORMATS.md has no '## The step report' section — every skill points at a contract that is not there"
grep -qE '^## Layout( |$)' "$REPO/.weavedoc/FORMATS.md" \
  || say "FORMATS.md has no '## Layout' section — every skill's step-report pointer lays each slot out by a rule that is not there"
skills=$(ls -d "$REPO"/.claude/skills/weavedoc-*/ 2>/dev/null)
ns=$(printf '%s\n' "$skills" | grep -c . || true)
[ "${ns:-0}" -ge 10 ] || say "skill enumeration found only ${ns:-0} skill(s) — the glob is broken, not the docs"
for s in $skills; do
  grep -qF 'The step report' "$s/SKILL.md" \
    || say "$(basename "$s") does not point at the step report contract — its run would open and close in a shape of its own, which is the drift FORMATS' skeleton exists to end"
  grep -qE '\[weavedoc-[a-z]+( <[a-z-]+>| [a-z]+)?\] starting' "$s/SKILL.md" \
    || say "$(basename "$s") never spells its own '[weavedoc-… ] starting' anchor — the anchor is per-skill and cannot be inherited from the contract"
done

# 10b. Claude Code and Codex ship ONE WeaveDoc workflow in two discovery roots. The directory trees
# are byte-identical by contract: harness-specific behavior belongs in the runtime adapter, never
# in a forked instruction copy. This recursive compare includes shared reviewer references.
cskills=$(ls -d "$REPO"/.agents/skills/weavedoc-*/ 2>/dev/null)
ncs=$(printf '%s\n' "$cskills" | grep -c . || true)
[ "${ncs:-0}" = "10" ] || say "Codex skill enumeration found ${ncs:-0} skill(s), not 10 — the release surface is incomplete"
for s in $skills; do
  name=$(basename "$s")
  [ -d "$REPO/.agents/skills/$name" ] || { say "Codex is missing $name"; continue; }
  diff -qr "$s" "$REPO/.agents/skills/$name" >/dev/null 2>&1 \
    || say "$name differs between .claude/skills and .agents/skills — parity has forked"
  grep -qF "activate $name" "$s/SKILL.md" \
    || say "$name does not emit its Codex activation handshake — the write gate cannot associate its session with the skill"
done

# 3. VERSION and CHANGELOG's newest entry are one fact. VERSION is SemVer now and moves every
# bundle (patch bump), so it IS the section heading. The git tag follows it too — the release job
# refuses to publish a tag that disagrees.
rv=$(tr -d ' \r\n' < "$REPO/.weavedoc/VERSION" 2>/dev/null)
top=$(grep -m1 '^## ' "$REPO/CHANGELOG.md" | sed 's/^## *//')
[ "$rv" = "$top" ] || say "VERSION ($rv) != CHANGELOG top entry ($top)"
printf '%s\n' "$rv" | grep -qE '^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$' \
  || say "VERSION ('$rv') is not MAJOR.MINOR.PATCH — the date-stamp era is over"

# 11. The skill-handoff rule is ONE block with a byte-identical copy in every skill — like "One writer per
# mine" before it. A DRIFTED copy is worse than a missing one: the reader of the drifted file learns
# a different rule and can cite the file to prove it. Shape borrowed from check 10 (its $skills
# enumeration and >=10 vacuity guard already ran above), plus a byte-compare: the block is extracted
# from its opening line through the contiguous '>' lines and every copy compared to the first.
# TEXT, never obedience — the same honesty checks 5-7 state about themselves.
# VACUITY GUARD: if no file carried the block, g4ref stays empty and the last line fails; an empty
# extraction must not read as agreeing copies.
g4ref=""; g4refname=""
for s in $skills; do
  g4blk=$(awk '/^> \*\*The work.s owner is the skill/{f=1} f{ if ($0 ~ /^>/) print; else exit }' "$s/SKILL.md")
  if [ -z "$g4blk" ]; then
    say "$(basename "$s") is missing the skill-handoff block — the rule has an owner in every skill and this one dropped it"
    continue
  fi
  if [ -z "$g4ref" ]; then g4ref="$g4blk"; g4refname=$(basename "$s")
  elif [ "$g4blk" != "$g4ref" ]; then
    say "$(basename "$s")'s skill-handoff block differs from $g4refname's — a byte-identical copy in every skill is the contract, and this copy has drifted"
  fi
done
[ -n "$g4ref" ] || say "no skill carries the skill-handoff block at all — a copy missing from every skill must not read as copies that agree"

# 12. The ratified-summary principle is ONE rule with THREE owners — gather writes the
# `[기계 제안값]` mark into the ratified original, map reads it back as `adopted`, FORMATS defines it
# in the body contract (ruled 2026-08-28: the owner replaced raw-exchange snapshots with
# user-ratified summaries as gather's base behavior for conversation sources). A rule taught to one
# consumer is the defect class this repo keeps re-erasing ("two spellings of one question" —
# 0.6.8's correctsRefs), and the mark is exactly the vocabulary that drifts: it lives in prose,
# nothing executes it, and a copy that loses it silently re-teaches the old behavior. Same honesty
# as checks 5-7: a TEXT check — it proves the sentence a follower would read is present, never that
# it is followed. The tokens are the rules' own vocabulary; rewording the principle legitimately
# moves this list too. No extraction step, so no separate vacuity guard: a missing file fails grep
# the same as a missing sentence.
gat="$REPO/.claude/skills/weavedoc-gather/SKILL.md"
for f in "$gat" "$map" "$REPO/.weavedoc/FORMATS.md"; do
  grep -qF '[기계 제안값]' "$f" \
    || say "$(basename "$(dirname "$f")")/$(basename "$f") lost the '[기계 제안값]' mark — the ratified-summary rule has three owners (gather writes it, map reads it, FORMATS defines it) and this copy dropped the shared vocabulary"
done
for s in \
  "never register the user's utterances as they arrive" \
  "the ratified summary IS the original" \
  "이대로 원본으로 올려도 됩니까" \
  "so the user signs it knowingly" \
  'ratification makes every sentence `stated`' \
  "the intake note is where the approving utterance becomes a record" \
  "This section governs new registrations only"; do
  grep -qF "$s" "$gat" \
    || say "gather's ratified-summary rule lost a spine sentence: '$s' — conversation intake's base behavior (ruled 2026-08-28) is carried by these sentences and nothing else"
done
grep -qF 'the marked value reads as `adopted`' "$map" \
  || say "map no longer reads the ratified mark as adopted — the reading half of the rule is gone, so a marked machine proposal would land as stated"
grep -qF 'provenance annotation, not content' "$REPO/.weavedoc/FORMATS.md" \
  || say "FORMATS no longer says the mark is annotation-not-content — a claim could carry the mark as if it were part of the fact"

# 13. The verify cycle (collect → triage → repair → prove) is ONE redesign carried by three files —
# the cycle itself in weavedoc-verify, the defender's closing/priority rules in reviewers.md, and
# the relocated counter semantics in FORMATS' field contract. The redesign moved the consecutive-
# clean gate to the repair-proof phase because a real cycle measured 11 of 19 blocking findings
# born in repairs; a copy that silently reverts to the alternating loop re-opens exactly that. The
# repair protocol's fourth clause is pinned INCLUDING its unmeasured-option admission — the spec
# marking its own inference as unmeasured is content, and losing the mark quietly upgrades an
# inference to doctrine. Same honesty as checks 5-7: a TEXT check — it proves the sentence a
# follower would read is present, never that a cycle obeyed it. The tokens are the rules' own
# vocabulary; rewording the redesign legitimately moves this list too. No extraction step, so no
# separate vacuity guard: a missing file fails grep the same as a missing sentence.
# 0.9.0 retired that cycle for verify (the 2026-11-03 measurement: one cold reading found every known
# tension of a mine for a tenth of what the cycle spent finding fewer — CHANGELOG 0.9.0). verify's spine is now the one-pass shape, pinned below; reviewers.md keeps its pins because the
# document review still runs the cycle's engine.
vfy="$REPO/.claude/skills/weavedoc-verify/SKILL.md"
rev="$REPO/.claude/skills/weavedoc-review/references/reviewers.md"
for s in \
  "Persistence lives in what a pass is given, not in repeating passes" \
  "There is no second round, no lens split, no defender, no consecutive-clean count" \
  "Results on disk, one line back" \
  "Do not hand reading to the smallest tier" \
  "whole, by one cold reader" \
  "every scope card meets every card outside its group in exactly one read" \
  "Never pick the cards a reader sees" \
  "this is the only verdict that reaches the user" \
  "None of these is put to the user" \
  "Spans only the user can settle never block" \
  "by **subtracting first**" \
  "it is not a question to the user"; do
  grep -qF "$s" "$vfy" \
    || say "verify's one-pass shape lost a spine sentence: '$s' — the single cold pass per step, the whole-index reading (swept, never picked, above the bound) and the ask-only-obvious judge (0.9.0, owner-ruled 2026-11-03) are carried by these sentences and nothing else"
done
for s in \
  "closable — but only when the showing is complete" \
  "with its non-zero count" \
  "never outranks a spec rule that leaves no discretion"; do
  grep -qF "$s" "$rev" \
    || say "reviewers.md lost a triage-authority sentence: '$s' — the evidence-bar closes and the collection hand-off exception are the engine's half of the cycle redesign"
done
grep -qF 'a run is three single passes' "$REPO/.weavedoc/FORMATS.md" \
  || say "FORMATS' truths/verify.md contract no longer says a run is three single passes — the field contract would describe the retired round loop"
grep -qF 'What reaches the loop during refinement' "$REPO/.weavedoc/FORMATS.md" \
  || say "FORMATS' decision loop lost the refinement scope (only obvious semantic conflicts are asked, 2026-11-03) — a cold session would ask about tags and wording again"

# 14. The authority axis has an owner in every skill — all sharing one byte-identical opening (the shape
# check 11 uses for the skill-handoff block, for the same reason: a drifted copy teaches a different
# rule AND can be cited to prove it), plus the shared engine reviewers.md, whose level hook carries
# its own wording and was the axis's unwatched tenth consumer until a cold review renamed the key in
# it alone and everything stayed green (0.6.18). What must not drift is the READ rule (which key,
# which file, which three words, absence = standard, the document override's scope) and the FALLBACK
# (an unnamed decision goes to the user); each skill's own ROW is per-skill by design and is not
# compared. Mutual byte-compare proves agreement only, so the contract elements are ALSO pinned —
# on the shared opening once (the mirror carries the pin to every skill) and on the engine's hook
# directly. TEXT, never obedience — the honesty checks 5-7 state about themselves.
# VACUITY GUARD: $skills and its >=10 floor already ran in check 10; g14ref empty fails its own line,
# so an extraction that found nothing cannot read as agreeing copies.
g14ref=""; g14refname=""
for s in $skills; do
  g14blk=$(awk '/^## Authority — who decides, at this mine.s level$/{f=1;next} f{ if ($0 ~ /^\*\*This skill.s row/) exit; if ($0 != "") print }' "$s/SKILL.md")
  if [ -z "$g14blk" ]; then
    say "$(basename "$s") has no '## Authority' section (or no shared opening before its row) — the axis has an owner in every skill and this one would run at whatever level its reader assumes"
    continue
  fi
  # THE ANCHOR, not only the mirror. Mutual byte-compare proves the nine agree WITH EACH OTHER and
  # nothing more: a rename applied to all nine at once — this axis was renamed once already inside
  # one week — sails through nine agreeing copies while every skill starts reading a key the schema
  # does not define, and absence-means-standard then silently downgrades a strict mine's protection
  # under an all-green board (cold review, 0.6.16: measured green after seding all nine). So the
  # READ sentence is pinned INCLUDING the three level words: the 0.6.16 repair pinned the key alone
  # and its comment claimed the enum loop covered the words — false both ways, and a second cold
  # review measured a nine-way `delegated`→`autonomous` sed passing green. That loop anchors the
  # SCHEMA to this file's own list; only this pin ties the skills' text to either.
  printf '%s\n' "$g14blk" | grep -qF 'Read `authority` from `.weavedoc/config.yaml`: `strict` | `standard` | `delegated`' \
    || say "$(basename "$s")'s Authority opening does not read the schema's key and its three level words — copies agreeing on vocabulary validate rejects are one defect in every skill, and every skill would teach a level that has no row anywhere"
  if [ -z "$g14ref" ]; then g14ref="$g14blk"; g14refname=$(basename "$s")
  elif [ "$g14blk" != "$g14ref" ]; then
    say "$(basename "$s")'s Authority opening differs from $g14refname's — a byte-identical copy in every skill is the contract (which key, absence = standard, the override's scope, the fallback), and this copy has drifted"
  fi
done
[ -n "$g14ref" ] || say "no skill carries the Authority opening at all — a copy missing from every skill must not read as copies that agree"
# The contract elements beyond the pinned READ sentence, pinned on the shared opening once — the
# byte-compare above carries them to every skill. Measured need (cold review, 0.6.18): a nine-way
# `absent means standard`→`strict` sed kept the mirror intact and every pin green, flipping the
# effective level of every keyless mine — which is all of them — under an all-green board.
if [ -n "$g14ref" ]; then
  for s in \
    'absent means `standard`' \
    "the override governs the document's own steps and leaves mine-side work at the mine's level" \
    "A decision the level's text does not name goes to the user"; do
    printf '%s\n' "$g14ref" | grep -qF "$s" \
      || say "the shared Authority opening lost a contract element: '$s' — byte-identical copies of an opening missing it are the loss in every skill"
  done
fi
# The owner outside the skills. reviewers.md's level hook governs the defender's finalize authority and carries
# its own wording, so the mirror never covered it: a rename applied to it alone — or a sweep that
# covers the skills' red surfaces and forgets it — leaves the engine reading a dead key, falling back
# to standard, and finalizing drops a strict mine forbade. Its elements are pinned directly.
rev14="$REPO/.claude/skills/weavedoc-review/references/reviewers.md"
for s in \
  "The defender's authority to FINALIZE follows the mine's authority level" \
  'read `authority` from `.weavedoc/config.yaml`' \
  'absent = `standard`' \
  'the defender finalizes **nothing**' \
  'full triage authority including rejection' \
  'finalize on its own at `standard` and `delegated`'; do
  grep -qF "$s" "$rev14" \
    || say "reviewers.md — the authority axis's owner outside the skills — lost a hook element: '$s' — the engine that governs the defender's finalize authority would fall back to standard at every level"
done
# The three level words are the axis's vocabulary and must be the schema's own, in every direction:
# a skill offering a level `validate` rejects, or a schema value no skill has a row for, is the same
# split this repo keeps closing between a questionnaire and its validator.
for lv in strict standard delegated; do
  grep -qE "^config\.enum\.authority:.*\b$lv\b" "$REPO/.weavedoc/schema" \
    || say "the schema's config.enum.authority does not offer '$lv' — the skills carry a row for a level validate would reject"
done
grep -qE '^authority:' "$REPO/.weavedoc/templates/config.yaml" \
  || say "the shipped config template no longer carries the authority key — a fresh mine would be born without the axis while every skill reads it"
grep -qE '^# authority:' "$REPO/.weavedoc/templates/plan.md" \
  || say "the shipped plan template no longer carries the authority override — plan is told to elicit a field the template never shows"
# The id ruling (2026-08-28) and the audit-layer reading rule, one pin each: both are output/lookup
# disciplines with no mechanical enforcement anywhere, so the sentence IS the whole artifact.
grep -qF 'an id is a machine handle' "$gat" \
  || say "the 'surface it in words, not by id' rule is gone from gather — a handoff keyed by ids is a list the user must open files to read"
grep -qF 'The audit layer is wider than the raw one' "$REPO/.weavedoc/READ.md" \
  || say "READ.md no longer widens the audit layer past the raw one — changelog and the ledgers would read as ordinary lookup surface, which is how a thousand-line record floods a judgment"
# 14b. The axis's PROSE owners beyond the ten checked above — the fourth site of the class three
# cold reviews found in a row (skills → engine → these): FORMATS' own contract paragraph and plan
# stanza, and the two template comments init copies into every fresh mine. Measured (cold review,
# 0.6.19): flipping the absence fallback in all four while renaming the key in FORMATS stayed
# green — the contract document and every newborn config teaching absent=strict under a green
# board. Same TEXT-check honesty as everything above.
fmts="$REPO/.weavedoc/FORMATS.md"
for s in \
  '- `authority` — optional enum: `strict` | `standard` | `delegated`' \
  'Absent means `standard`' \
  "a decision no level's text names goes to the user" \
  'Omitted = inherit `config.authority`'; do
  grep -qF -- "$s" "$fmts" \
    || say "FORMATS lost an authority-axis element: '$s' — the most-cited contract document would teach a different axis than the ten checked owners"
done
grep -qF 'Absent = standard' "$REPO/.weavedoc/templates/config.yaml" \
  || say "the config template's comment lost its absence fallback — every fresh mine would be born being taught something other than absent=standard"
grep -qF 'Absent from config too ⇒ standard' "$REPO/.weavedoc/templates/plan.md" \
  || say "the plan template's comment lost its absence fallback — the per-document override would teach a different inheritance than the axis defines"
# The interview's standard-option description is the ONE runtime string carrying the 0.6.13 owner
# correction ("show it where you apply it, don't re-ask") to the user at the moment they choose a
# level — and it was unwatched (fifth-round review). The source holds raw Korean (the escaping
# happens at print), so a source pin is safe; the printed payload is separately proven pure-ASCII
# by its regress case.
grep -qF '적용하는 그 자리에서 보여 드리고' "$REPO/.weavedoc/bin/weavedoc.mjs" \
  || say "the interview's standard-level description lost the owner-correction sentence (confirm at application, never re-ask) — the one place a user hears it while choosing a level"

# 15. The bridge pins are DOUBLE-SPELLED and the two spellings must agree. artifact-contracts.mjs
# holds V1_BRIDGE/V2_BRIDGE as an executable spec, but no production module imports it (measured,
# 0.6.19) — the live gates carry their own strings. A maintainer who edits the constant and trusts
# a wiring that does not exist ships surfaces still naming the old commit; one who edits a surface
# leaves the rest. PER-OWNER token sets, because the surfaces legitimately differ (a fifth-round
# review found four pin-carrying surfaces OUTSIDE the first roster; forcing four tokens on a file
# that carries two would either fail forever or force prose distortion): each owner is checked for
# exactly what it carries today. Re-census when a surface changes: grep the four tokens repo-wide.
# The check is symmetric over its roster — either direction of a drift goes red.
# The commits are the PUBLIC repository's release snapshots. Since the 2026-10-08 split the public
# and development histories hash every release differently, so a hash copied from this
# repository's own log names a commit no user can fetch (0.7.9 re-pinned exactly that).
while IFS='|' read -r f toks; do
  [ -n "$f" ] || continue
  for tok in $toks; do
    grep -qF -- "$tok" "$REPO/$f" \
      || say "$f does not carry the bridge pin token '$tok' — the two spellings of the migration doors (the spec constants and the live surface strings) have drifted apart"
  done
done <<'EOF15'
.weavedoc/bin/lib/artifact-contracts.mjs|v0.5.21 a1c3687 v0.6.14 ccdd8f8
.weavedoc/bin/lib/mine.mjs|v0.5.21 a1c3687 v0.6.14 ccdd8f8
.weavedoc/bin/lib/cmd-validate.mjs|v0.5.21 a1c3687 v0.6.14 ccdd8f8
.weavedoc/bin/lib/validate-truths.mjs|v0.6.14 ccdd8f8
.weavedoc/bin/weavedoc.mjs|v0.5.21 v0.6.14 ccdd8f8
.weavedoc/schema|v0.5.21 a1c3687 v0.6.14 ccdd8f8
.weavedoc/FORMATS.md|v0.5.21 v0.6.14 ccdd8f8
UPGRADING.md|v0.5.21 a1c3687 v0.6.14 ccdd8f8
README.md|v0.5.21 a1c3687 v0.6.14 ccdd8f8
EOF15

# 16. The advisory close is ONE contract with four owners — the ruling path in review (who may
# close, what gets recorded, the attribution bar), the loop's second door in refine, and the two
# DESCRIBERS (FORMATS' review.md field contract, the shipped review.md template comment). Same
# class as check 6: a cold session resumes the loop from whichever document it opens first, so
# one describer still teaching "loops until repeat" un-teaches the user's door — and an operator
# teaching the door without the attribution bar would let a machine-written accepted: close the
# lane, which is the dismissal-one-level-up the Human queue exists to intercept. TEXT check, same
# honesty as 5-7: presence, never obedience. The tokens are the contract's own vocabulary;
# renaming it legitimately moves this list too. (.claude copies checked; check 11's byte-compare
# territory covers the .agents twins.)
grep -qF "The user may close the advisory lane" "$REPO/.claude/skills/weavedoc-review/SKILL.md" \
  || say "review lost the advisory-close ruling path — refine still offers the second door with nobody defining who may open it or what must be recorded"
grep -qF "closed by the user's recorded ruling" "$REPO/.claude/skills/weavedoc-refine/SKILL.md" \
  || say "refine lost the advisory close's second door — its loop describes convergence-only while review still grants the ruling (the check-6 two-answers class)"
grep -qF "The user's advisory close lives in this block too" "$REPO/.weavedoc/FORMATS.md" \
  || say "FORMATS no longer describes the advisory close — the field contract would describe the convergence-only loop a cold session then resumes"
grep -qF "the user closes the advisory lane" "$REPO/.weavedoc/templates/review.md" \
  || say "the shipped review template no longer names the user's close — a cold session reading the planted template first learns the convergence-only loop"

# 17. The confirmation axis (0.6.13's second correction) is ONE rule with three owners — the
# operator (verify), FORMATS' provenance contract, and WORKFLOW §5. The rule: individual
# confirmation is for what the machine decided ALONE; a value the user chose in a visible exchange
# was confirmed in place when it was applied and is never re-asked; only strict re-lists after a
# blanket pass. Measured need: 0.6.13 taught verify's Authority row and left THREE sites still
# teaching the pre-ruling shape — verify's own §Human confirmation highlight step (the two-answers
# class INSIDE one file — the operator's row said "never re-asked" while its step 2 listed
# `adopted` in the raise set), FORMATS' one-liner, WORKFLOW's parenthetical — and the drift
# surfaced as the owner being re-asked on a 0.7.3 install ("여전히 다시 물어보던데"). Both verify
# sites are pinned separately BECAUSE they disagreed while every existing pin stayed green: the
# row's sentence passing grep proves nothing about the step that renders the delta. TEXT check,
# same honesty as 5-7: presence, never obedience. (.claude copy checked; check 11's byte-compare
# territory covers the .agents twin.)
# 0.9.0 retired verify's per-run confirmation delta (owner, 2026-11-03); the axis survives in the
# report: a machine-alone judgment is a one-line notice, a user-chosen value is never re-asked.
grep -qF "is listed in the report under **Your turn** as a one-line notice, not a question" "$REPO/.claude/skills/weavedoc-verify/SKILL.md" \
  || say "verify no longer scopes its notices to machine-alone judgments — the report would turn back into a confirmation list, the 112-card surface 0.9.0 removed"
grep -qF "is never re-asked" "$REPO/.claude/skills/weavedoc-verify/SKILL.md" \
  || say "verify lost the confirmation-axis rule — a user-chosen value could be asked again, the exact friction 0.6.13 removed"
grep -qF "never re-asked" "$REPO/.weavedoc/FORMATS.md" \
  || say "FORMATS' provenance contract no longer separates the re-verify set from the confirmation surface — 'highlighted in the delta' alone reads as ask-again to a cold session that opens the field contract first"
grep -qF "never re-asked" "$REPO/WORKFLOW.md" \
  || say 'WORKFLOW §5 lost the confirmation-axis correction — its judgment-set parenthetical is where `adopted` sat before 0.6.13, and a describer still carrying that shape un-teaches the ruling'

# 18. The decision loop is ONE contract with its owner in FORMATS' section, a
# byte-identical Decisions callout in every skill (the shape checks 11/14 use, for the same reason: a drifted
# copy teaches a different ask AND can be cited to prove it), map's step-5 operating sentence, and
# WORKFLOW §4's describer. Measured need (owner, 2026-09-23): real runs rendered the whole docket
# as one prose block and closed with "t243부터 어떻게 할지 결정해주시면 됩니다" — every pending
# ruling at once, keyed by machine ids, no recommendation surface, no way to stop and resume. The
# loop's vocabulary is pinned on FORMATS once and on the callout ref copy once (the mutual
# byte-compare carries it to every skill); the operating and describing sites are pinned directly
# (the check-6/16/17 class: one describer still teaching the dump un-teaches the loop). The step
# report's block-render rule rides here too — same bundle, same measured reading failure ("줄글로
# 주루룩"). Since 0.7.13 the spine also carries where an ask's substance goes and how it is laid out
# (the question carries the item · lay the ask out): it reversed 0.7.10's message-body rule, and a
# reversal is the sentence a later edit most easily puts back. TEXT, never obedience — the honesty
# checks 5-7 state about themselves.
# VACUITY GUARD: $skills and its >=10 floor ran in check 10; g18ref empty fails its own line, so an
# extraction that found nothing cannot read as agreeing copies.
grep -q '^## The decision loop' "$fmts" \
  || say "FORMATS.md has no '## The decision loop' section — every skill's callout points at a contract that is not there"
for s in \
  "One item per ask" \
  "Substance first, the id last" \
  "Apply each ruling as it lands" \
  "Stopping is normal, and resume is free" \
  "The question carries the item" \
  "Lay the ask out"; do
  grep -qF -- "$s" "$fmts" \
    || say "FORMATS' decision loop lost a spine sentence: '$s' — the ask shape (one-at-a-time · words-not-ids · recommend-and-escape · stop-and-resume) is carried by these sentences and nothing else"
done
g18ref=""; g18refname=""
for s in $skills; do
  g18blk=$(awk '/^> \*\*Decisions:/{f=1} f{ if ($0 ~ /^>/) print; else exit }' "$s/SKILL.md")
  if [ -z "$g18blk" ]; then
    say "$(basename "$s") is missing the Decisions callout — the decision loop has an owner in every skill and this one dropped it"
    continue
  fi
  if [ -z "$g18ref" ]; then g18ref="$g18blk"; g18refname=$(basename "$s")
  elif [ "$g18blk" != "$g18ref" ]; then
    say "$(basename "$s")'s Decisions callout differs from $g18refname's — a byte-identical copy in every skill is the contract, and this copy has drifted"
  fi
done
[ -n "$g18ref" ] || say "no skill carries the Decisions callout at all — a copy missing from every skill must not read as copies that agree"
if [ -n "$g18ref" ]; then
  for s in \
    "The decision loop" \
    "one item per ask" \
    "(추천)" \
    "free-form answer" \
    "question carries all of it" \
    "resume at the first unruled item"; do
    printf '%s\n' "$g18ref" | grep -qF -- "$s" \
      || say "the shared Decisions callout lost a contract element: '$s' — byte-identical copies of a callout missing it are the loss in every skill"
  done
fi
grep -qF "one entry at a time" "$map" \
  || say "map's step 5 no longer rules one entry at a time — the operating site would render the docket as one ask while the callout above it teaches the loop (the in-file two-answers drift check 17 measured)"
grep -qF "one entry at a time" "$REPO/WORKFLOW.md" \
  || say "WORKFLOW §4 no longer describes the one-at-a-time ruling — a cold session that opens the map first learns the dump"
grep -qF "one bullet per item" "$fmts" \
  || say "FORMATS' step report lost the block-render rule (one bullet per item) — the closing degrades back to the measured prose wall ('줄글로 주루룩')"

# 19. The runtime has ONE spelling in every skill (0.7.7): `node "${WEAVEDOC_ROOT:+$WEAVEDOC_ROOT/}
# .weavedoc/bin/weavedoc.mjs"`. The prefix is empty unless a host names the mine — a git-worktree
# session sharing the original checkout's — and a call site still spelling the bare relative path
# runs the WORKING DIRECTORY's copy of the runtime there (or nothing, in a worktree without
# .weavedoc/) while its neighbours reach the named mine. Both trees are swept: 10b's byte-compare
# proves the copies agree, and two agreeing copies of a bare spelling are one defect twice. The
# PowerShell prefix rides in every callout that teaches the platform rule, because PowerShell
# expands `${…:+…}` to nothing (measured) — a callout without it leaves the documented Windows shell
# unable to honour the variable. TEXT, never obedience (checks 5-7's honesty); the regression case
# acct_skill_runtime_spelling_reaches_the_named_mine EXECUTES both spellings.
bare=$(grep -rnF 'node .weavedoc/bin/weavedoc.mjs' "$REPO"/.claude/skills/weavedoc-* "$REPO"/.agents/skills/weavedoc-* \
  "$REPO/.weavedoc/READ.md" "$REPO/.weavedoc/templates/claude-block.md" "$REPO/.weavedoc/templates/agents-block.md" 2>/dev/null || true)
[ -z "$bare" ] || say "a skill or consumer surface still spells the runtime without the WEAVEDOC_ROOT prefix — under a named root that call runs the working directory's copy, not the named mine: $bare"
# VACUITY GUARD: a sweep that found no prefixed call at all would leave the bare-spelling check above
# passing over skills that no longer call the runtime, or over a spelling this file no longer knows.
npre=$(grep -rhoF 'node "${WEAVEDOC_ROOT:+$WEAVEDOC_ROOT/}.weavedoc/bin/weavedoc.mjs"' "$REPO"/.claude/skills/weavedoc-* 2>/dev/null | wc -l)
[ "${npre:-0}" -ge 9 ] || say "only ${npre:-0} prefixed runtime call(s) across the skills — the spelling moved without this check, or the extraction is broken"
for s in $skills; do
  grep -q '^> \*\*Running weavedoc' "$s/SKILL.md" || continue
  grep -qF '$(if ($env:WEAVEDOC_ROOT) { "$env:WEAVEDOC_ROOT/" })' "$s/SKILL.md" \
    || say "$(basename "$s")'s platform callout lost the PowerShell prefix — PowerShell expands \${…:+…} to nothing, so its sessions would silently drop WEAVEDOC_ROOT"
done
# 19b. The runtime follows the named root by itself; the AGENT's own file tools follow it only
# because a sentence says so (owner's ruling, 0.7.7: "the skills carry it"). ONE callout, a
# byte-identical copy in every skill — the shape of checks 11/18, for their reason: a drifted copy teaches a
# different root and can be cited to prove it — plus its spine pinned on the shared copy, and the
# same rule on the two consumer surfaces a cold reader meets first (READ.md, the planted pointer).
# Without it a worktree session writes a material into its own copy and the runtime, reading the
# named mine, never sees it. TEXT, never obedience (checks 5-7's honesty).
g19ref=""; g19refname=""
for s in $skills; do
  g19blk=$(awk '/^> \*\*Where the mine is\./{f=1} f{ if ($0 ~ /^>/) print; else exit }' "$s/SKILL.md")
  if [ -z "$g19blk" ]; then
    say "$(basename "$s") is missing the 'Where the mine is' callout — its file reads and writes would follow the working directory, not the named mine root"
    continue
  fi
  if [ -z "$g19ref" ]; then g19ref="$g19blk"; g19refname=$(basename "$s")
  elif [ "$g19blk" != "$g19ref" ]; then
    say "$(basename "$s")'s 'Where the mine is' callout differs from $g19refname's — a byte-identical copy in every skill is the contract, and this copy has drifted"
  fi
done
[ -n "$g19ref" ] || say "no skill carries the 'Where the mine is' callout at all — a copy missing from every skill must not read as copies that agree"
if [ -n "$g19ref" ]; then
  for s in \
    'is relative to the **mine root**' \
    'unless the environment sets `WEAVEDOC_ROOT`' \
    'goes under `$WEAVEDOC_ROOT/`' \
    'echo "${WEAVEDOC_ROOT:-}"' \
    'PowerShell `$env:WEAVEDOC_ROOT`' \
    'hand it resolved paths'; do
    printf '%s\n' "$g19ref" | grep -qF -- "$s" \
      || say "the shared 'Where the mine is' callout lost a contract element: '$s' — byte-identical copies of a callout missing it are the loss in every skill"
  done
fi
grep -qF 'unless the environment sets `WEAVEDOC_ROOT`' "$REPO/.weavedoc/READ.md" \
  || say "READ.md no longer locates the mine under WEAVEDOC_ROOT — a consumer in a worktree would open the card paths pull prints in its own copy"
grep -qF 'When `WEAVEDOC_ROOT` is set' "$blk" \
  || say "the shipped pointer block no longer locates the mine under WEAVEDOC_ROOT — a worktree session would look for READ.md where it may not exist"

# 20. The output contract is ONE contract with three owners — FORMATS' section (the owner: its six
# rules and the answer's report shape), weavedoc-ask (the operator, whose Result IS the answer
# because the run writes nothing), and READ.md (the consumer surface every outside reader meets
# first). The owner's identity ruling (2026-10-27) made the answer the base output and no
# contradiction a goal rather than a guarantee; rule 6 is the sentence that answers the audit's
# lost fact ("a new fact the user gave while answering stayed one line in a verification record").
# The Korean term rides here too — 원천, never 광산: no shipped surface says 광산, and the one
# glossary line is the place that says so. And the consumer pointer, the third planted block: its
# markers must never be the mine block's, or a project that is also a mine reads it as a stale
# CLAUDE-BLOCK. TEXT, never obedience (checks 5-7's honesty).
grep -q '^## The output contract' "$fmts" \
  || say "FORMATS.md has no '## The output contract' section — weavedoc-ask and READ.md point at a contract that is not there"
for s in \
  "**Grounding.**" \
  "**No side-taking.**" \
  "**A blank is a blank.**" \
  "**Labels travel.**" \
  "**The refinement state is disclosed.**" \
  "**The way back.**" \
  "the output never fixes the mine itself" \
  "An answer's report"; do
  grep -qF -- "$s" "$fmts" \
    || say "FORMATS' output contract lost a rule: '$s' — every output (answers, documents, outside readers) reads its limits from these six rules"
done
ask="$REPO/.claude/skills/weavedoc-ask/SKILL.md"
for s in \
  'The output contract' \
  'its `Result` is the answer itself' \
  'writes nothing to the mine' \
  'consumer-block.md'; do
  grep -qF -- "$s" "$ask" \
    || say "weavedoc-ask lost a contract sentence: '$s' — the operator of the base output would answer, report or write by a rule of its own"
done
grep -qF 'The output contract' "$REPO/.weavedoc/READ.md" \
  || say "READ.md no longer points at the output contract — a reader outside the pipeline would answer from the mine with no rule for blanks, both sides or the way back"
grep -qF 'The mine is 원천 in Korean' "$fmts" \
  || say "FORMATS lost the glossary line (the mine is 원천 in Korean) — agents translate 'mine' on the fly again, which is how 광산 reached the owner's reports"
# Every shipped surface but CHANGELOG (history keeps its words) and FORMATS' own glossary line,
# which has to name the word it retires.
g20=$( { grep -rnF '광산' "$REPO"/.claude/skills/weavedoc-* "$REPO"/.agents/skills/weavedoc-* \
         "$REPO/.weavedoc/READ.md" "$REPO/.weavedoc/PARSER-MODEL.md" "$REPO/.weavedoc/templates" \
         "$REPO/README.md" "$REPO/METHODOLOGY.md" "$REPO/WORKFLOW.md" "$REPO/UPGRADING.md" 2>/dev/null
       grep -nF '광산' "$fmts" 2>/dev/null | grep -vF 'The mine is 원천 in Korean'; } || true)
[ -z "$g20" ] || say "a shipped surface says 광산 — the Korean term is 원천 (owner, 2026-10-27): $g20"
cblk="$REPO/.weavedoc/templates/consumer-block.md"
if [ ! -f "$cblk" ]; then
  say "the shipped consumer pointer ($cblk) is missing — weavedoc-ask would plant a block retyped from prose"
else
  grep -qF '<!-- weavedoc:consumer:begin -->' "$cblk" && grep -qF '<!-- weavedoc:consumer:end -->' "$cblk" \
    || say "the consumer pointer lost its own markers — a re-plant could not find the block it replaces"
  grep -qF -e '<!-- weavedoc:begin -->' -e '<!-- weavedoc:end -->' "$cblk" \
    && say "the consumer pointer carries the mine block's markers — in a project that is also a mine, validate would compare it against claude-block.md and cry CLAUDE-BLOCK-STALE"
  grep -qF '{MINE}/.weavedoc/READ.md' "$cblk" \
    || say "the consumer pointer no longer sends its reader to the mine's READ.md — a pointer that points nowhere is the whole artifact gone"
  grep -qF -- '--root "{MINE}" search' "$cblk" \
    || say "the consumer pointer's lookup lost --root — in a reading project that is a mine itself (or sits inside one), the runtime's walk from the working directory answers from that mine instead"
fi

# ISSUE-13: a plain (unquoted) `description:` carrying ": " is not YAML — strict readers (js-yaml in
# Hammoc's palette) fail on the whole frontmatter and fall back to the folder name. Every shipped
# skill's description stays a quoted scalar or free of ": ". VACUITY GUARD: the glob must find skills.
nsk=0
for f in "$REPO"/.claude/skills/*/SKILL.md "$REPO"/.agents/skills/*/SKILL.md; do
  [ -f "$f" ] || continue
  nsk=$((nsk + 1))
  d=$(sed -n '2,10{/^description:/p}' "$f" | head -1 | sed 's/^description:[[:space:]]*//')
  [ -n "$d" ] || { say "$f has no description: line in its frontmatter"; continue; }
  case "$d" in \"*|\'*) continue ;; esac
  case "$d" in *': '*) say "$f: the unquoted description carries ': ' — YAML reads it as a new key (ISSUE-13)" ;; esac
done
[ "$nsk" -ge 10 ] || say "found only $nsk SKILL.md file(s) — the skill glob is broken, not the frontmatter"

[ "$fail" -eq 0 ] && echo "doccheck: docs and code agree"
exit "$fail"
