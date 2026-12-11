# UPGRADING

이 런타임은 **schema 4 전용**입니다. schema 3 원천은 이 런타임의 `weavedoc migrate v4`로 옮깁니다. 그보다 오래된 원천은 예전처럼 고정 bridge를 먼저 거칩니다. v2→v3 이주기는 0.6.15에서 은퇴했고, v1 경로가 먼저 밟았던 것과 같은 방식으로 **그것을 실은 마지막 번들에 핀으로 고정**해 두었습니다(아래 *스키마가 낡은 원천을 만나면*).

## 0.12.0: 현재 사실만, 근거·이력 분리, schema 4 — **명시적 전환이 필요합니다**

> 0.12.0은 계획한 실측 비교(비용·품질)를 끝내지 않고 출고했습니다. 효율이나 품질이 좋아졌다는 판정은 없습니다(CHANGELOG 0.12.0).

**번들만 바꿔서는 원천이 전환되지 않습니다.** 0.12 번들을 0.11 원천에 덮어쓰면 원천 파일은 하나도 바뀌지 않습니다. 대신 원천을 읽거나 쓰는 일반 명령(search·list·pull·status·scope·reindex·truth·attest…)이 stdout 없이 exit 2로 거절하고, stderr에 `migrate v4` 순서를 안내합니다. `version`·`validate`·`migrate`와 원천을 읽지 않는 도움 명령(`lang`·`locale`·`interview`·`activate`, 사용법 출력)은 그대로 돕니다. `validate --json`은 `VER-V3-MIGRATE` 진단 하나만 내고 v3 내용은 판정하지 않습니다. 전환하기 전에는 원천에서 답이 나오지 않습니다.

안전한 순서:

1. `node .weavedoc/bin/weavedoc.mjs version` — 번들이 schema 4를 읽는지 확인합니다.
2. 열린 verify 회차나 끝나지 않은 consecrate가 있으면 **옛 번들에서** 먼저 끝냅니다. 다음 단계의 `--check`가 이런 blocker를 알려 줍니다. 다른 writer가 lock을 잡고 있거나 손상된 marker가 있어도 거절됩니다.
3. `weavedoc migrate v4 --check` — 아무것도 쓰지 않습니다. 옮겨지는 것, 이어지는 검증(carry), 정리할 부채, blocker를 읽습니다. `--json`도 됩니다.
4. `weavedoc migrate v4 --apply` — 무엇보다 먼저 backup을 씁니다. backup에 담기는 것은 이 전환이 쓰는 모든 파일의 전후 bytes(전에 없던 파일은 없었다는 기록)와 manifest이고, 원천 전체(자료 원본·문서 등 전환이 건드리지 않는 파일)의 사본이 아닙니다. 기본 위치는 원천 안의 `.weavedoc-migration-backup/v4-<stamp>/`(git에서 스스로 제외됨)이고, Git이 아닌 원천이거나 backup을 원천 밖에 두려면 `--backup-to <dir>`(원천 밖의 빈 폴더)을 씁니다. 원천 전체를 보존하려면 전환 전에 따로 복사해 둡니다. 이어서 journal(`.weavedoc-state/migration-v4.json`)에 단계를 기록하며, 버전 줄을 마지막에 씁니다. 도중에 멈추면 같은 `--apply`로 이어 갑니다. journal이 있는 동안에는 다른 명령이 원천을 읽지 않습니다. `weavedoc migrate v4 --rollback`(외부 backup이면 `--rollback --backup <dir>`)은 전환이 쓴 파일이 모두 전환 전이나 후의 bytes 그대로이고, 그 뒤 새 이력·카드·근거나 끝나지 않은 truth apply가 없을 때만 전환 전 bytes를 그대로 되돌립니다. 그렇지 않으면 아무것도 바꾸지 않고 거절합니다.
5. `weavedoc validate` 뒤 **의미 정리**: `weavedoc migrate v4 --worklist`와 weavedoc-map의 *After a migration*. 정정 검토, 재판정을 기다리는 pre-v4 scoped/record 쌍, 휴리스틱 목록을 처리합니다. 이어지지 않은 검증은 weavedoc-verify가 맡습니다.

전환이 하지 않는 일:

