# tests/ — 추적되는 회귀 suite

[IMPROVEMENT_PLAN.md](../IMPROVEMENT_PLAN.md) Phase 0에서 이관, Phase 2에서 격리·CI 완성. 원본은 gitignore된 `notes/`의 개발 suite였다 (byte-identical 이관, bundle `2026-08-02.2` 기준 — 이후 케이스는 각 작업 단위가 추가).

## 실행

```bash
bash tests/regress.sh            # 전체 케이스 (병렬 -j6)
bash tests/regress.sh gate       # 이름에 "gate"가 들어간 케이스만
bash tests/regress.sh --resume   # 같은 구성의 이전 결과 재사용, 남은 것만
bash tests/regress.sh --one NAME # 케이스 하나, 출력 인라인 (pristine 자동 생성)
#   ↑ 결과를 찍은 뒤 KEY seal도 건다: 실행 중 트리가 바뀌면 케이스가 PASS여도 rc 2로 끝난다
#     (키를 한 번 더 계산하므로 케이스당 ~40% 느리다)
```

기본 러너는 **배포되는 런타임**(`node .weavedoc/bin/weavedoc.mjs`)이다. bash 판이 함께 배포되던 동안 기본값이 그쪽이어서 **로컬에서 그냥 돌리면 제품이 아니라 기준을 채점**하고 있었다(v0.4.0 외부 리뷰 지적, 번들 2026-08-05.3에서 수정). 다른 대상을 채점하려면 `WD_BIN="<인터프리터> <진입점>"`.

MSYS는 프로세스 생성을 전역 직렬화한다 — Windows에서 이 suite가 느린 이유는 런타임(Node)이 아니라 **프로세스를 몇 번 띄우느냐**다. 실측(2026-08-07; 케이스당은 v0.5.12 시점 직렬 측정, sweep은 507케이스 -j6 실측):

| | 케이스당 | 전체 sweep |
|---|---|---|
| Windows 네이티브 (v0.5.11까지) | 5.2s | **30분+** |
| Windows 네이티브 (현재) | 1.76s | **4분 29초** |
| Linux 컨테이너 | — | **33초** |

**케이스당 남은 1.76s는 픽스처 복사 706ms + CLI 1회 833ms**가 거의 전부다(50개 파일 복사와 black-box 실행 — 둘 다 설계상 줄일 수 없다). 케이스당 수치는 직렬 측정이고 sweep 열은 `-j6` 실측이라 단순 곱셈으로는 맞지 않는다. 그 위에 있던 3.4s는 케이스마다 **캐시 KEY를 다시 계산하고**(git·find·sha256sum·각종 `--version` 등 ~25개 프로세스) **bash를 새로 띄워 이 스크립트를 다시 파싱**한 비용이었고, v0.5.12에서 없앴다: 드라이버가 `WD_REG_RES`/`WD_REG_KEY`를 물려주고 `--batch`로 워커 하나가 8케이스를 처리한다. 기각된 대안도 실측으로 적어 둔다 — **robocopy는 `cp -r`보다 느렸고**(828ms vs 639ms), **`-j`를 12로 올려도 이득이 없었다**(436→416s, 게다가 잠금 타이밍 케이스가 흔들린다 — 변경 전 하네스도 동일하게 흔들렸다).

여전히 **컨테이너가 8배 빠르므로 태그 전 검증은 컨테이너로 한다**:

```bash
bash tests/in-container.sh regress          # 전체 suite
bash tests/in-container.sh sh '<셸 명령>'    # 그 외, /work가 트리
```

## 격리 모델 (Phase 2, WD-QA-002)