- **구조만 옮깁니다.** 카드 본문은 근거 파일의 인용이 되고, `corroborated_by`는 legacy 근거 항목이 됩니다. 의미는 판정하지 않습니다. 같은 대상의 옛 값이 카드로 남아 있었다면 그대로 옮겨지므로, 정리는 map이 합니다.
- **검증은 일부만 이어집니다.** v3 검증 행이 정확한 bytes에 묶여 있던 카드만 verified로 이어지고, failed는 failed로 남습니다. 나머지는 미검증입니다.
- 정리가 끝나기 전에는 검토 대기 사실과 검토 안 된 정정이 답에 쓰이지 않습니다(pending·uncurated).
- **문서 seal은 모두 stale이 됩니다.** context digest가 schema와 함께 바뀌기 때문이고, 의도된 동작입니다. 다시 review한 뒤 consecrate합니다.

그 밖의 변화:

- **쓰기는 `truth apply <change.json>` 하나입니다.** 카드·근거·이력을 손으로 고치면 hook gate가 막습니다. 예시는 `.weavedoc/templates/truth-change.json`입니다.
- **조회는 protocol 2입니다.** `search`는 eligible한 현재 사실만 답으로 주고, `list --tags`는 범위 전체를 판정합니다. 자료 원문 구간 답변, `displace`, `search --open`·`--audit`는 폐기됐습니다. capability는 `displaced`가 빠지고 `current-truth`가 들어갔습니다. protocol 1을 읽던 도구와 화면은 바꿔야 합니다.
- **init을 다시 실행(reconfigure)하면** 안내 블록과 없는 상태 파일(`currency-review.json` 등)이 채워집니다. 원천 버전은 바꾸지 않습니다. 버전을 바꾸는 것은 `migrate v4`뿐입니다.
- **버전 줄은 정규 정수여야 합니다**(`03`은 3이 아님). 원천 `.weavedoc/schema`의 `schema.version`을 고쳐도 runtime이 읽는 형식은 바뀌지 않습니다.
- **`.weavedoc-state`는 원천 안에 둡니다.** 그 폴더나 그 안의 상태 파일이 원천 밖을 가리키는 symlink·junction이면 상태를 쓰는 명령이 거절합니다.


## 0.11.0: 새 자료는 원문 구간으로 답하고, 카드는 필요한 사실만 만듭니다

데이터 이주는 없습니다. 번들(`.weavedoc/`)과 두 스킬 트리를 평소처럼 복사합니다. 기존 카드·판정·문서는 다시 쓰지 않습니다.

- **기존 자료는 그대로 카드로만 답합니다.** `answer_basis`가 없는 자료는 `truths`로 읽습니다. 과거에 기각한 값이 원문에 남아 있어도 다시 답이 되지 않습니다. 새로 gather하는 자료에만 `answer_basis: fragments`가 붙습니다.
- **schema가 추가만으로 바뀌었습니다**(v3 유지). `contextDigest`는 `.weavedoc/schema` 전체를 해시하므로, 봉인된 final이 있는 원천은 그 문서가 `GATE-CONTEXT-CHANGED`가 됩니다. 다시 리뷰하고 확정해야 하며, 자동으로 재봉인하지 않습니다. 0.11.0을 만들 때 확인한 프로젝트 세 곳에는 봉인된 final이 없었습니다.
- **init을 다시 실행(reconfigure)하면** CLAUDE.md · AGENTS.md 블록의 조회 안내(`search`)가 갱신되어 `CLAUDE-BLOCK-STALE` · `AGENTS-BLOCK-STALE` 경고가 사라집니다. 경고는 차단하지 않습니다.
- **전파 기록(`.weavedoc-state/propagation.json`)은 없어도 됩니다.** 카드 전용 원천에서는 아무것도 하지 않습니다. fragments 자료가 처음 들어오면 `status`가 `propagation owed`를 보여 주고, 첫 `weavedoc propagate`가 문서를 한 번씩 stale로 표시한 뒤 기록을 만듭니다.
- **임베딩은 선택입니다.** `.weavedoc-retrieval.json`이 없으면 검색은 lexical만 돌고 그렇다고 밝힙니다. 설정과 `.weavedoc-cache/`는 `config.yaml` 밖에 있어 문서 봉인에 영향을 주지 않습니다. 자료를 외부로 보내는 명령은 사용자가 직접 설정하지 않는 한 실행되지 않습니다.
- **검색이 전보다 엄격하게 닫습니다(ISSUE-12).** `conflicts.json`을 읽지 못하면 검색이 거절합니다. verify.md의 판정 기록을 온전히 읽지 못하면 어떤 구간도 답하지 않고, `propagate`도 거절합니다. 검증 원장에 식별자 없는 행이 있으면 모든 카드와 자료가 `unknown`입니다. 어느 경우든 `weavedoc validate`가 고칠 곳을 짚습니다. Linux·macOS에서 이름에 백슬래시가 든 `materials/`·`documents/` 항목은 이제 읽지 않고, validate가 `ENTRY-NAME`으로 막습니다. schema의 원장 이름을 바꾸지 않았다면 할 일은 없습니다.
- **Hammoc 대시보드도 0.11.0 지원 판을 함께 사용합니다.** 구버전은 verify.md의 `status: not-run`, `[displaced]`/`[released]`, `answer basis`, `propagation owed`, `stale_reason`을 해석하지 못합니다. 연동 담당자는 CHANGELOG의 **Hammoc 연동 변경(ISSUE-12)**에 적힌 경로·판정·JSON 규칙을 반영하고, 버전 번호와 함께 최종 태그의 파일 바이트와 fingerprint를 대조해 번들을 교체해야 합니다.