- **픽스처**: 실행마다 `mktemp -d` workspace — trap으로 종료 시 제거. 병렬/중복 실행이 충돌할 수 없고, 중단돼도 workspace가 남지 않는다.
- **결과 캐시**: `$TMPDIR/wd-reg-<key>/res` — key는 `compute_key()`가 이 순서로 해시한다 — **commit · `.weavedoc/VERSION` · WD_BIN · schema · `.weavedoc/schemas` 트리 전체 · `.weavedoc/bin` 트리 전체 · `$WD_ENTRY` · `tests/**`의 `*.sh`+`*.mjs`(baseline 제외) · README·CHANGELOG·FORMATS · golden·templates · READ.md·baseline manifest 2개 · `.claude/skills` 내용 · `.agents/skills/weavedoc-*` 내용 · git 인덱스(`ls-files -s`) · 경로 목록(`key_paths`) · node/OS/bash/awk/sed 버전 · `WD_REG_KEY_SALT`**. 런타임 전체를 넣는 이유: 진입점만 해시하면 **커밋 안 된 lib 수정 뒤 `--resume`이 이전 결과를 재사용**한다(HEAD는 커밋된 변경만 덮는다 — 같은 외부 리뷰가 지적). `--resume`은 정확히 같은 구성의 결과만 재사용할 수 있다: 다른 구성은 다른 디렉터리라서, 오래된 결과는 걸러지는 게 아니라 **도달 불가능**하다. (`WD_REG_KEY_SALT` 환경변수로 강제 새 키 가능. 쌓인 `wd-reg-*` 디렉터리는 언제든 지워도 된다.)
- 워커는 부모의 workspace를 env로 상속하며, mktemp를 **만든** 호출만 제거를 담당한다.
- **git 환경**: `tests/git-env.sh`가 `git rev-parse --local-env-vars`가 세는 변수를 **전부 unset**하고, 거기에 없는 **pathspec 4종**(`GIT_LITERAL_PATHSPECS`·`GIT_NOGLOB_PATHSPECS`·`GIT_GLOB_PATHSPECS`·`GIT_ICASE_PATHSPECS`)도 함께 지운다 (`regress.sh`·`make-manifest.sh`·`release-notes.sh`가 소싱). 훅·`rebase --exec`·`bisect run`·`submodule foreach`는 `GIT_DIR`과 `GIT_INDEX_FILE`을 내보내고 `git -c`는 `GIT_CONFIG_PARAMETERS`로 전파되므로, "커밋 전에 스윕"이 바로 그 환경이다. v0.5.16은 셋만, 그것도 찾은 호출 지점에서만 지웠고 — 상속된 `GIT_OBJECT_DIRECTORY`에서 임시 저장소가 **무관한 저장소에 object 79개를 썼으며**(케이스는 PASS), 상속된 `GIT_INDEX_FILE`에서 **키와 매니페스트가 서로 다른 인덱스를 읽었다**(false-green). 호출 지점을 열거하는 대신 프로세스 환경을 정리하므로 앞으로 추가되는 git 호출도 자동으로 격리된다.

## Parser/state property matrix

`node tests/markdown-model-properties.mjs` runs the fast, deterministic Cartesian model checks without creating a mine. It covers lexical context precedence, EOLs, fence forms, slot/body states, continuation hierarchy, section boundaries and writer postconditions. `regress.sh` also runs it as a black-box meta case; an empty or shortened matrix is a failure, not a vacuous pass.

`node tests/raw-source-properties.mjs` covers the shared raw-source model — known SHA-256 vectors, the manifest's detection of add/delete/rename/byte-change, the five model states, root aliases and hardlinks, snapshot bytes, injected read races, and address resolution. It builds fixtures in a temp directory, never in the repository. Its output ends with `nonregular=`, `rootalias=` and `hardlink=`, which record which fixture form each branch used. There is no fallback left: every link fixture targets a DIRECTORY, which a Windows junction covers without privilege and a POSIX symlink covers by ignoring the type argument, so the same branches run on every host and a creation failure raises instead of skipping. Identity checks are BigInt end to end — Number holds 53 exact bits and NTFS inodes are 64.

`node tests/quote-marker-properties.mjs` covers the v3 quote marker — grammar (fail-closed on unknown, duplicate, empty and truth-sourced attributes), marker↔quote-block association, the unmarked-blockquote population rule, fence precedence through the shared scanner, resolution through the raw-source model, byte-domain comparison, and the binary / not-checkable boundary. It was written **before** the module, as the plan requires, and every assertion first failed with "Cannot find module".

`node tests/artifact-contract-properties.mjs` covers artifact **version negotiation** and the two bridge pins — the executable spec of the gate rules mine.mjs and validate hand-carry (no production module imports it; doccheck's bridge-pin sync check ties the two spellings). It used to also execute the Phase-1 role-contract model against `.weavedoc/schemas/v3`; that whole apparatus retired in 0.6.18 (Phase 2 never arrived, this driver was its only executor, and the frozen draft had drifted behind the live schema), taking the totals from groups=9 cases=212 to groups=2 cases=25 (27 since 0.12.0, whose supported set is schema 4 alone — v3 is a refusal toward `migrate v4`; a version is read as a canonical integer, `03` is not 3). The exact total stays pinned so deleting an axis is a failure even when every remaining assertion is green.

`node tests/current-truth-e2e-properties.mjs` covers the **schema-4 user flows end to end** (0.12.0 P3-B) on mines built the way the skills say — init's steps, gather's material shape, map's change files: a new mine born schema 4, a new material as cleanup debt, the shipped example change file, a correction 7 → 14 through the per-correction review, evidence-only values as leads, the plan must:/required_truths gates, a conflict ruling as one change, the post-migration worklist, and both harnesses' skills identical with every runtime call they spell real. Exact totals are pinned in `meta_current_truth_e2e_properties`.
`node tests/current-truth-p3fix-properties.mjs` pins the **Codex P3 review counterexamples** (0.12.0 P3 fix, R1–R7 and R11–R13) on throwaway schema-4 mines: a config or schema change mid-read is read again (and a list cursor from before it is stale); `--k 1` still finds an eligible fact ranked 51st by a fake local embedding command; human search and pull print the judged pairs with the other side; a verify.md that exists but cannot be read refuses search, list and pull; unmapped materials are list debt under any tag filter; `list --conflicts` pages cut conflict references to the end; a plan note inside a fence or quoted in a comment block is no declaration and a doubled field is a problem; a correction's second batch is its own change; only a real decision closes a cleanup item; retag A→B→A→B (same day, next day, documents-only, interrupted then resumed) gives distinct keys and a parseable history, and the central truth apply refuses a recorded key with new work. Its second half (R8–R10, R12 residual) runs verify's runtime steps on synthetic mines: a pair awaiting a re-judgment on verified or carried cards is in `scope`'s C axis and in `readset`'s scope (whole and swept), its `currency.jsonl` carries what an `applies` is built from and the run ends once it is judged; an unsettled value judged `ask` answers nothing; the close attests the live cards only; a later invalid or hidden cleanup line reopens an item. The verify skill's judge contract is checked as text only — no runtime proves what a cold judge means. A third part pins the Codex re-review residuals: the schema selection (the mine's own schema appearing or vanishing over the fallback) is read again; a relation line outside its section or out of shape refuses every reader while closed examples and history stay legal; an evidence file with no card grounds nothing; a review naming material sides only reaches the judge with its spans (`judge only`, whole and swept) and closes. Exact totals are pinned in `meta_current_truth_p3fix_properties`; the hook half (R14) is `acct_hook_gate_v4_facts_only_through_truth_apply`.

`node tests/current-truth-properties.mjs` covers the **schema-4 current-truth readers** (0.12.0 P3-A, current-truth plan §5.1/§9.5) on throwaway v4 mines built through `truth apply`: search protocol 2 (current facts only — no fragment, quote or history; k on eligible results; strict vs standard), `list` (the whole range judged before paging, per-tag and required-tag counts, snapshot-bound cursors), `truth content` (exact full_text bytes) and the audit reads, the whole-input drift re-check, damaged state, retag through one truth apply, and pull/impact/effects/status on v4. Exact totals are pinned in `meta_current_truth_properties`.