## 0.10.1: init 설문이 verify 강도를 묻지 않습니다

데이터 이주는 없습니다. 번들(`.weavedoc/`)과 스킬 트리를 평소처럼 복사합니다.

- **`config.yaml`은 그대로 둡니다.** `verify:` 아래 키는 0.9.0부터 읽히지 않지만 유효한 값이라 지울 필요가 없습니다.
- **init을 다시 실행(reconfigure)해도 verify 강도는 묻지 않습니다.** 언어를 확인한 다음 런타임이 내는 다섯 문항을 묻습니다. 규모 답은 `review.scale`에만 들어가고, `verify:` 블록은 건드리지 않습니다.

## 0.10.0: 판정은 명령이 반영하고, 판정 말이 셋 늘었습니다

데이터 이주는 없습니다. 번들(`.weavedoc/`)과 스킬 트리를 평소처럼 복사합니다.

- **0.9.0이 쓴 `## Adjudications` 줄은 그대로 읽힙니다.** 새 판정 말(`bind` · `scoped`)은 다음 실행부터 씁니다. 0.9.0에서 `compatible`로 닫은 쌍 가운데 범위가 다른 것은 다시 판정하지 않습니다. 어느 카드든 바뀌면 그때 새로 읽힙니다.
- **진행 중이던 verify 실행도 이어집니다.** 다음 판정부터 `adjudicate`로 반영합니다. 같은 파일을 두 번 반영해도 중복되지 않고, 사용자가 이미 판정한 쌍은 다시 열리지 않습니다. 0.9.0 방식으로 손으로 적은 줄은 실행 번호가 없으면 "이번 실행의 줄"로 치지 않습니다.

## 0.9.0: verify는 단계마다 한 번, 묻는 것은 명백한 충돌뿐

데이터 이주는 없습니다. 번들(`.weavedoc/`)과 스킬 트리(`.claude/skills/weavedoc-*`, `.agents/skills/weavedoc-*`)를 평소처럼 복사합니다. 포인터 블록과 hook entry는 그대로라 `weavedoc-init`을 다시 돌리지 않아도 됩니다.