`node tests/current-truth-p4fix-properties.mjs` pins the **Codex P4 review counterexamples** (0.12.0 P4 fix, R1–R3): the version field read one way everywhere (a canonical integer — `03`, `02`, `04` are unreadable for every reader, validate and the executable spec, while `3`, `2`, `4` keep their answers); the supported ceiling is the runtime's 4, never the mine's `.weavedoc/schema` value (5 refused, 3 does not lower it, a customised file at 4 reads); the truth apply marker under the same path boundary as every planned file (a `.weavedoc-state` junction or symlink refuses apply, resume and abort before the marker is created, read or removed, both trees unchanged); and (R4, residual review) every state writer — `alloc`, `conflict add`/`remove`, `propagate`, `migrate --apply`/`--rollback` — under one state boundary (`stateWriteFault`) judged before the first side effect, through the CLI and when the library function is called directly, with the explicit `--backup-to` outside backup and its rollback unchanged. A state FILE symlink can be created only on POSIX here (Windows needs a privilege), so the totals are 4/62 on Windows and 4/64 on POSIX. Totals pinned in `meta_current_truth_p4fix_properties`.

`node tests/truth-model-properties.mjs` covers the **schema-4 truth model** (0.12.0 P1, current-truth plan §9) on throwaway v4 mines: the evidence / currency-review / history / inflight formats (closed vocabulary, whole-file refusal), the four axes — V against the current unit digest (failed only on these bytes, changed-after-verify with its prior verdict, unknown for a damaged ledger), S (seal, revision, anchor, corrections aimed at a section with no byte changed, corroborating damage vs a normal retraction vs a legacy id), C (conflicts, the required currency ledger), W (inflight, migration journal) — validate's v4 diagnostics, attest's unit digest, the document gate (`required_truths`, eligibility at the document's authority) and what moves contextDigest v4 and what must not. It also pins that a v3 mine is judged by no v3 rule — every reader and validate refuse it toward `migrate v4` (`VER-V3-MIGRATE`) — and that `displace` refuses on v4, and (P2 fix, Codex review R10–R12) that an anchor covers the whole quote, that a marker or journal which exists but cannot be read is never absent, and that the model's snapshot records every input it read — material frontmatters and the material/card lists included — for `drift()` to re-check. Exact totals are pinned in `meta_truth_model_properties`.

**schema 4 기본 fixture (0.12.0).** 런타임이 schema 4만 읽고 쓰므로 회귀의 기본 원천도 schema 4다. `regress.sh`의 `mkpristine`은 init·gather·map·verify가 남기는 v4 원천(상태 파일 셋, `truth apply`로 쓴 t001, coverage, 문서)을 만들고, v3 원천은 `mkpristine3`/`use_v3`로 **migration 전용 fixture**로만 남는다(거절 검사와 `migrate v4` 입력). property suite는 `tests/v4-fixture.mjs`(`makeMine`이 카드를 한 번의 truth apply로 쓴다)를 함께 쓴다. `rag-*` suite는 schema 4로 이식했고, 폐기된 공개 동작(조각 답변·`displace`·search protocol 1·`--open`/`--audit`)은 명시적 거절 검사로 바뀌었다 — 케이스별 이전 내역은 [current-truth-implementation-2026-11-16.md](../docs/design/current-truth-implementation-2026-11-16.md) P4-A 절. `node tests/retag-faultinject.mjs <old> <new> <marker|file:N>`는 retag의 truth apply를 marker 직후 또는 N번째 파일 쓰기 뒤에서 멈춰(exit 9) 재개·abort 경로를 시험한다.

## CI

[.github/workflows/ci.yml](../.github/workflows/ci.yml) — **트리거마다 도는 OS가 다르다.**

- **push(main·improve/**)·PR**: `bash -n` + ShellCheck(오류 등급), **Ubuntu에서만** 전체 suite, bundle manifest 2회 재현 검증.
- **tag(`v*`)·workflow_dispatch**: 위에 더해 **Windows·macOS** matrix에서 전체 suite. 셋 다 **required**(macOS는 census 4건이 v0.3.4에서 해소되어 2026-08-04 승격). Windows는 분당요금 2배, macOS는 10배라 계약이 걸리는 지점 — 태그 — 에서만 돈다. (CI sweep 실측 2026-08-07, 같은 축끼리: Windows **2m28s** — 같은 CI에서 v0.5.12 직전 트리는 **5m18s**였다. macOS 49s · Linux 41s. 로컬 Windows 네이티브는 별개 축이다 — 위 표의 4분 29초. 이 CI 숫자는 493케이스 시점 측정이며, 케이스가 늘면 함께 늘어난다.)

**CI는 선언된 바닥인 node 18로 돈다** (`.github/workflows/ci.yml`의 `node-version: '18'`) — 로컬은 22, 컨테이너 이미지는 20이다. 즉 **18에서만 깨지는 문법은 로컬 스윕에도 컨테이너에도 안 잡히고 태그에서 처음 드러난다**(v0.5.18 실측: `--input-type=module` 없는 `node -e` 안의 top-level await가 로컬·컨테이너 green, CI 3-OS 전부 red). 런타임 자체는 `node:fs/path/crypto`만 쓰고 18 이후 문법을 쓰지 않는다; 하네스 안의 node 프로브를 새로 쓸 땐 기존 셋처럼 **`--input-type=module`을 반드시 붙일 것**. 컨테이너 이미지를 18로 내리는 것은 미결이다.

두 경로 모두 §7.3 계약대로 실행 케이스 ID·환경을 artifact로 게시하고, suite 성패와 무관하게(`if: always()`) 종료 후 clean worktree를 확인한다.

## baseline/ 산출물

| 파일 | 내용 |
|---|---|
| `case-manifest.txt` | Phase 0 시점 182개 케이스 ID (기준선 — 이후 케이스는 suite가 자체 열거) |
| `bundle.manifest` (+`.sha256`) | 동작 결정 파일 전부의 SHA-256 (git blob 기준). 재생성: `bash tests/make-manifest.sh` — 행 수는 파일 자체가 정본이다(고정 수치를 여기 적던 관행은 두 번 낡은 채 발견돼 끝냈다: "21개"는 Phase 0의, "64개"는 그 다음의 스냅샷이었다). 포함 범위는 make-manifest.sh의 pathspec이 정본(VERSION·`.gitattributes`·bin 전체·schema·계약 문서·templates·Claude Code/Codex skills; versioned `schemas/`는 0.6.18에서 은퇴). 생성기는 **fail-closed**: 저장소가 없거나 필수 경로가 빠지면 빈 매니페스트에 rc 0이 아니라 **rc 2로 거부**한다(v0.5.18) |
| `parity-final-2026-08-05.md` | **bash 판 삭제 직전의 마지막 대조** — 회귀·코퍼스·쓰기 명령 전수·실광산·장애 주입. 삭제하면 다시 잴 수단이 없으므로 이력에 고정했다 |
| `fidtest-inventory.md` | 구 fidtest.sh 11개 실험의 판정 기록 — Phase 2에서 흡수 3 · 폐기 8로 완결, 파일 자체 제거 |
| `golden/` | 최소 정상 fixture에 대한 각 명령의 human output 스냅샷 (동작 변경 시 커밋 단위로 갱신) |
| `perf-baseline.md` | validate 3회 median 39.658s (Phase 4의 70% 목표 기준점) |
| `run-2026-08-02.md` | Phase 0 이관 직후 182/182 독립 재실행 기록 |

## 남은 부채

- 기대 문자열 assertion → diagnostic code 기반 exact assertion: **code 체계 도입(§10 단위 11)과 동시에** 진행한다 — 코드가 없는데 코드 기반 assertion을 먼저 쓸 수는 없다.