- **`truths/verify.md`는 그대로 둡니다.** 옛 라운드 기록(T# 판정표, `consecutive_passes`, Human queue 항목)은 읽히는 기록으로 남습니다. 다음 verify 실행이 새 모양으로 이어 씁니다(`status` · `round` · `verified_at`, `## Adjudications`에 판정 한 줄씩). 옛 do-not-raise 판정은 계속 효력이 있습니다.
- **검증 기록이 없는 카드가 많은 원천은 첫 실행이 큽니다.** verify의 범위는 `scope`가 빚진 카드입니다. 검증 기록이 전혀 없는 카드는 모두 범위에 듭니다(옛 markdown 기록만 있는 카드는 legacy-unbound라서 범위에 들지 않습니다. verify는 그중 위험한 것부터 골라 다시 검증합니다). 색인이 300KB를 넘으면 `readset`이 읽기를 여러 번으로 나누는데, 범위가 원천 대부분이면 그 횟수가 많아집니다. 실사용 원천 한 곳(카드 2,617장 중 2,437장이 범위)은 읽기 15번이었습니다. verify는 시작 보고에서 이 횟수를 알리고, 무리 하나씩 끝내며 그때마다 기록하므로 중간에 멈춰도 끝낸 무리는 다시 읽지 않습니다. 그 뒤로는 자료가 들어올 때마다 verify하면 범위가 새 카드로 줄어듭니다.
- **config는 고칠 것이 없습니다.** `verify.*`의 네 키는 더 읽히지 않을 뿐 유효합니다. `conflicts.detection`은 이제 verify의 읽기 깊이입니다. `deep`이면 자료 원문도 한 번 더 읽으므로 토큰이 조금 더 듭니다. 다만 자료 원문이 모두 합쳐 300KB 안일 때만 읽고, 넘으면 건너뛰고 보고에 적습니다.
- **진행 중이던 verify 사이클은 이어지지 않습니다.** 옛 사이클을 마치지 않은 원천에서 verify를 다시 부르면, 새 방식으로 처음부터 한 번 돕니다(범위는 `scope`가 정합니다).
- **옛 Human queue의 `[open]` 항목은 여전히 판정을 기다립니다.** 새 verify는 이 큐에 항목을 더하지 않지만, 이미 열린 항목은 `status --open`과 닫는 보고에 계속 나옵니다. 하나씩 판정해 `[ruled]`로 닫거나, `machine` 항목은 "정리해 줘" 한마디로 함께 닫습니다(사용자의 말을 그 줄에 남깁니다).
- **`scale: skip`은 이제 verify를 멈추지 않습니다.** verify가 `verify.*` 키를 읽지 않기 때문입니다. verify를 건너뛰려면 부르지 않으면 됩니다. ~~init 설문은 아직 이 값을 묻습니다(알려진 문제, 다음 릴리스에서 고칩니다).~~ — **0.10.1에서 해소.**

## 0.8.0: 질의 응답 스킬과 출력 계약

데이터 이주는 없습니다. 스킬 하나(`weavedoc-ask`)와 템플릿 하나(`.weavedoc/templates/consumer-block.md`)가 새로 생겼습니다.

- **스킬 트리는 통째로 복사합니다.** `.claude/skills/weavedoc-ask/`와 `.agents/skills/weavedoc-ask/`는 새 폴더라서, 있던 `weavedoc-*` 폴더만 덮어쓰면 빠집니다. 번들(`.weavedoc/`)도 평소처럼 복사합니다. 런타임의 `activate`가 새 스킬 이름을 받아야 Codex에서 그 스킬의 handshake가 통합니다.
- **다시 심을 것은 없습니다.** CLAUDE.md · AGENTS.md 포인터 블록과 hook entry는 그대로이므로 `weavedoc-init`을 다시 돌리지 않아도 됩니다.
- **다른 프로젝트에서 이 원천을 읽게 하려면** 그 프로젝트의 CLAUDE.md · AGENTS.md에 소비자 포인터를 심습니다. 원천의 프로젝트에서 `weavedoc-ask`에게 "다른 프로젝트에서 이 원천을 쓰게 해 줘"라고 하면 됩니다. 그 프로젝트의 세션이 원천 폴더를 읽을 수 있도록 호스트가 열어 줘야 합니다(Claude Code는 추가 허용 폴더).

## 0.7.14: Human queue의 상태 단어

데이터 이주는 없습니다. 다만 Human queue의 상태 칸에 계약 밖 단어(`[resolved]`, `[done]`, `[x]`, `[Ruled]` …)를 쓴 항목이 있으면, 번들을 바꾼 뒤 `validate`가 그 줄마다 `HQ-STATE`로 실패하고 전체 검증을 거치는 `consecrate` · `retag`도 고칠 때까지 멈춥니다. `weavedoc status --open`이 고칠 줄을 `(untagged — undeclared state word, validate rejects it)` 표시와 함께 모두 보여 줍니다.

- **사용자가 판정한 항목**은 `[ruled]`로 바꾸고, 판정한 날짜와 사용자의 말을 그 줄에 남깁니다.
- **판정이 없던 항목**은 아직 대기입니다. `[open]`과 ownership 태그를 답니다. 처음 다는 태그는 `user-only`가 기본입니다(묻어 두기보다 드러내는 쪽).
- 기록만으로 어느 쪽인지 알 수 없으면 `[open] [user-only]`로 두고 사용자에게 묻습니다. 기계가 혼자 `[ruled]`로 닫지 않습니다.

## 0.7.0: Codex compatibility

0.7.0은 schema migration이 아니라 harness surface 확장입니다. 기존 mine의 data file은 바뀌지 않습니다. 새 bundle의 `.weavedoc/`와 `.agents/skills/weavedoc-*`를 복사한 뒤 `weavedoc-init`을 reconfigure로 한 번 실행하면 다음을 심습니다.

- `AGENTS.md`의 bundle-owned pointer block (`.weavedoc/templates/agents-block.md`)
- `.codex/hooks.json`의 Codex hook pair (`.weavedoc/templates/codex-hooks.json`)
- 기존 `CLAUDE.md`와 `.claude/settings.json` entry의 현행 copy

Codex project hook은 trusted project에서만 load됩니다. reconfigure 뒤 `/hooks`에서 entry를 한 번 review하고, prompt가 나오면 project를 trust합니다. 이 단계 전에도 skills와 runtime command는 동작하지만, session별 write gate는 load되지 않습니다.

## 0.7.7: git 워크트리 세션 — 원천 하나를 루트로 지명

데이터 이주는 없습니다. 런타임이 `--root <dir>`(명령 앞)과 `WEAVEDOC_ROOT`를 받고, 스킬과 hook 템플릿이 런타임을 `node "${WEAVEDOC_ROOT:+$WEAVEDOC_ROOT/}.weavedoc/bin/…"`로 부릅니다. 변수가 없으면 접두가 비어 지금과 같은 상대 경로가 됩니다.

- **번들과 스킬 트리**는 평소처럼 복사합니다(`.weavedoc/`, `.claude/skills/weavedoc-*`, `.agents/skills/weavedoc-*`).
- **심어 둔 hook entry**는 `weavedoc-init` 재실행(reconfigure)으로 다시 심어야 새 형태가 됩니다. 0.7.7 이전 entry는 `HOOKS-STALE`이 아니라 **`HOOKS-RELATIVE`**(Codex는 `CODEX-HOOKS-RELATIVE`) 알림을 받습니다 — 실패가 아니라 알림입니다. 접두는 절대 경로 접두와 같은 "환경" 규칙으로 비교되고, hook 스크립트가 `WEAVEDOC_ROOT`를 스스로 읽으므로 옛 entry도 워크트리에 `.weavedoc/` 사본이 있으면 지명된 원천을 판정합니다. 다시 심어야 하는 것은 `.weavedoc/`를 추적하지 않아 워크트리에 사본이 없는 저장소입니다. 거기서 옛 entry는 스크립트를 찾지 못해 실패하고, 게이트는 설계대로 열린 채 아무 말 없이 지나갑니다. 저장소가 `.weavedoc/`를 추적하는지는 `validate`가 볼 수 없으므로, 알림은 옛 형태를 만나면 늘 나옵니다.
- **CLAUDE.md / AGENTS.md 포인터 블록**도 바뀌었습니다(`pull` 예시가 접두 형태가 되고, `WEAVEDOC_ROOT`가 있으면 원천이 그 폴더라는 한 줄이 생김). 다시 심기 전까지 `CLAUDE-BLOCK-STALE` / `AGENTS-BLOCK-STALE`이 나옵니다 — 같은 reconfigure가 둘 다 고칩니다.
- **에이전트의 파일 작업**: 스킬과 `READ.md`가 "`WEAVEDOC_ROOT`가 있으면 모든 원천 경로(`materials/`, `truths/`, `documents/`, `.weavedoc/` …)는 그 폴더 기준"이라고 말합니다. 워크트리 세션이 그 폴더를 읽고 쓸 수 있도록 호스트가 열어 줘야 합니다 — Claude Code는 추가 허용 폴더(additional directory), Codex는 쓰기 가능 경로(writable root)로. init이 심는 하네스·git 파일(`CLAUDE.md`, `AGENTS.md`, `.claude/settings.json`, `.codex/hooks.json`, `.ignore`, `.gitattributes`)은 원천 경로가 아니므로 세션이 도는 체크아웃에 그대로 둡니다.
- **Codex**: hook 명령 문자열이 바뀌었고 Windows용 `commandWindows`가 생겼습니다(Codex는 Windows에서 hook을 `cmd.exe /C`로 실행하므로 POSIX 표기가 통하지 않습니다). reconfigure 뒤 `/hooks`에서 entry를 다시 review하고, prompt가 나오면 trust합니다.
- 호스트는 `weavedoc version`의 `capabilities: root-override`(`--json`에서는 `"capabilities"` 배열)로 지원 여부를 판별합니다.

## 스키마가 낡은 원천을 만나면

버전 게이트가 살아 있으므로, 낡은 원천은 어느 일반 명령에서든 한 가지 답 — 어느 체크아웃으로 가라 — 를 받습니다. 판정 없이 거절만 합니다(v2 카드는 v3 필수 키를 전부 만족해서, 게이트가 없으면 v3 규칙 아래 깨끗하게 **오통과**합니다 — 게이트는 이주기와 달리 은퇴하지 않습니다).

| 원천 | 경로 |
|---|---|
| **v3** | 이 런타임의 `weavedoc migrate v4` — 위 0.12.0 절의 순서(check → apply → validate → 의미 정리) |
| **v2** | 고정 브리지 런타임 **v0.6.14 (commit `ccdd8f8`)** — v2→v3 이주기를 실은 마지막 번들. 그 체크아웃의 `weavedoc upgrade --check` / `--apply`와 그 시점의 이 문서가 정본입니다 — v3에 닿으면 v3 행 |
| **v1** | 먼저 고정 브리지 런타임 **v0.5.21 (commit `a1c3687`)** 의 `weavedoc upgrade`로 v2까지, 그다음 위의 v0.6.14 브리지로 v3까지, 그다음 v3 행 |

브리지 체크아웃은 공개 저장소(https://github.com/starsh2001/weavedoc)의 git 이력에 있으므로 지워진 것이 아니라 **주소가 생긴 것**입니다 — 같은 이름의 태그(`v0.6.14`, `v0.5.21`)가 위 커밋을 가리킵니다. 0.7.8까지의 런타임은 같은 브리지를 개발 이력의 커밋(`924e97e`, `0257167`)으로 안내했는데, 그 커밋은 공개 저장소에 없습니다. 위 표의 커밋이 같은 이주기를 싣습니다(주석만 다릅니다). 각 브리지의 UPGRADING.md가 그 구간의 백업 규칙(깨끗한 git 워크트리)·차단 항목·보존식 검증을 그대로 담고 있습니다.

## 이주와 무관하게 살아 있는 것

- **`legacy-unbound` 행** — 이주가 남긴 실제 역사입니다. 바이트를 묶지 않는 행으로서 어디서나 따로 세어지고, 리더(`scope`·`census`·`validate`)는 그대로 있습니다. 새로 mint하는 도구만 없습니다.
- **`intake --anchor-existing`** — 남은 backlog를 지금 바이트로 묶는 사람의 행위. 이주기가 아니라 `intake`의 것이므로 그대로 있습니다.
- **버전 게이트** — 위 표가 곧 게이트의 출력입니다.

## 프로젝트 instruction pointer block

브리지에서 이주를 마치고 이 런타임으로 돌아오면, `init`이 `CLAUDE.md`와 `AGENTS.md`에 심은 `<!-- weavedoc:begin -->` block은 여전히 이전 bundle의 것입니다. `validate`가 `CLAUDE-BLOCK-STALE` 또는 `AGENTS-BLOCK-STALE`로 알려 주며, 수리는 `weavedoc-init` 재실행(reconfigure)입니다. marker 바깥의 project-specific text는 그대로 남습니다.

## 원천 루트의 줄바꿈 속성 (`.gitattributes`)

`init`의 다섯째 멱등 보장 클래스입니다. **이 클래스보다 먼저 만들어진 원천에는 이 파일이 없습니다** — 심어지는 파일이라 번들 교체로는 들어오지 않고, `weavedoc-init` 재실행(reconfigure)이 수리입니다.

없을 때의 증상은 조용하지 않습니다. `core.autocrlf=true`가 기본인 플랫폼에서 체크아웃하면 디스크 바이트가 LF에서 CRLF로 바뀌고, 바이트를 그대로 해시하는 지문은 전부 어긋납니다. 실측(Echo, 2026-09-22): 자료 19건이 유입 지문 변경으로 보고됐고, 디스크의 CRLF를 LF로 환산하자 19건 전부 다시 일치했으며 Git에 저장된 바이트도 일치했습니다. 해시 검사는 정확했고 변조는 없었으며 신호의 전부가 체크아웃이었습니다.

번들 안의 `.weavedoc/.gitattributes`는 `.weavedoc/**`만 고정합니다. 루트 파일은 복사한 폴더에 딸려 가지 않으므로, 원천 자신의 증거는 그 고정 밖에 있었습니다.

**두 층은 반대 규칙이고 합치면 안 됩니다.** 생성되는 원천 텍스트는 LF로 고정하고, 원본(`materials/*/source.*`, `inbox/**`)은 `-text`로 **양방향 변환을 모두 끕니다**. 원본을 LF로 고정하는 것은 수리가 아니라 증거를 고쳐 쓰는 일입니다 — 원본은 도착한 그 바이트일 때만 원본입니다. 컨테이너 원본(docx·hwpx·xlsx)은 바이너리 zip이기도 합니다.

셋째 범주는 **설치된 스킬 트리**(`.claude/skills/weavedoc-*`·`.agents/skills/weavedoc-*`, LF 고정)입니다. 설치본은 release manifest와 디스크 바이트의 해시 대조로 검사하는데, 체크아웃이 스킬을 CRLF로 다시 쓰면 byte-identical한 설치가 그 대조에서 탈락합니다(2026-09-22 하루에 두 번 실측). manifest가 싣는 경계(`weavedoc-*`)로만 스코프하므로 하네스가 같은 루트에 자기 스킬을 미러링해도 건드리지 않습니다. `.codex/hooks.json`은 `JSON.parse` 비교라 CRLF에 면역이고, `.gitattributes` 자신은 CRLF로 체크아웃돼도 파싱되므로 — 둘 다 실측 — 고정하지 않습니다.

**심는 것으로 이미 어긋난 워크트리가 복구되지는 않고, 평범한 checkout으로도 부족합니다.** 실측(git 2.46, `core.autocrlf=true`): 속성을 심은 뒤에도 `git ls-files --eol`은 여전히 `i/lf w/crlf`이고, `git checkout -- .`는 `-text` 경로만 복구하며 LF로 고정한 파일은 그대로 남습니다. 해당 경로를 삭제하고 다시 체크아웃하면 전부 `i/lf w/lf`로 돌아옵니다. 이것이 통하는 이유는 저장된 blob이 처음부터 LF였기 때문이고, 그래서 먼저 확인할 것이 그 점입니다 — Git에 저장된 바이트가 기록된 지문과 여전히 일치하는지 확인하고, 다시 체크아웃한 뒤 `scope`를 돌립니다. **변경으로 표시된 파일을 일괄 재인증해 경보를 지워서는 안 됩니다**: 실제 내용 변경도 밖에서 보면 똑같이 보이고, 같은 실측에서 카드 한 장(t088)은 정말로 바뀐 것이었습니다.

**복구가 되돌리는 축은 하나뿐입니다 — 완료 조건을 그렇게 읽으십시오.** 유입 지문(원본 바이트)은 해소되지만 검증 부채는 다른 축이고 그대로 남습니다. 검증 기록이 `stale`인 것은 그 검증 이후 파일이 실제로 바뀌었다는 뜻이지 체크아웃이 만든 것이 아니므로, 바이트를 되돌려도 사라지지 않습니다. 실측(Echo, 2026-09-22): 복구 뒤 유입 원본 변경은 **19 → 0건**이 됐고, 자료 검증의 `m029`와 truth 검증의 `t088`은 그대로 `stale`로 남았습니다. 즉 완료 조건은 “`scope`가 전부 초록”이 아니라 **“유입 변경이 0건이고, 남은 것은 복구 전에도 있던 검증 부채뿐”** 입니다. 남아 있다는 사실 자체는 복구 실패의 신호가 아닙니다.
