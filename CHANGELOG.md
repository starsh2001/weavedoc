# WeaveDoc — 변경 내역

각 절의 제목이 버전입니다(`.weavedoc/VERSION`). 버전은 bundle마다 SemVer에 맞게 올라가고, git tag가 같은 값을 따릅니다. **설치본의 정체성은 버전이 아니라 fingerprint**(bin+schema hash)로 비교하세요 — `weavedoc version`이 찍습니다.

> 0.6.5 이하의 절은 날짜 스탬프(예: `2026-08-08.37`)를 제목으로 씁니다. 당시 VERSION 파일이 날짜를 담았기 때문이고, 과거 기록이므로 고치지 않습니다.

---

## 1.0.0

**1.0이 약속하는 것.** schema 4 파일 형식(카드 · 근거 · 이력 · 충돌 원장 · coverage), 검색 protocol 2, 출력 계약(FORMATS "The output contract"), CLI 명령 체계다. 0.12.0 이후 이것들은 깨지는 변경 없이 추가만 했다. 0.12.7 런타임은 이 판으로 정리한 원천을 그대로 읽는다(list · search · validate 결과가 같다). 정제 절차(스킬 규칙)는 1.x에서 계속 다듬는다. 형식을 깨야 하는 변경이 생기면 2.0이다. 이 판의 검증 기반은 실제 원천 하나(사실 약 3,200개, 자료 160여 개)다.

**측정** (같은 정보 — 원본 파일 그대로 + 운영자 판정 기록 + 답변 규칙 — 를 가진 일반 Claude Code와 비교. 맥락 없는 출제자가 새로 낸 비공개 24문항씩, 현재 사실만 묻는다. 3회, 두 채점자 + 세 번째 심판). 0.12.7 대비 같은 질문 비용에 필수 사실 정답률이 0.75~0.80에서 0.96~1이 됐다. 비교군과는 세 세트 중 두 세트에서 차이를 검출하지 못했고(정답표 오류 두 건을 운영자가 바로잡은 뒤), 비교군이 기계의 제안을 결론처럼 말한 경우가 있었으며 WeaveDoc은 그러지 않았다. 마지막 세트의 차이(0.88~0.93 대 1)는 측정 직전 자료 대조가 근거 판본을 바꿔 사실 20개가 답에 쓰이지 못하던 상태를 그대로 찍은 탓이었다 — 아래 `status --open`이 이제 그 상태를 보여 준다. 질문 비용은 비교군과 같아졌다(비교군 ÷ WeaveDoc 0.96~0.97).

**0.12.8 이후 바뀐 것.**
- **원문 검색이 자료를 이름으로도 찾는다.** `search --sources`가 자료 머리말(제목 · 원래 경로 · 주제)을 머리말끼리 순위 매겨 `materials`로 함께 낸다. 그림 자료는 본문이 그림 묘사뿐이라 인물 이름이 머리말에만 있었고, 본문 줄 10만 개 사이에서는 찾히지 않았다.
- **그림에는 정체 카드 (map).** 그림 자료는 "누구의 무엇인지"를 카드로 만든다(파일 이름 목록으로 끝내지 않는다). 그림의 세부는 카드로 만들지 않고, ask가 정체 카드로 그림을 연다.
- **자료가 스스로 보류한 것은 충돌이다 (map).** "충돌로 보류", "판본인지 기억 오류인지 미확정"처럼 두 해석 사이에서 멈춘 자료는 충돌 원장에 올린다. 값 하나가 미정인 것은 충돌이 아니라 그렇게 말하는 사실이다.
- **운영자의 말은 자료다 (map).** 판정 답이 고르기 이상으로 사실을 말하면 그 말을 user-answer 자료로 들여 카드로 만든다. 작업 기록에만 남은 답도 같은 빚이다.
- **운영자가 정하지 않기로 하면 기록으로 남긴다 (map).** 판정 물음마다 "정하지 않음 — 두 출처를 각자의 말로 남김"을 내놓는다. 판정을 받지 못한 충돌이 사실을 영영 막지 않게 한다.
- **제외는 카드로 남기지 않는다 (map).** 폐기 · 제외는 그 사실을 지우는 것으로 끝난다. "X는 폐기한다" 같은 카드는 제외와 번복마다 쌓여 원천이 일부러 빼 둔 이력을 되살린다. 제외된 것을 물으면 현재 사실에 없다고 답한다.
- **"미정"이라고 말하는 사실이 결론을 정한다 (ask).** 답이 기대는 사실이 그 점은 아직 정하지 않았다고 하면, 다른 사실로 단정하지 않고 양쪽을 보이며 운영자가 정할 일이라고 말한다.
- **`status --open`이 쓸 수 없는 사실을 센다.** 자료 판본이 바뀌었거나 정정이 검토되지 않아 지금 답에 쓰이지 않는 사실이 있으면 그 수와 처리 방법을 보이고, "기다리는 항목 없음"만으로 끝내지 않는다. verify는 자료를 고치면 같은 실행에서 map에 넘겨 다시 묶는다.
- **validate.** `TRUTH-POINTER-NOT-FULLTEXT`가 "X 가사 전문 — 한 줄 요약"처럼 "다음과 같다"가 없는 꼴도 잡는다(여러 줄 인용보다 claim이 훨씬 짧을 때). 새 경고 `COVERAGE-DELETED-REF` — `truth apply`로 지운 카드(이력의 마지막이 삭제)를 coverage가 아직 가리키면 오류 대신 경고 하나로 모은다. 이전에는 삭제 · 병합마다 validate가 실패했다. 손으로 지운 카드는 여전히 `COVERAGE-DANGLING`이다.
- **`migrate v4 --worklist`:** 카드가 없어진 휴리스틱 항목은 닫힌다.
- **`truth apply`:** claim을 바꾸지 않는 put은 큰따옴표가 든 v3 claim도 받고, claim 줄을 원래 적힌 그대로 둔다.
- **`truth corrections`:** 한 자료가 같은 근거가 든 두 절을 고칠 때 근거를 두 번 내던 것을 고쳤다.
- **map 스킬:** Windows Git Bash의 임시 폴더는 `cygpath -m`으로 받는다(MSYS 경로는 `node -e` 문자열 안에서 읽히지 않는다). 인용 없는 v3 보강 근거는 카드 하나에 put 하나로 정리한다. 옮긴 인용이 정정 범위에 들면 같은 실행에서 rebind까지 마친다.
- 새 property 4개(`current-truth-properties` 83 · `current-truth-p3fix-properties` 149).

## 0.12.8

**카드에 없는 것은 답하지 못했다.** 같은 정보를 원본 파일 그대로(판정 기록 포함) 가진 일반 Claude Code와 실제 원천을 비교했다(새로 출제한 비공개 문항, 3회, 두 채점자 + 세 번째 심판). WeaveDoc이 놓친 문항은 모두 같은 이유였다. 그림 속 세부(커버의 카드 무늬, 포스터 문구, 손잡이 방향)와 가사 전문은 어느 카드에도 없었고, ask는 자료 원문으로 답하지 못하게 되어 있었다. 답이 어디 있는지(어느 자료, 어느 그림)는 알면서 "현재 사실에 없다"고 멈췄다. 가사 전문은 더 직접적이었다. "GARDEN 가사 전문은 다음과 같다"는 카드의 근거에 전문이 그대로 있었지만, 카드가 `full_text`가 아니라 `truth content`가 거절했고 ask는 근거 인용을 읽지 못했다. schema 3 카드는 본문에 전문을 담았는데, `migrate v4`가 본문을 근거로 옮기면서 4 KB가 넘는 인용만 full_text 후보로 올려 짧은 전문은 후보에도 없었다.

**처방.**
- **원문 읽기 (ask, 출력 계약 규칙 1).** 공정한 검색으로 현재 사실이 없거나, 카드에 없는 전문·이미지 세부가 필요할 때만 답이 원문을 읽는다. 가장 짧은 길은 **포인터 카드**(claim이 본문을 가리키는데 `full_text`가 아닌 카드)의 근거(`truth evidence`)다. 그 밖에는 `search --sources`로 위치를 찾아 `converted.md`나 원본(그림은 열어서 본다)을 읽는다. 세 가지를 확인한 뒤에만 말한다: 같은 대상의 현재 사실이 다르면 현재 사실이 이긴다 · 열린 충돌이나 재판정 대기면 양쪽을 보인다 · 그 절에 닿는 정정이나 같은 대상의 더 나중 자료가 다르면 그쪽이 이긴다. 값에는 "원문에서 읽은 값 — 원천의 현재 사실 아님"을 붙인다. 문서(plan·write)는 지금처럼 카드만 쓴다.
- **추출 누락은 묻는다.** 원문에서 읽어 답한 값은 원천에 없던 값이다. 답을 낸 뒤 결정 루프로 한 건씩 "지금 추출할까요?"를 묻고, 그러면 map이 그 자리를 카드로 만든다(전문은 `full_text`). ask는 여전히 원천에 아무것도 쓰지 않는다. 물어볼 사람이 없는 실행에서는 `Your turn`에 적는다.
- **validate `TRUTH-POINTER-NOT-FULLTEXT`** (경고). claim이 본문을 가리키는데("…은 다음과 같다") `full_text`가 아닌 카드를 지금 원천 상태로 판정해 이름을 댄다. 이미 전환한 원천도 잡는다(전환 때의 4 KB 기준이 놓친 것). 같은 id를 `full_text: true`로 다시 쓰는 것이 map의 일이다.
- **이력은 답의 근거가 아니다 (명시).** `truth history`와 `truths/changelog.md`는 답할 때 열지 않는다 — 긴 수정 내역을 답으로 읽으면 노이즈가 된다. 설정 속 과거(캐릭터의 어린 시절, 이야기 속 지난 사건)는 현재 사실이라 ask가 답한다. 작업 자체의 이력(언제 무엇을 정했나, 설정이 어떻게 바뀌어 왔나)을 묻는 질문은 원천에 묻는 질문이 아니므로 ask를 떠나 파일을 그대로 검색하고, 파일 검색 결과라고 밝힌다.

**측정** (질문 비용은 문항별 3회 중앙값의 비). 비공개 문항에서 작업 이력을 묻는 3문항을 뺀 21문항: 필수 사실 정답률 0.12.7 0.72 → 0.12.8 **0.98**(비교군 1.0). 그림 세부 3문항과 전문 2문항이 0 → 1이었고, 다섯 문항 모두 세 회 내내 원문이나 그림을 직접 열었다. 질문 비용은 0.12.7과 같다(0.12.7 ÷ 0.12.8 = 1.02). 남은 한 문항은 정제 단계가 충돌로 기록하지 않은 판본 차이다. 개발 세트(설계에 쓴 기존 문항)는 0.83 → 0.99. 측정한 후보에는 "묻는 경우 과거 값을 이력에서 답한다"는 근거가 하나 더 있었는데, 이력 배제가 설계 의도라 뺐다(작업 이력 3문항만 바꾼 근거였다). 포인터 카드 경로, 추출 질문, validate 경고는 측정 뒤에 더했고 다시 재지 않았다. 새 property 1개(`current-truth-properties` 80).

## 0.12.7

**0.12의 원천 정리(gather·map)는 0.10.1보다 비쌌고, 오탐도 더 냈다.** 실제 원천 복사본에 모순 9건과 미끼 4건을 심은 새 자료 3개를 넣어 비교했다(정답표는 별도 에이전트가 원본에서 만들어 봉인). 두 판 모두 모순 9건을 다 찾았다. 그러나 0.12.6의 gather+map은 $4.50(0.10.1 $2.92), map 한 번이 41턴이었고, 정답표에 없는 오탐을 2건 냈다. 실행 기록을 보니 판단이 어려워서가 아니라 헤매느라 턴을 썼다.
- map 스킬(50KB)은 규칙서였고 절차서가 아니었다. change 파일 예시가 0개라, 모델이 FORMATS와 runtime 소스를 뒤져 형식을 알아냈다.
- gather 스킬은 "변환 전에 intake"라고 했는데, runtime은 변환본이 없으면 intake를 거절한다. 모든 실행이 한 번씩 거절당했다.
- 사용자가 `/weavedoc-gather`처럼 직접 부르면 Skill 도구를 거치지 않아 쓰기 권한(lease)이 없었다. 첫 쓰기가 막히고 스킬을 다시 불렀다.
- id 할당, 충돌 등록, 자료 목록 재생성, coverage 기록을 모델이 명령 하나씩, 스크립트로 했다. coverage.md(3,900줄)를 스크립트로 고치다 3,800줄을 복제한 실행도 있었다.

**처방.**
- **lease:** 사용자 입력이 `/weavedoc-<skill>`로 시작하면 UserPromptSubmit hook이 lease를 준다. hooks 템플릿에 항목 하나가 늘었으므로, 기존 원천은 init(reconfigure)로 다시 심는다.
- **truth apply:** `put`이 `"truth": "new:<label>"`이면 id를 할당한다. `effects.conflicts_add`의 충돌도 같은 트랜잭션에서 cNNN을 받는다(targets에 라벨 가능). 할당기 상태도 같은 쓰기에 들어가고, 결과로 `granted: new:x → tNNN · conflict 1 → cNNN`을 출력한다. 변경 기록에 이미 있는 key는 다시 할당하지 않고 "이미 적용됨"을 알리므로 재시도해도 중복이 생기지 않는다.
- **새 명령:** `catalog`(자료 목록 재생성), `coverage put <mNNN> <file>`(coverage 절 하나만 교체 또는 추가, 나머지는 그대로), `help`. intake 거절 메시지는 converted.md를 먼저 쓰라고 말한다.
- **스킬:** map 맨 앞에 "새 자료 실행 5단계"(자료 읽기 한 번, `search --or` 한 번, change 파일 하나, 정정 검토 완결, 마무리)와 op별 JSON 예시를 둔다. 넘겨받은 자료는 카드가 이미 인용하더라도 추출하고, 임시 파일은 `mktemp -d`에 둔다. gather는 `alloc material` → 원본 → converted.md → intake → `catalog` 순서를 따른다.
- **오탐 줄이기:** map과 verify 판정에 "충돌이 아닌 경우"를 넣었다. 미정이던 값을 새 자료가 정한 것, 조사에서 찾지 못한 것(못 찾음은 부정이 아니다), 같은 자료가 스스로 맞추는 두 진술이 여기에 해당한다. verify의 `replaced`는 "미정" 카드의 모든 열린 부분이 정해졌을 때만 쓰고, 일부만 정해졌으면 `compatible`로 둔다.
- **census·status:** "카드가 인용하지만 coverage가 없는 자료"를 더 이상 "추출할 일이 아니다"라고 단정하지 않는다. 정정 검토나 근거 추가만으로 인용된 자료는 추출되지 않은 자료다. 측정 중 이 안내 때문에 새 자료 하나가 통째로 추출되지 않았고 모순 1건을 놓쳤다.

**재측정** (같은 자료, 질문당 1회, 같은 채점 규칙). 최종판: 모순 9/9, 미끼 오탐 0, 그 밖의 오탐 0. 비용은 gather $1.60, map $1.95(21턴), verify $3.39로 합계 $6.94다(0.12.6 $8.55, 0.10.1 $6.10). verify의 `replaced` 범위를 좁힌 마지막 문장은 다시 재지 않았다. 새 property 23개(`map-batch-properties`)와 lease 회귀 케이스를 더했다.

## 0.12.6

**검색 한 번의 시간이 컴퓨터가 바쁠 때 3초까지 늘었다.** 0.12.5를 실제 원천(사실 3,168개)에 적용하고 재 보니, 같은 검색이 한가할 때는 0.6초, 바쁠 때는 3초였다. 시간의 대부분은 파일을 여는 데 들었다(파일당 0.05~0.3ms). 검색 한 번이 파일 약 6,300개를 열었다. 순위를 매기려고 카드 3,168개를 읽고, 변경 확인을 위해 다시 읽고, "유나"처럼 흔한 단어에 걸린 600개 이상의 사실을 모두 판정하느라 카드·근거·자료를 읽었다.

**처방.**
- **카드 머리 캐시.** `.weavedoc-cache/heads.json`에 카드마다 순위에 쓰는 필드(claim, tags, `as_of`, `assumptions`, provenance, `full_text` 여부)와 카드 파일의 stat(크기·mtime·ctime)을 둔다. stat이 같은 카드는 열지 않고 캐시로 순위를 매긴다(stat은 열기의 약 1/25 비용). stat이 다르면 다시 읽고 캐시를 고친다. 그래서 손으로 고친 카드, checkout, 지운 카드도 다음 읽기에 반영된다. 변경 확인은 이런 카드의 stat만 다시 본다. 캐시는 순위에만 쓴다. 답으로 나가는 사실은 카드와 근거 파일 자체에서 판정하므로, 캐시가 틀려도 순위가 바뀔 뿐 값이 바뀌지는 않는다. 쓰기 경로는 하나도 바꾸지 않았다.
- **판정 창.** 걸린 사실을 순위대로 판정하다가, 30개 이상 판정했고 답에 쓸 사실 k개가 모이면 멈춘다. 의미 검색의 창과 같은 규칙이다. k번째 사실보다 위에 있는 사실은 하나도 빠지지 않는다. 개수(`counts`)는 판정한 범위를 세며 `counts.judged`와 `counts.matched`를 함께 낸다. 사람용 출력 끝줄은 `30 of 765 matches judged`처럼 판정한 범위를 말한다.

같은 바쁜 상태에서 검색 한 번이 약 3초에서 0.5초가 됐다. 실제 원천의 복사본에서 질의 4개를 비교한 결과, 답으로 나온 사실은 이전과 같았다. 의미 검색 property에 캐시와 판정 창 8개 케이스를 더했다(수정 편집 반영, 손상된 캐시 무시, 지운 카드 정리, 틀린 캐시 항목이 값을 바꾸지 못함 포함). 시험이 지운 카드가 캐시에 남는 결함을 잡아 함께 고쳤다.

## 0.12.5

**0.12.4 태그는 GitHub release가 나오지 않았다.** 태그 CI의 macOS 회귀에서 `semantic-lane-properties` 2건이 실패했다(718/719). 검색어 세 개를 묶은 `search --json`의 출력이 중간에 잘려 JSON으로 읽히지 않았다. 원인은 runtime이 마지막에 `process.exit(rc)`로 끝난 데 있다. macOS에서는 pipe로 나가는 stdout이 비동기라서, 아직 나가지 않은 출력이 버려졌다. Linux와 Windows는 pipe에 동기로 쓰기 때문에 양쪽 회귀는 통과했다. 이 결함은 이전 버전부터 있었고, 큰 JSON을 pipe로 받는 쪽은 macOS에서 출력이 잘릴 수 있었다. 이제 runtime은 stdout이 모든 바이트를 넘겨받은 뒤에 끝난다. 0.12.4의 변경은 아래 절에 있다.

## 0.12.4

**의미 검색이 답을 더 적은 턴에 찾았지만, 검색 한 번에 몇 초가 걸렸다.** 0.12.3에 같은 실제 원천과 같은 20문항으로 의미 검색(multilingual-e5-small)을 켜 보았다. 턴은 3.8에서 2.8로, 입력 토큰은 192k에서 146k로 줄었다. 그러나 답 하나가 명령을 기다리는 데 30초를 썼다.
- 검색어마다 embedding 프로그램을 새로 띄웠다. Python 시작 0.5초와 모델(470MB) 로딩 1.2초가 매번 들었다. 실제 계산은 3~20ms다.
- 의미 검색은 모든 카드에 점수를 매기므로, 0.12.3의 "걸린 사실만 판정"이 듣지 않았다.
- 벡터 캐시를 카드마다 파일 하나씩, 3,167개 읽었다.

**처방.**
- **검색어 여러 개를 한 번에.** `search <q1> --or <q2> …`는 원천을 한 번 읽고 embedding 프로그램을 한 번 불러 모든 검색어에 답한다. `--json`은 `{"queries": [packet, …]}`이고, 사람용 출력은 검색어마다 한 덩어리다. `weavedoc-ask`는 검색어를 모두 이 명령 하나로 보낸다.
- **의미 검색의 창.** 점수 순으로 내려가며, 최소 30개가 들어오고 그 안에 답에 쓸 수 있는 사실이 k개 모이면 멈춘다(`lanes.semantic.window`). k번째 사실보다 위에 있는 사실은 하나도 잘리지 않고, 창 아래 카드는 판정하지도 세지도 않는다.
- **벡터 묶음.** `search --prepare`가 모든 벡터를 `pack.bin`(Float64)과 `pack.json` 한 쌍으로도 쓴다. 묶음에 없는 키는 개별 파일에서 읽고, 묶음 색인이 바이트·모델·revision·차원과 맞지 않으면 묶음 전체를 무시한다.
- **상주 embedding helper.** `.weavedoc-retrieval.json`에 `"resident": true`가 있을 때만, 첫 embedding 호출에서 `command … --serve`를 띄운다. helper는 모델을 한 번 읽고 `127.0.0.1`에서만 token으로 요청을 받으며, `idle_minutes`(기본 15) 동안 요청이 없으면 스스로 끝나고 접속 정보(`helper.json`)를 지운다. 프로세스가 사라진 접속 정보는 지우고 한 번 다시 띄운다. `--serve`를 못 하거나 답하지 않는 helper는 한 번 실행 방식으로 대신한다. 그래서 helper는 검색을 빠르게만 할 뿐 실패하게 만들지 않는다(`lanes.semantic.helper`). runtime은 접속 정보만 읽으므로, Hammoc 같은 호스트가 helper를 띄워도 된다. helper는 작은 launcher(`embed/launch.mjs`)를 거쳐 띄운다. runtime이 직접 띄우면 바로 끝난 명령이 POSIX에서 거두지 않은 자식으로 남아 살아 있는 것처럼 보였다.
- **사용자가 알 수 있게.** helper는 메모리에 모델을 둔 백그라운드 프로세스(0.5~1GB)다. 그래서 init이 의미 검색을 켤 때 무엇인지, 메모리, 15분 뒤 자동 종료, 끄는 법을 설명하고 동의를 받은 경우에만 `"resident": true`를 쓴다. `weavedoc embed status`와 `status`가 늘 보여 주고(pid, 모델 메모리, 남은 대기 시간), `weavedoc embed stop`이 바로 끈다.
- **번들 embedding 프로그램.** `.weavedoc/bin/embed/e5.py`(multilingual-e5-small, ONNX, CPU)가 한 번 실행, `--serve`, `--setup`(모델 받기, 설정 출력)을 한다. 필요한 것은 Python 3.9 이상과 `numpy`·`onnxruntime`·`tokenizers`(`--setup`에는 `huggingface_hub`)다.
- **스킬.** init은 의미 검색을 권하고, 설명하고, 동의하면 설치한다(실패하면 단어 검색으로 남는다). map은 사실을 바꾼 뒤 의미 검색이 켜져 있으면 `search --prepare`를 돌린다.

**재측정** (같은 20문항, 질문당 1회, 가린 채 채점). 0.10.1 대 0.12.4: 시간 35초 → 23초(명령 대기 7초 → 4초), 턴 7.3 → 3.5, 입력 토큰 375k → 181k(−52%), 비용 $0.49 → $0.41(−17%). 정확도는 같다. 정답 16 대 16, 부분 정답 1 대 1, 빠진 필수 사실 1/51 대 1/51, 오답·옛 값·지어낸 내용은 양쪽 모두 0이다. 0.12.4의 부분 정답 하나는 채택되지 않은 제안 원문을 답에 쓰지 않은 경우다. helper를 쓰면 의미 검색어 두 개를 한 번에 0.9~1초에 처리하고, helper가 뜨는 첫 검색은 약 2.7초다. 회귀 suite에 의미 검색 property 26개(`semantic-lane-properties`)를 더했다. Python과 모델 없이, 같은 규약을 지키는 Node 가짜 프로그램으로 돈다.

## 0.12.3

**0.12는 0.10.1보다 느렸고 토큰도 줄지 않았다.** 같은 실제 원천(사실 3,167개)의 0.10.1 복사본과 0.12.2 복사본에 같은 질문 20개를 같은 모델(Opus)로 물었다. 정답표는 별도 에이전트가 원본 자료에서 만들어 봉인했고, 채점은 어느 쪽인지 가린 채 했다. 정확도는 같았다(옛 값 답변 0, 지어낸 내용 0). 그러나 0.12.2는 답 하나에 105초가 걸렸고(0.10.1은 35초), 입력 토큰은 368k로 0.10.1의 375k와 거의 같았다.
- **느린 이유.** search·list 한 번이 사실 3,167개 전체를 판정했다(검증, 근거, 충돌, 쓰기 중). 명령 하나에 1.3~4초가 걸렸고(0.10.1의 `pull`은 0.2초), 답 하나가 명령을 기다리는 데 71초를 썼다.
- **토큰이 줄지 않은 이유.** 답 하나의 입력 토큰은 대부분 매 턴 다시 읽는 기본 문맥(턴당 4.5만~6만)이다. 검색 결과를 작게 만든 효과는 이 안에 묻혔고, 토큰은 턴 수가 정했다. ask는 매번 준비 파일을 읽고, 큰 `search --json` 결과를 해석하는 스크립트를 짜고, `list`를 한 페이지씩 넘기느라 6~7턴을 썼다.

**처방.**
- `search`는 검색어에 걸린 사실만 판정한다. 순위는 카드의 frontmatter만 읽어 매기고, 근거 파일은 걸린 사실과 전문(`full_text`) 카드의 것만 연다. 자료 본문의 공백 정규화는 인용마다 하지 않고 자료마다 한 번 한다. 실제 질의 8개에서 출력은 이전과 바이트 단위로 같았고, 한 번에 0.4~0.6초가 걸렸다.
- `weavedoc-ask`는 준비 파일을 읽지 않는다. 검색 결과 첫 줄이 권한 수준을 말하고, 조건이 안 맞는 원천은 runtime이 거절하며 이유를 말한다. 검색어 여러 개를 사람용 출력(JSON의 4분의 1 크기)으로 명령 한 번에 돌리고, 찾은 사실로 답이 되면 바로 답한다. 범위 질문은 먼저 `search --k 30`으로 찾고, 범위 전체가 필요할 때만 `list`를 한 명령 안에서 넘긴다. 비교하거나 범위에 따라 답이 갈리는 질문은 모든 쪽의 사실을 갖춘 뒤 답한다.

**재측정** (같은 20문항, 두 쪽을 같은 시간대에 실행, 질문당 1회). 0.10.1 대 0.12.3: 시간 35초 → 26초, 턴 7.3 → 3.8, 입력 토큰 375k → 192k(−49%), 출력 토큰 3.1k → 2.2k, 비용 $0.49 → $0.41(−15%). 정확도는 정답 16 대 14, 부분 정답 1 대 3, 빠진 필수 사실 1/51 대 4/51, 오답·옛 값·지어낸 내용은 양쪽 모두 0이다. 부분 정답 두 개가 범위가 갈리는 질문과 비교 질문에서 나와, 그 둘에 대한 마지막 문장을 스킬에 더했다. 이 문장은 다시 재지 않았다. `list`와 `status`는 여전히 범위 전체를 판정한다.

## 0.12.2

**실제 원천에서 정정 선언의 절을 찾지 못해, 정정이 자료 전체로 번졌다.** 0.12.1을 실제 원천 두 곳의 복사본에 적용해 `migrate v4`까지 돌렸다. 하나는 사실 275개가 모두 답에 쓸 수 있었다. 다른 하나는 3,167개 중 817개만 쓸 수 있었고, 2,130개가 `uncurated`로 막혔다. 그 원천의 `corrects:` 참조 106개 중 절을 찾은 것은 18개뿐이었고, 찾지 못한 참조는 자료 전체를 정정하는 것으로 읽혔다.
- 제목이 `## **4.4 은지**`처럼 강조 표시 안에 있으면 `§4.4`가 그 제목을 찾지 못했다. 이제 제목 이름은 인라인 강조(`**`·`__`·backtick)를 빼고 비교한다.
- `§5.6 그때 그 골목 가사`처럼 번호 뒤에 설명이 붙으면 제목 전체가 그 글과 같아야만 맞았다. 이제 번호 뒤에 공백과 글이 오면 그 번호의 절이다. 글은 절 안에서 바뀐 부분을 설명할 뿐 범위를 좁히지 않는다. 실제 원천의 사례 27개에서 번호로 고른 절은 모두 인용한 부분을 감싸는 절이었다.
- `§4`가 `4인 컨셉`, `§1`이 `1막:`·`1단계:`에도 걸려 여러 절과 맞는 것으로 읽혔다. 이제 번호 바로 뒤에 숫자나 글자가 오면 그 절이 아니다. `4.1`, `4.`, `4)`, `제4조`는 여전히 4절이다.
- 번호만 보면 `§11. 1집 의상`처럼 제목을 그대로 적은 참조도 같은 자료의 다른 11절까지 잡는다. 그래서 순서를 정했다. 번호만 있는 참조가 아니면 먼저 제목 글로 찾고, 맞는 제목이 없을 때만 앞 번호로 찾는다.

**참조가 애초에 풀리지 않게 쓰였다.** gather 스킬은 정정이 닿는 만큼 "좁게" 적으라고만 했다. 그래서 모델은 `§4 표 1117행`, `본문 앞절`처럼 문단이나 표의 행을 정밀한 글로 적었고, runtime은 제목만 보므로 이런 참조는 오히려 자료 전체를 막았다. 이제 gather는 절을 대상 자료의 제목 하나로, 제목이 시작하는 대로 적는다. 정확한 부분은 정정 자료의 본문에 적고, 대상에 제목이 없거나 전체를 뜻하면 `[mNNN]`만 쓴다. `validate`는 풀리지 않거나 여러 절에 걸리는 참조를 `MAT-CORRECTS-SECTION-UNRESOLVED` 경고로 알린다. 그 원천 복사본에서는 39건이 나왔다.

절 찾기는 `resolveSection` 하나로 모았다. 정정 판정, `readset`의 위치 구간, schema 3 경로가 각자 같은 계산을 하던 것을 이 함수 하나가 맡는다. 같은 복사본에서 답에 쓸 수 있는 사실이 817개에서 1,571개로 늘었다. 남은 것은 제목을 가리키지 않는 참조(`본문 앞절` 등)와 실제로 정정된 절 안의 사실이며, 원천 정리와 map의 정정 검토 몫이다. 규칙은 FORMATS *Corrections without byte changes*에 적었다. truth-model property에 9개 케이스를 더했다(처음 5개는 수정 전 코드에서 실패 확인).

## 0.12.1

**0.12.0 태그는 GitHub release가 나오지 않았다.** 태그 CI의 Windows 전체 회귀에서 시험 하나(`meta_current_truth_p4fix_properties`)가 실패했다(717/718). 시험은 Windows에서 상태 파일 symlink를 만들 수 없다고 보고 케이스 수를 62로 고정했는데, GitHub의 Windows runner는 그 권한이 있어 symlink 케이스 2개까지 64개를 돌렸다. runtime·스킬은 그대로이고, 시험이 실제로 돈 케이스를 알리는 줄에 맞춰 62나 64를 받도록 고쳤다. 0.12.0과 0.11.0의 변경은 아래 두 절에 있다. runtime 동작은 0.12.0과 같다.

## 0.12.0

> **실측 비교 없이 출고했다.** 아래 runtime·스킬·문서 변경은 구현과 Claude/Codex 교차 검토를 마쳤다. 계획한 실측 비교(0.11.0 대 0.12.0, 같은 원문·질문·모델)는 준비 단계에서 멈췄고, 소유자가 이를 끝내지 않고 출고하기로 정했다(2026-12-12). 실제 질문·plan 실행은 0회다. 그래서 비용 절감, 답변 정확도, plan 필수 사실 누락에 대한 판정은 **없다**. 이 절의 어떤 내용도 효율이나 품질이 좋아졌다는 근거로 읽으면 안 된다.

**원천에는 현재 사실만 있어야 했는데, 카드가 근거와 이력까지 함께 들고 있었다.** schema 3 카드는 본문에 원문 인용을 싣고, 같은 대상의 이전 값·발언 기록·판정이 끝난 쪽이 현재 집합에 남을 수 있었다. 질문에 답할 때 기본 search는 자료 원문 구간까지 읽어 왔다.

**처방 — 현재 사실과 그 근거·이력을 나누고, 쓰기는 한 길로만 한다(schema 4).** 설계는 `docs/design/current-truth-plan-2026-11-16.md`, 구현 기록은 `docs/design/current-truth-implementation-2026-11-16.md`다.
- **현재 사실만.** 카드(`truths/tNNN.md`)는 frontmatter뿐이다: claim, tags와 해석에 필요한 의미 필드(`provenance`·`as_of`·`assumptions`·`derived_from`·`full_text`). 본문은 없다.
- **근거와 이력은 따로.** 원문 인용은 `truths/evidence/tNNN.json`(역할·자료·위치·quote·`quote_sha`·결합 revision·anchor)에, 과거 값은 `truths/history/tNNN.jsonl`에, 결정은 `truths/history/changes.jsonl`에 있다. 일상 조회는 짧은 인용 정보만 싣고, 근거와 이력은 감사 보기(`truth evidence|history|corrections`)로 읽는다.
- **쓰기는 `truth apply` 하나.** change 파일 하나가 put · delete · rebind · evidence-add · evidence-remove · set-primary와 충돌·재판정 원장 효과를 하나의 결정으로 적용한다. 쓰기 전에 모든 파일을 판정하고 marker(`.weavedoc-state/truth-apply.inflight.json`)에 전후 bytes를 고정한다. 중단되면 `truth resume`이 마치고, 아무것도 적용되지 않았을 때만 `truth abort`가 지운다. 새 id는 allocator가 준 것만 쓴다. hook gate는 카드·근거·이력의 손 편집을 막는다.
- **하나의 판정 모델.** 모든 reader가 같은 모델로 사실 하나를 V(현재 단위에 대한 검증) · S(근거 seal·revision·정정) · C(충돌, 재판정 원장 `.weavedoc-state/currency-review.json`) · W(진행 중 쓰기) 네 축으로 판정하고, 답에 쓸 수 있는지(eligible)를 정한다. 열린 충돌은 양쪽 모두 pending이다.
- **조회 protocol 2.** `search`는 eligible한 현재 사실만 답으로 돌려주고, pending·blocked·unknown scope는 참조로만 싣는다. `search --sources`는 감사용이다. 새 `list`는 태그 범위 전체를 판정한 요약과 snapshot에 묶인 cursor를 준다. `truth content`는 채택된 전문을 정확히 돌려준다. `pull`·`impact`·`effects`·`propagate`·`scope`·`readset`·`status`도 같은 모델을 읽는다.
- **전환 `migrate v4`.** `--check`(아무것도 쓰지 않음) · `--apply [--backup-to <dir>]`(먼저 이 전환이 쓰는 모든 파일의 전후 bytes(전에 없던 파일은 없었다는 기록)와 manifest을 backup으로 쓴다 — 원천 전체의 사본은 아니다. 이어서 journal로 단계를 기록하고, 중단되면 같은 `--apply`로 이어 간다) · `--rollback [--backup <dir>]`(전환이 쓴 파일이 모두 전환 전이나 후의 bytes 그대로이고, 그 뒤 새 이력·카드·근거나 끝나지 않은 truth apply가 없을 때만 전환 전 bytes를 그대로 되돌린다) · `--worklist`가 있다. 구조만 옮기고 의미는 판정하지 않는다. v3 검증은 정확한 bytes에 묶였던 행만 이어지고, failed는 failed로 남는다. pre-v4 scoped/record 쌍은 재판정 대기로 들어간다. 의미 정리는 map의 *After a migration*과 verify가 한다.

**호환 변화 (schema 4).**
- runtime은 schema 4만 읽고 쓴다. schema 3 원천은 원천을 읽거나 쓰는 일반 명령에서 거절된다(stdout 없음, exit 2, `migrate v4` 안내). `version`·`validate`·`migrate`와 원천을 읽지 않는 도움 명령(`lang`·`locale`·`interview`·`activate`, 사용법 출력)은 그대로 돈다. `validate`는 `VER-V3-MIGRATE` 하나를 낸다. v2·v1은 예전처럼 고정 bridge(v0.6.14, v0.5.21)로 먼저 v3까지 간다.
- 번들만 바꿔서는 원천이 전환되지 않는다. 전환 전에는 원천에서 답이 나오지 않는다. 절차는 UPGRADING.md에 있다.
- 폐기: 자료 원문 구간 답변(`answer_basis`), `displace`, search protocol 1의 fragment packet, `search --open`·`--audit`. capability에서 `displaced`가 빠지고 `current-truth`가 추가됐다.
- 템플릿은 `version: 4`다. init이 상태 파일 셋(`conflicts.json`·`id-sequences.json`·`currency-review.json`)을 만든다. 카드 템플릿은 본문 없는 모양이고, `truth-change.json`이 change 파일 예시다.
- context digest가 schema와 함께 바뀌므로, 전환한 원천의 consecrate된 문서 seal은 모두 stale이 된다. 다시 review한 뒤 consecrate한다.

**마지막 runtime 수정(P4 검토).**
- 버전 표기는 정규 정수만 읽는다. `03`·`04`는 판독 불가이고, gate·validate·실행 명세·migrate가 같은 답을 낸다.
- 지원 상한은 runtime 상수 4다. 원천 `.weavedoc/schema`의 `schema.version`은 설명 필드이고, 상한을 올리거나 내리지 않는다.
- truth apply marker는 계획 파일과 같은 경로 경계를 지난다.
- 모든 state writer(`alloc`·`conflict add/remove`·`propagate`·`truth apply`·`migrate`)는 첫 부수 효과 전에 `.weavedoc-state`가 원천 안에 있고 symlink·junction이 아님을 확인한다(WD-IO-001).
- 근거 자료를 읽지 못하면 seal을 "확인하지 못함"으로 센다. 자료의 생애 단계만 context digest에 넣는다. 닫히지 않은 frontmatter 목록은 `FM-LIST-UNCLOSED`다. `impact`는 철회된 정정을 남긴다.

**스킬 머리말이 YAML로 읽히지 않았다(ISSUE-13).** `weavedoc-gather`·`weavedoc-review`의 `description`이 따옴표 없는 글 안에 `: `를 담고 있어, 엄격한 YAML 파서(Hammoc 팔레트의 js-yaml 등)가 머리말 전체를 읽지 못했다. 두 harness 모두 `: `를 없앤 문구로 고쳤고, doccheck가 모든 스킬의 따옴표 없는 `description`에 `: `가 다시 들어오면 실패한다.

**검사.** 출고 트리(runtime fingerprint `557ca43058e0`)에서 Linux 컨테이너(Node 20) 전체 회귀 718/718, doccheck, `shellcheck --severity=error`를 통과했다. 새 property suite(current-truth, e2e, p3fix, p4fix, truth-model, truth-apply, truth-apply-atomic, migrate, v4-rulings 등)는 Windows Node 22와 Linux Node 18에서 돌렸다. 0.11의 fragment·displace 회귀는 schema 4로 옮기거나 명시적 거절 검사로 바꿨다. 지운 방어는 대체 보증과 함께 기록했다(`docs/design/current-truth-implementation-2026-11-16.md`).

**실측 비교 — 미완료.** 설계는 `docs/design/current-truth-benchmark-2026-11-17.md`다.
- **모델 없는 측정**(합성 IO fixture, 같은 현재 집합). 일치하는 사실이 있는 고정 질의 네 개에서 0.12(B0)의 search packet bytes는 0.11(A)의 약 29–37%(사실 수를 40·400·4000으로 늘린 축)와 약 47–48%(사실 40, 원문을 10배·100배로 늘린 축)였다. 일치하는 사실이 없는 다섯 번째 질의에서는 거꾸로 B0가 920–924 bytes로 A의 722–728 bytes보다 컸다. 반대로 runtime이 매 질의 읽는 데이터는 사실 400·4000개에서 약 1.7배 많았고 더 느렸다(근거 revision 확인 비용). 이력은 읽지 않았다. 이것은 runtime 출력·IO의 크기이고 모델 토큰이나 비용이 아니다.
- **모델 실측**. 준비 단계(구축·전환·정리·갱신)만 일부 진행했고, 0.12 쪽 T1 갱신이 임시 경로 규칙을 벗어난 출력 요청으로 두 번 중단됐다. 질문·plan 실행은 0회다. 준비 13회 중 사용량이 완전한 9회의 합은 8,659,887 tokens이고, 정확한 전체 합계·표시 금액 합계·청구액은 미상이다. 이 중단은 runtime 결함이나 답변 품질 실패를 입증하지 않으며, 반대로 개선을 입증하지도 않는다.

## 0.11.0

**모든 사실을 먼저 카드로 뽑아야 원천을 쓸 수 있었다.** 자료가 들어오면 map이 전체를 카드로 추출하고 verify가 그 카드를 검증해야 질문에 답할 수 있었다. 같은 자료로 잰 비용의 대부분이 이 선행 정제였고(아래 비교), 카드로 뽑히지 않은 문장은 아무도 답에 쓸 수 없었다. 반대로 원문을 그냥 검색해 답하게 하면, 사용자가 이미 기각하거나 정정한 문장이 원문에 남아 있어 다시 답으로 돌아온다.

**처방 — 새 자료는 원문 구간으로 답하고, 판정·정정·철회의 현재 효력은 검색 순위와 상관없이 기계가 적용하며, 카드는 출력이 쓰는 사실만 만든다.** 설계는 `docs/design/rag-mine-plan-2026-11-07.md`, 단계별 기록과 측정은 `docs/design/rag-mine-implementation-2026-11-07.md`에 있다.
- **원문 구간과 주소.** converted.md를 제목 경로·문단·표 행·코드 블록·메모 단위로 계산해 나눈다(저장하지 않음). 주소는 자료 · revision(`matDigest`) · 제목 경로 · 발생 순서 · 정확한 바이트 해시이고, 인용 형식은 `m002@1ae897da:L28#3c1f0a9e`다. revision이 바뀐 인용은 새 위치에 자동으로 다시 묶지 않는다.
- **답변 자격과 추출 모드를 나눴다.** 자료 frontmatter `answer_basis: fragments`(gather가 새 자료에만 쓴다. 없으면 카드로만 답함)와 coverage `- mode: full|selected`(map만 쓴다)다. 기존 자료는 지금처럼 카드로만 답한다.
- **판정의 현재 효력.** 사용자가 기각한 원문 구간은 `truths/verify.md` `## Adjudications`의 `[displaced]` 줄로 남는다. 쓰는 것은 `weavedoc displace`뿐이다. 해제는 `[released]`, 다시 묶기는 `rebinds:`로 한다. 이 줄은 attest나 verify 회차가 아니라 자료 revision과 구간 바이트에 묶이므로, verify 전에도 쓸 수 있다(파일이 없으면 `status: not-run` · `round: 0` · 빈 `verified_at`으로 만든다). `conflict remove`는 fragments 자료에서 진 구간이 기록되기 전에는 충돌을 지우지 않는다. `weavedoc effects`가 철회·`corrects`·displaced를 한 리더로 보여 준다.
- **`weavedoc search`(protocol 1).** 카드와 원문 구간을 한 근거 packet으로 돌려준다. 색인·DB 없이 현재 파일을 읽고, 질의어 BM25(한글 2-gram, 구 단위 term)를 쓴다. 각 구간에는 현재 효력, 그 구간을 인용하는 카드, 열린 충돌, 판정 줄, 표 머리말·이웃·메모 문맥, 자료 라벨이 붙는다. 순위만 싣고 점수는 싣지 않는다. 읽는 동안 원천이 바뀌면 한 번 다시 읽고, 또 바뀌면 거부한다. 임베딩은 선택이다. `.weavedoc-retrieval.json`(config.yaml 밖)에 외부 명령 하나를 설정하고, `.weavedoc-cache/`에 내용 주소 캐시를 두며, 벡터는 정확히 훑는다. 채우는 일은 `search --prepare`만 한다.
- **RAG ask와 선택 map.** ask는 `search`로 찾고, `may_answer` 구간을 "자료 원문 — 카드 아님"으로 인용해 답한다. 0건은 "이번 검색에서 근거를 찾지 못했다"이다. map은 요청받은 사실만 카드로 만드는 selected 모드가 있다. 문서는 계속 카드만 인용하며, 문서가 쓰는 사실을 선택 map으로 먼저 카드화한다.
- **자료 단위 전파 `weavedoc propagate`.** 카드를 만들지 않는 새 자료도 문서를 stale로 표시한다. 인용 근거가 바뀌면 certain, 새 자료나 재변환이면 나머지 문서를 impact unknown으로 표시한다. 검색은 재검토 순서만 정한다. gather가 같은 세션에서 map의 전파 전용 동작으로 넘긴다. 기록(`.weavedoc-state/propagation.json`)은 마지막에 쓰므로 중단되어도 다시 실행하면 이어진다.
- census · status · gaps는 답변 자격과 추출 모드를 따로 세고, fragments 자료의 "카드 없음"을 할 일로 세지 않는다. 카드 전용 원천의 출력은 그대로다. capabilities: `displaced search selected-map propagate`. 포인터 세 개의 조회 안내는 `search`로 바꿨다.

**비교 시험(같은 고정 코퍼스, `claude-opus-5-5` · effort high, 질문당 $0.60 상한).** 기본 자료 8건 · 질문 30개 · 사용자 판정 대본 · 추가 자료 3건 · 문서 절 1개다. 정답표는 독립 작성자가 시스템 출력 전에 봉인했다. A = 0.10.1, B = 이 버전, C = 매 질문 전체 읽기.

| | 총 토큰 | 표시 비용 | 30문항 정답(yes/partial/no) | 함정 값 재등장 | 문서 절 필수 사실 |
|---|---|---|---|---|---|
| A | 30.4M | $32.06 | 27 / 3 / 0 | 0 | 7/8 |
| B-lex | 24.2M | $25.15 | 28 / 2 / 0 | 0 | 6/8 |
| B-hybrid | 25.2M | $23.82 | 26 / 4 / 0 | 0 | 6/8(같은 문서) |
| C | 3.4M | $8.76 | 30 / 0 / 0 | 0 | 7/8 |

- 문서 절까지 포함한 전체 작업량은 A 30.4M → B-lex 24.2M(−20.6%), B-hybrid 25.2M(−17.3%)다. 구축 + 판정 대본 + 추가 자료 비용은 A 18.2M, B 8.4M(−54%)이다. 질문당 비용은 A 240,607, B-lex 243,663, B-hybrid 276,353, C 약 0.10M 토큰으로, B가 A보다 조금 높다. **"구축 + 고정 질의 묶음 50% 이상 절감"이라는 실험 합격선은 넘지 못했다**(A 25.4M → B-lex 15.7M, −38%). 문서 절은 B가 더 비쌌다(A 5.1M, B 8.5M — 카드 27장의 선택 map 포함).
- 작은 원천(31 KB)에서는 C가 가장 싸고 정확했다. 이 크기에서는 검색 자체의 이득이 없고, B의 이득은 선행 추출·검증을 건너뛴 데서만 나온다.
- 검색 회수(제품 `search`, 질문 원문 그대로, 근거 53개): lexical은 5위 안 27 · 20위 안 34, hybrid(multilingual-e5-small)는 29 · 36이다. 지연 중앙값은 0.6 s와 2.6 s다. 우회 표현으로 쓰인 규칙(Q09)은 두 방식 모두 20위 안에 없었다. 답변 품질에서 hybrid의 이득은 보이지 않았다.
- 큰 원천 사본(카드 2,617장, 질문 5개): A 1.24M, B 1.19M, 둘 다 5/5.
- 품질: B-lex 30문항은 A보다 중요 근거 누락·오인용이 늘지 않았다. B-hybrid는 오인용 1건이다. 문서 절은 B 6/8 대 A 7/8이고, 두 쪽 모두 review를 통과하지 못했다(refine·consecrate는 실행하지 않음).
- B에서 드러난 한계 두 가지: 대화 속 정정 자료에 gather가 `corrects`를 달지 않아 옛 값이 효력을 잃지 않았다(답은 두 값을 양쪽으로 보여 줌, 함정은 아님). 정정이 절 단위라 절 안의 한 항목만 고친 정정이 절 전체를 덮었다.

**콜드 검토(Codex, 핑퐁 1차).** R1~R9 아홉 건과 R2 잔여 사례를 모두 재현하고 고쳤다(`docs/design/rag-mine-code-review-2026-11-07.md`).
- R1: 무관한 카드의 `corroborated_by`가 충돌 후보를 처리된 것으로 만들었다.
- R2: release 뒤 같은 구간을 다시 기각한 판정이 "이미 기록됨"으로 사라졌다. 전파도 해제를 보지 못했다.
- R3: `collected`/`retracted`에서 활성으로 바뀌는 자료가 전파되지 않았다.
- R4: `search --open`이 같은 절의 배제된 구간을 효력 표시 없이 내놓았다.
- R5: 검증 원장이 읽기 snapshot에 없었다.
- R6: 두 번째 stale 사유의 구분 기호가 UTF-8을 깨뜨렸다.
- R7: 사용자의 대화 정정이 옛 원문 줄에 효력을 남기지 않았다. 이제 gather가 정확한 옛 줄을 넘기고, map이 전파 전에 `weavedoc displace`로 적용한다.
- 2·3차: 같은 구간을 release하면서 판정도 하는 입력 파일은 쓰기 전에 통째로 거부한다(두 번의 별도 호출로 — 혼합 파일을 다시 적용하면 전이를 또 쓰기 때문, R2 최종). 순수 배치 안의 반복은 한 줄만 쓴다. 임베딩 유사도는 실제 cosine으로 계산하고 0 벡터는 제외한다(R8). 캐시 벡터도 새 벡터와 같은 자격(유한한 숫자, 0이 아닌 길이, 단위 길이)을 갖춰야 읽힌다(R9).
- 원래 P5 수치는 바꾸지 않았다. R7은 P5-B의 "대화 정정 전" 상태를 복제한 별도 사례에서 Q24가 정답이 되는 것을 확인했다.

**ISSUE-12 — search 패킷의 판정이 공용 판독기와 갈리던 여섯 곳(태그 전, Hammoc 지원 작업에서 넘어옴).** 원인·재현·검사는 `docs/design/issue-12-implementation-2026-11-09.md`에 있다.
- **검증 판정을 하나로.** `verify.mjs`의 `ledgerDeadState`·`ledgerUnitState`를 search·scope·status가 함께 쓴다. 읽지 못하는 원장이나 식별자 없는 행이 있는 원장은 모든 단위를 `unknown`으로 읽는다. 이긴 행의 판정 단어가 허용 목록 밖이면 검증이 아니다. 과거 행의 오타(`oddWords`)는 뒤의 정상 행이 복구한 단위를 무효로 만들지 않는다.
- **판정 기록을 읽지 못하면 효력 미확인.** verify.md가 정말 없을 때만 정상 미실행이다. 있는 파일은 `## Adjudications` 절이 하나 이상 있고(회차마다 하나씩 여러 개도 된다. 빈 절은 "아직 판정 없음"이다) Markdown 스캔에 손상이 없어야 온전히 읽은 것이다. 그래서 있는데 읽지 못하거나, 비었거나, 판정 절이 없거나, 닫히지 않은 frontmatter·주석·코드 펜스가 뒤의 줄을 가리거나, 절 계약이 깨졌거나, `## Adjudications` 밖에 살아 있는 `[displaced]`/`[released]` 줄이 있으면 `readable: false`다(Codex 1차 검토 R1이 앞의 세 경우를 찾았다). 이 경우와 형식이 깨진 효과 줄이 있는 경우에는 모든 구간이 `may_answer: false`가 된다. validate는 절 밖 줄을 `ADJ-EFFECT-MALFORMED`로 막고, `displace`와 `propagate`(`--check` 포함)는 거절한다.
- **읽기 snapshot에 모든 카드.** 순위 계산에 쓴 카드 파일을 모두 지문에 넣는다. 읽지 못한 카드는 읽지 못한 것으로 기록한다. 결과 밖 카드가 바뀌거나, 읽지 못하던 카드가 읽히게 되면 한 번 다시 읽고, 또 바뀌면 거절한다.
- **충돌 원장을 읽지 못하면 거절.** `conflicts.json`이 없거나, 읽지 못하거나, 파서가 거부하면 search는 `ok:false`(`error: "conflicts-unreadable"`)로 거절한다. 충돌 0건으로 읽지 않는다. 사람용 출력도 같은 문장으로 거절한다(전에는 `changed`만 가정했다).
- **`[record]`의 상대 카드.** 순위와 상관없이 같은 `emitCard` 경로로 붙는다. 출처·본문·검증·판정 줄이 그대로 실리고, 연쇄는 끝까지 따라가며 순환이 있어도 카드마다 한 번만 낸다.
- **이름은 경로 성분 하나.** POSIX에서는 백슬래시를 구분자로 바꾸지 않는다. `materialIds`·`docIds`와 ID resolver(`tfileFor`·`mdirFor`·`unitDigest`·`mtitle`·`docDraftPath`·`docFinalPath`)는 성분 하나인 이름만 받는다. validate는 걸러진 항목을 새 코드 `ENTRY-NAME`으로 알린다. schema의 `verify.ledger.file`·`intake.ledger.file`도 파일 이름 하나여야 한다(`/`·`\`·`:`·`.`·`..` 거부). 잘못된 값이면 기본 원장으로 바꾸지 않는다. validate는 `SCHEMA-UNREADABLE`로 판정을 멈추고, 다른 명령은 version gate에서 아무것도 열기 전에 거절한다(exit 2). Linux 컨테이너에서 수정 전 런타임은 원천 밖 `converted.md` 본문을 검색 결과로 냈고 원천 밖 `plan.md`를 stale로 고쳤다. 수정 후에는 둘 다 일어나지 않는다. 쓰기 경계 검사(`requireInsideRoot`)의 realpath 비교도 같은 `fwd`를 쓴다.

**Hammoc 연동 변경(ISSUE-12).** Hammoc이 베껴 쓰는 함수 중 의미가 바뀐 것은 `mine.mjs`의 `fwd`/`join`뿐이다. `read.mjs` `cfgPath`/`loadSchema`, `markdown-scan.mjs` `maskComments`/`headingOf`는 바뀌지 않았다.
- `fwd` — 옛 규칙: 모든 OS에서 `p.replace(/\\/g, '/')`. 새 규칙: `process.platform === 'win32'`일 때만 그 치환을 하고, 다른 OS에서는 입력을 그대로 돌려준다. `join(...p)`는 여전히 `fwd(path.join(...p))`다. 따라서 Windows에서는 같고, POSIX에서는 `path.posix.join`과 같다(`..` 정규화와 절대 경로 결합은 그대로).
- 새 export: `mine.mjs` `isOneName`(빈 문자열·`.`·`..`·`/`·`\`·NUL 거부), `ledgerNameFaults`, `oddEntries`. `verify.mjs` `ledgerDeadState`, `ledgerUnitState`, `isLedgerVerdict`. `current-effect.mjs` `effectsKnown`. `m.ledgerFile()`/`m.intakeFile()`는 이름이 잘못됐으면 값을 돌려주지 않고 throw한다.
- `effects --json`: `outside_section`(절 밖 효과 줄의 줄 번호 목록)이 추가됐다. `readable`의 새 규칙: 파일이 없으면(ENOENT) `true`다. 파일이 있으면 읽을 수 있고, `verify.sections` 계약이 유효하고, `## Adjudications` 절이 1개 이상이고, 스캔 진단(닫히지 않은 frontmatter·주석·펜스)이 없고, 절 밖 효과 줄이 없을 때만 `true`다. 옛 규칙은 "파일이 없거나, 읽히고 계약이 유효하면 `true`"였다(절 0개·스캔 손상도 `true`).
- `propagate --check --json`·`propagate --json`: 판정 기록을 온전히 읽지 못하면 `{"output_schema_version":1,"ok":false,"error":"truths/verify.md's rulings cannot be read whole (…) …"}`, exit 1이다. 기존 기록 파싱 실패와 같은 모양이고, 기록과 plan.md는 쓰지 않는다.
- `search --json`(protocol 1 유지): 최상위 `effects: {known, readable, malformed, outside_section}`가 추가됐다(`--open` 결과에도). `known: false`이면 모든 구간의 `effect.may_answer`가 `false`이고, 라벨은 `rulings unreadable — current effect unknown` 또는 `a ruling line is malformed — current effect unknown`이다. 순위 밖 카드의 `lanes`는 `{linked: true, via: "fragment"}` 또는 `{linked: true, via: "record", with: "<tNNN>"}`다. `[record]` 상대 카드가 `truths`에 더해진다. `verification`·`material.conversion`의 새 값은 `unknown (ledger holds a row with no id)`와 `unknown (ledger verdict '<word>' is not a verdict)`다. 새 거절 `{"protocol":1,"command":"search","ok":false,"query":…,"error":"conflicts-unreadable","message":…}`(exit 1, `changed` 없음)이 생겼다. `corpus.fingerprint`는 이제 모든 카드 파일을 덮으므로, 같은 원천이라도 값이 전과 다르다. `material` 객체와 `conflicts[].candidates[]`의 `claim · source · location · quote` 모양은 그대로다.
- schema 원장 이름이 잘못되면 version gate를 적용하는 일반 명령이 stderr에 `weavedoc: .weavedoc/schema <key> '<value>' is not one file name …`를 쓰고 exit 2로 끝난다. 원천을 판정하지 않는 `version`·`lang`·`locale`·`interview`는 이 gate의 예외다. validate는 `SCHEMA-UNREADABLE`, exit 1이다. 새 validate 코드는 `ENTRY-NAME`(problem)이다.

**회귀 케이스.** 새 property 시험 다섯 개가 meta 케이스로 들어갔다. `rag-contract`(13/99), `rag-search`(9/78), `rag-mode`(6/45), `rag-propagate`(5/37), `rag-integrity`(7/96 — ISSUE-12. 플랫폼 묶음은 이 수에 넣지 않고 Windows 4 · POSIX 7로 따로 센다)이고, 검토 수정의 회귀를 포함한다. 기존 케이스 중 다음을 새 계약에 맞게 고쳤다: card-vs-line ask 모양(기존 카드도 후보), capabilities, 소비자 포인터 조회 줄(`search`), doccheck의 포인터 규칙.

**schema.** v3를 유지하고 추가만 했다(`answer_basis`, `coverage.mode.enum`, `not-run`, plan의 `stale_reason`). `contextDigest`는 schema 전체를 해시하므로 봉인된 final은 다시 리뷰해야 한다. 이번 변경 시점에 확인한 프로젝트 세 곳에는 봉인된 final이 없었다. 새 기능과 형식 추가가 있으므로 minor다.

## 0.10.1

**init 설문이 아무 단계도 읽지 않는 값을 물었다.** 0.9.0에서 verify가 단계마다 한 번으로 바뀌면서 `verify:` 아래 키(strength · max_rounds · repeat · scale)를 읽지 않게 됐다. 그런데 init의 고정 설문(런타임의 `weavedoc interview`)은 여전히 verify 강도를 묻고, 규모 질문은 "검증과 리뷰"의 규모를 물었다. 사용자는 아무 효과가 없는 결정을 내리고 있었다. conflicts 질문의 선택지 설명도 0.9.0 이전의 뜻(값 · 날짜 · 수치 대조 / 같은 주제끼리 대조)으로 남아 있었다. 0.9.0이 Known issue로 남긴 것이다.

**처방 — 설문은 어떤 단계가 읽는 값만 묻고, 선택지는 그 단계가 실제로 하는 일로 설명한다.**
- Q3에서 verify 강도 질문을 뺐다. 런타임이 내는 설문은 다섯 문항이고(언어를 확인하는 Q1은 init이 따로 묻는다), 두 번에 나눠 묻는다(3 + 2).
- 규모 질문은 문서 리뷰의 규모만 묻고, 답은 `review.scale`에만 들어간다.
- conflicts 선택지는 0.9.0의 뜻으로 설명한다. `standard`는 자료에서 뽑은 사실들을 대조하되 자료 본문 전체를 다시 읽지는 않는다. `deep`은 자료 본문도 통째로 다시 읽어, 사실로 뽑히지 않은 문장에 숨은 어긋남까지 찾는다. 자료 본문이 모두 합쳐 300KB를 넘으면 본문 읽기는 건너뛰고 보고에 적는다.
- 리뷰 강도와 규모의 선택지도 review가 하는 일로 고쳤다. 강도는 어느 등급의 지적이 남았을 때 리뷰를 다시 돌리는지를 정한다(낮은 등급도 고치기는 한다). 규모는 패널을 얼마나 돌릴지, 지나친 지적을 걸러 내는 검토자를 늘 붙일지, 깨끗한 라운드가 몇 번 이어져야 끝나는지를 정한다.
- init 스킬에 답이 들어갈 키를 적었다. Q2는 `authority` · `fidelity.completeness` · `conflicts.detection`, Q3는 `review.strength` · `review.scale`이다. 첫 init은 `.weavedoc/templates/config.yaml`로 config를 만들면서 `verify:` 블록을 그대로 두고, reconfigure는 이미 있는 블록을 건드리지 않는다. 키는 여전히 유효하다.
- config 템플릿과 schema의 주석이 verify 키를 아직 "얼마나 세게 검사하나"의 축으로 설명하던 것을 고쳤다. 그 축은 이제 `conflicts.detection`과 review의 키다.

**회귀 케이스.** 설문 케이스 셋(`acct_interview_output_is_pure_ascii` · `acct_interview_labels_are_the_schemas_own_values` · `acct_codex_interview_matches_request_user_input_async_and_schema`)이 다섯 문항을 본다. 라벨 케이스는 이제 축의 집합(Authority · Completeness · Conflicts · Review · Scale)도 고정한다. 전에는 질문마다 라벨만 대조해서, Review를 빼고 Scale을 두 번 물어도 통과했다. 저장소 밖 사본에 두 변형(verify 질문 재추가, Scale 중복)을 넣어 둘 다 축 이름으로 실패하는 것을 확인했다.

**콜드 검토.** 이 변경을 만들지 않은 리뷰어 하나가 diff를 읽고 사본에 변형을 넣어 보며 검토했다. blocking 1, should-fix 2, minor 9가 나왔고 모두 고쳤다.
- **blocking:** 이 절의 검증 건수가 자리표시로 남아 있었다.
- **should-fix:** UPGRADING의 문항 수(reconfigure는 언어 확인까지 여섯 문항을 묻는다), 그리고 위의 축 집합.
- **minor:** 선택지 설명의 정확도(300KB 경계는 자료 본문 기준, standard도 새 자료는 함께 읽음, strength와 scale의 실제 뜻), 템플릿 경로, 키 표기 통일, 0.9.0 Known issue의 해소 표시, 템플릿 · schema 주석, 한국어 문구.

**검증.** 회귀 **702/702 PASS**(Windows 네이티브와 Linux 컨테이너, 둘 다 -j6), doccheck 통과. Windows의 첫 전체 실행에서는 시간을 재는 케이스 하나(`acct_mine_lock_admits_one_writer`, 기준 2초)가 부하로 5초 걸려 실패했다. 이 변경이 닿지 않는 잠금 경로이고, 단독 3회와 다시 돌린 전체 실행에서는 통과했다.

설문의 질문과 설명, 주석만 바뀌고 원천 · schema · config 형식은 그대로라 patch다(schema는 주석만 바뀌었다). 런타임과 schema가 바뀌어 fingerprint는 `05dfe921352f` → `9f9dbef0b37a`로 이동했다.

## 0.10.0

**판정을 반영하는 일을 모델이 손으로 하고 있었다.** 0.9.0의 verify에서는 judge가 판정한 것을 오케스트레이터(모델)가 `## Adjudications` 줄과 충돌 장부 항목으로 직접 옮겨 적었다. 큰 실행이면 줄이 수백 개라 그만큼 토큰이 들고, 기억에 기댄 형식이 줄마다 어긋날 수 있었다. 비슷한 도구 둘과 견주어 본 조사에서 빈자리도 보였다. LLM Wiki는 변경안을 한 번 만든 뒤 반영은 코드로 한다. Curio AI는 범위만 다른 값, 함께 걸리는 규칙, 추출 잘못을 따로 판정한다.

**처방 ① — `weavedoc adjudicate`.** judge가 판정 파일(한 줄에 판정 하나, JSON)을 쓰면 이 명령이 반영한다.
- record · bind · scoped · compatible · same · wrong · ruled는 `## Adjudications`에 한 줄씩, 열린 실행의 번호와 함께 들어간다. 한 쌍에는 한 실행에 judge 판정 하나만 붙는다(카드 순서와 상관없이).
- ask는 map의 세 모양 그대로 충돌 장부 항목이 된다. 카드 둘이면 두 카드가, 카드와 카드 없는 줄이면 그 줄이 후보다. claim · 출처 · 위치 · 인용은 카드에서 그대로 가져오고, id는 할당기가 준다. 같은 실행에 `[asked]` 줄을 남겨, 다시 반영하거나 사용자가 판정해 항목을 지운 뒤에 반영해도 같은 쌍을 다시 열지 않는다.
- 카드 없는 쪽의 인용은 카드처럼 자료와 축자로 대조한다. 키는 정해진 것뿐이다.
- artifact의 카드 고치기와 same의 corroborated_by(카드마다 더할 자료)는 map이 할 일로 목록을 낸다.
- 한 줄이라도 잘못이면 아무것도 쓰지 않는다. 빈 판정 파일도 거부하고, `--findings`를 주면 판정 수가 발견 수와 같아야 한다.
- 절은 공용 스캐너로 찾고, 넣은 줄이 그 절 안에 드는지 다시 읽어 확인한 뒤에 쓴다. 줄끝은 원래 파일을 따른다.
- 판정별 개수(깔때기)를 찍는다. verify 보고의 Result가 실행 동안의 깔때기를 합쳐 시작한다.
- 열린 실행(`truths/verify.md`가 `in-progress`) 안에서만 쓴다. strict에서는 사용자가 판정마다 고른 뒤, 그 말(`said`)을 붙여 반영한다.

**처방 ② — 판정 말 셋.** Curio에서 배운 것이다.
- `bind` — 둘 다 적용되는 규칙이나 한도(기한과 더 이른 기한, 상한과 더 낮은 상한)다. 더 엄한 쪽을 줄에 `(tighter: tNNN)`로 적고, 출력은 그 값을 쓴다.
- `scoped` — 둘 다 참이되 범위(기수 · 날짜 · 판 · 대상)가 달라서, 한쪽 범위로 읽으면 오해가 생기는 쌍이다. 바뀐 계획, 판마다 다른 값이 여기에 든다.
- `artifact` — 카드가 자기 인용을 잘못 옮겨서 생긴 가짜 충돌이다. 줄을 남기지 않고 카드를 고친다. 고친 카드는 attest에서 빼고 다시 읽는다(나눠 읽는 실행이면 뒤의 무리가, 아니면 다음 실행이).
- `compatible`은 좁혔다. 함께 참이고 범위도 같은 경우(세부를 더할 뿐, 세분화가 다를 뿐)만 남는다.

**처방 ③ — 출력 계약.**
- 4번에 "카드는 자기 범위에만 답한다"를 더했다. 질문이나 문서가 기수 · 날짜 · 판을 정하면, `as_of`나 `[scoped]` 줄이 다른 범위에 둔 카드는 답이 아니다. 그 범위에 대해 원천이 가진 것을 말하거나, 없다고 말한다. 범위를 정하지 않았으면 두 쪽을 각자의 범위와 함께 내고, 대체 관계가 적혀 있으면 현재 쪽을 먼저 낸다.
- 5번에 `[bind]`를 더했다. 그 카드를 쓰는 출력은 더 엄한 규칙을 함께 밝힌다.
- ask · write · READ.md가 `[bind]` · `[scoped]` 줄도 읽는다.

**런타임.** `readset`이 id를 정규화할 때 core의 `canonId`를 쓴다(따로 두었던 parseInt 판을 뺐다).

**회귀 케이스 열셋 — `adjudicate`.**
- `acct_adjudicate_writes_the_run_lines` — 줄이 되는 판정 여덟 가지(ruled 포함)를 줄 그대로 고정한다. 실행 번호, `(tighter: …)`의 자리, 카드 없는 쪽의 `mNNN §위치`, 사용자의 말까지 본다. artifact는 줄을 쓰지 않고, same은 카드마다 더할 자료를 대며, 줄은 `## Adjudications` 안에 들고, 그 뒤에도 validate가 통과한다.
- `acct_adjudicate_run_again_adds_nothing` — 같은 파일을 다시 돌려도 verify.md가 바뀌지 않는다.
- `acct_adjudicate_ask_opens_an_entry_from_the_cards` — 두 후보의 claim · 출처 · 위치 · 인용, 할당기의 다음 번호, `[asked]` 줄, validate가 열린 충돌 하나만 내는 것을 보고, 다시 돌려도 항목이 늘지 않는 것을 본다.
- `acct_adjudicate_ruled_ask_is_never_reopened` — ask → 판정으로 항목 삭제 → ruled 반영 → 같은 판정 파일을 다시 반영해도 새 항목이 열리지 않는다.
- `acct_adjudicate_card_against_line_ask_shape` — 카드와 카드 없는 줄의 ask에서 카드는 대상이고 후보는 그 줄 하나다.
- `acct_adjudicate_finds_the_section_the_scanner_finds` — 주석 안의 제목을 건너뛰고 진짜 절에 쓴다(scope가 Verified units의 줄로 읽지 않는다).
- `block_adjudicate_outside_an_open_run` · `block_adjudicate_one_bad_line_writes_nothing` · `block_adjudicate_bind_names_its_tighter` · `block_adjudicate_uncarded_quote_must_be_verbatim` · `block_adjudicate_one_verdict_per_pair_per_run` · `block_adjudicate_verdicts_short_of_findings` · `block_adjudicate_unknown_key` — 열린 실행 밖, 없는 카드, tighter 없는 bind, 자료에 없는 인용, 한 쌍에 엇갈린 두 판정, 발견보다 적은 판정과 빈 파일, 모르는 키를 거부하고 아무것도 쓰지 않는다.

**콜드 검토.** 이 변경을 만들지 않은 리뷰어 하나가 diff를 읽고, 저장소 밖 scratch 원천에서 `adjudicate`를 돌리고 런타임 사본에 결함을 넣어 보며 검토했다. blocking 1, should-fix 12, minor 8이 나왔고 모두 고쳤다.
- **blocking — 판정한 충돌이 다시 열림:** 판정 루프 뒤에 같은 판정 파일을 다시 반영하면, 지워진 항목 대신 같은 쌍이 새 번호로 열렸다. `[asked]` 줄로 고쳤다.
- **should-fix의 큰 것:** 이전 실행의 줄이나 접두어가 같은 줄을 "이미 있음"으로 센 것, 카드 없는 쪽을 보지 않은 ask 중복 판단, map의 모양과 다른 후보(카드가 후보에 또 듦), 자료와 대조하지 않은 인용, 절을 자기 규칙으로 찾아 다른 절에 쓰던 것, judge에게 알리지 않은 입력 조건, strict 분기, 깔때기와 빈 파일, 범위를 정하지 않은 질문, 줄 모양과 장부 항목을 다 보지 않던 회귀 케이스 둘.
- **minor:** 같은 카드 두 번, 위치 안의 구분자, 따옴표가 든 사용자 말, same의 작업 지시, 한 쌍의 줄 둘, CRLF 파일의 줄끝, WORKFLOW, 나눠 읽는 실행의 artifact, ruled를 돌려보내는 법, 이 검증 문단.

**Known issues(이 릴리스가 새로 남기는 것만).**
- 출력 계약 4번의 새 문장은 review 게이트가 검사하지 않는다. 3~6번처럼 쓰는 쪽을 묶는 규칙이다.

**검증.** 회귀 **702/702 PASS**(Windows 네이티브와 Linux 컨테이너, 둘 다 -j6), doccheck 통과, 공개 범위 파일 125개의 릴리스 내용 검사 0건. CRLF로 된 verify.md에 반영해도 모든 줄이 CRLF로 남는 것을 따로 확인했다. golden은 `version.txt`(버전 행과 fingerprint 행)만 움직였다.

판정 말이 늘고, 출력 계약에 문장이 더해지고, 런타임 명령이 하나 늘어 minor다. 원천 이행은 없다. fingerprint는 `b84629f83e85` → `05dfe921352f`로 이동했다.

## 0.9.0

**verify가 쓰는 토큰에 비해 찾는 것이 적었다.** 실사용 원천 한 곳(자료 13건, 텍스트 100KB)이 나흘 동안 output 1,269만 토큰을 썼고, 그 95%가 verify 세션 하나였다. cold 에이전트 158개 가운데 121개가 재검·증명 라운드였고, 고친 것은 대부분 summary 문구와 tag였다. 사용자에게는 58번을 물었는데, 의미상 충돌을 물은 것은 하나였다. 같은 원천에 일반 질문을 한 번 던지자(output 3.2만) 말과 서류가 어긋나는 곳 넷이 바로 나왔는데, 그 넷 가운데 충돌 장부에 오른 것은 없었다. 오너: "인풋에 비해 너무 번거로운 과정이 많아서 토큰만 어마어마하게 소모되고, 진척이 크게 없어", "사용자한테 물어보는게 너무 많다".

**시험 다섯 회차.** 오너의 지시("격리 구조화 시험 → 문제 파악 → 수정 루프")로 저장소 밖의 사본에서 돌렸다. 시험 세트는 둘이다. 알려진 긴장 6건이 개발용이고, 독립 에이전트가 새 자료 4건에 심은 충돌 10건(7유형)과 함정 문장 3개가 검증용이다. 검증용 정답표는 검출이 모두 끝난 뒤에 열었다.

| 방식 | 알려진 긴장 | 심은 충돌 | output |
|---|---|---|---|
| 진술 칸(대상·속성·값) + 열쇠로 후보 뽑기 | 3/6 (상위 10) | — | 127만 |
| claim 색인을 cold reader 하나가 통째로 읽기 | **6/6**, 정밀도(상위 20) 70% | — | 11.8만 |
| 새 자료 + 기존 색인을 reader 하나가 통째로 읽기 | — | **10/10**, 함정 경보 0 | 11.0만 |
| 비슷한 카드끼리 묶어 가장 싼 모델로 읽기 | 5/6 | 6/10 | 119만 · 133만 |

- 칸과 열쇠는 같은 칸의 값이 다를 때만 잡았다. 말 속에 숨은 함의(비밀 사안을 담은 계획)와 서식에 숨은 규칙(신청자 한 곳만 받는 양식)은 claim을 한데 놓고 읽어야 잡혔다.
- 묶어 읽기가 놓친 넷은 모두 위반당한 규칙 카드가 묶음에 들어오지 않은 경우였다. 규칙과 그것을 어기는 계획은 쓰는 말이 다르다.
- 가장 싼 모델은 같은 조각에 토큰을 열 배 쓰고, 서식에 숨은 규칙을 놓쳤다.

**큰 원천 시험.** 300KB를 넘는 색인은 따로 쟀다. 실사용 원천 한 곳의 색인 사본(카드 2,617장, 730KB)에 독립 에이전트가 새 카드 36장을 섞었다. 충돌 12건(7유형)과 함정 3장이 들어 있다. 읽는 쪽은 모두 Sonnet이다.

| 방식 | 범위 | 심은 충돌 | 함정 경보 | output |
|---|---|---|---|---|
| 색인 전체를 한 번에 읽기 (reader 1) | 새 카드 | 12/12 | 0 | 6.1만 |
| 새 카드마다 가까운 카드 20장을 골라 붙여 읽기 (reader 3) | 새 카드 | 11/12 (엄격) | 0 | 14.0만 |
| 원천 전체를 비슷한 카드끼리 6조각으로 나눠 읽기 (reader 6) | 원천 전체 | 10/12 | 0 | 214.4만 |
| 새 카드를 기존 카드 세 덩어리와 차례로 대조하기 (reader 3) | 새 카드 | **12/12** | 0 | 36.8만 |

- 읽는 쪽은 앞에 놓인 짝을 모두 찾았다. 놓친 것은 모두 짝이 같은 읽기에 들지 않은 경우다.
- 골라 붙이면 빠지는 카드가 생긴다. 사용자가 어떤 설정을 금지한 지시 카드가 새 카드의 이웃 360위였다(그 충돌은 같은 사실을 적은 다른 카드로 찾았다). 조각으로 나누면 짝이 갈라진다(2건).
- 한 번에 읽기는 컨텍스트가 큰 모델이라 가능했다(약 44만 토큰). 차례로 대조하기는 읽기 하나를 300KB 안에 두면서 모든 짝을 한 번씩 만나게 한다. 비용은 읽기 횟수를 따라간다 — 읽을 때마다 새 카드 전체를 따지기 때문이다.
- 범위가 원천 전체면 비용이 크다(나눠 읽기 214만, finding 198건).

**처방 ① — verify는 단계마다 cold 패스 한 번.** 같은 일을 되풀이하지 않고, 패스에 줄 묶음을 끝까지 볼 수 있는 크기로 정하는 데서 집요함을 얻는다.
- **material:** 자료마다 cold 리뷰어 하나가 한 번 본다. 원본에 없는 것 · 빠진 것 · 바뀐 값을 찾는다. 원본을 글자 그대로 옮긴 자료(사용자 답 등)는 validate만 거친다. 고치는 것도 한 번이다(빼거나 바꾸는 쪽이 먼저다). 녹음의 실제 말처럼 사용자만 알 수 있는 곳은 진행을 막지 않고 보고에 남긴다.
- **truths ① 충실성:** cold 리뷰어 하나가 범위 안의 카드를 각자의 인용과 대조한다. 빠진 유보어·조건, 틀린 값을 본다.
- **truths ② 읽기:** 새 명령 `weavedoc readset`이 무엇을 읽을지 정한다. `truths/index.md`가 300KB 이하면 cold reader 하나가 통째로 읽는다. 새 자료가 왔고 색인과 합쳐 300KB 안이면 그 자료도 함께 읽는다. 더 크면 **차례로 대조한다.** 범위 카드는 무리로, 나머지는 비슷한 카드끼리 덩어리로 나눠 읽기 파일을 만들고(하나에 300KB 이하), 범위 카드 하나하나가 자기 무리 밖의 모든 카드와 정확히 한 번 만나게 한다. 같은 무리의 카드끼리는 그 무리의 읽기마다 만난다. 원천 전체가 범위여도 무리마다 앞선 무리와 만나므로 같다. 읽기마다 cold reader 하나다. 읽을 카드를 고르지 않는다(tag로도, 유사도로도, 손으로도). 나눠 읽는 실행은 **무리 하나씩 끝낸다.** 무리마다 ① 충실성 → `readset` 다시 → 그 무리의 읽기 → ③ 판정 → attest를 마치고 다음 무리로 간다. 그래서 실행이 세션 끝이나 예산, 두 번 실패한 읽기로 멈춰도 끝낸 무리는 남고, 다음 실행은 같은 회차를 아직 빚진 첫 무리부터 이어 간다. 끝낸 무리는 다시 읽지 않는다. 읽기 횟수는 실행 첫머리에 `readset`을 한 번 돌려 시작 보고에 적는다. `conflicts.detection: deep`이면 reader 하나가 자료 원문도 읽는다(원문이 300KB 안일 때만). 어느 카드에도 없는 문장에 기댄 긴장까지 잡는다.
- **truths ③ 판정:** cold judge 하나가 찾은 것마다 하나를 정한다. 묻기(명백한 의미 충돌) · 기록 · 양립 · 같은 사실 · 오독이다. 묻기만 충돌 장부와 decision loop로 가고, 나머지는 `truths/verify.md`의 `## Adjudications`에 한 줄씩 남긴다. 사용자가 두 카드를 그대로 두는 판정을 내리면 `[ruled]` 줄로 함께 남긴다. 실행을 닫을 때 두 카드를 attest하므로, 이 기억은 카드 지문에 묶인다. 두 카드가 바뀌지 않는 동안 그 쌍은 다음 읽기에 "이미 올라온 것"으로 넘어가고, 어느 쪽이든 고치는 순간 `scope`가 stale로 잡아 다시 읽는다. 열린 장부 항목도 같은 목록으로 넘긴다. 판정 줄에는 실행 번호를 적는다. 멈춘 실행은 같은 회차로 이어서 돌리고, 그 회차가 이미 적은 줄을 "이미 올라온 것"으로 넘긴다. 여러 읽기의 finding은 한 파일로 합치는데, 같은 카드를 든 것은 issue 문장을 모아 하나로 만들고 카드가 없는 것은 합치지 않는다. 60건이 넘으면 judge를 60건마다 하나 둔다.
- **모델:** reader와 리뷰어는 하네스의 중간 등급(Claude Code `sonnet`), judge는 최상위 등급이다. subagent는 결과를 파일에 쓰고 한 줄만 돌려준다.
- **걷어 낸 것:** 렌즈별 리뷰어(M1~M4 · T1~T5)와 수준표, defender, 수집 → 분류 → 수리 → 증명 사이클, 연속 clean 카운터, 실행마다 새 카드 전체를 확인받던 delta.

**처방 ② — map은 추출에 집중한다.**
- 카드끼리의 충돌 찾기는 verify가 맡는다. map은 추출하다가 마주친 어긋남만 장부에 올린다.
- tag가 애매하면 넓은 tag와 좁은 tag를 둘 다 달고 묻지 않는다. 산출물인지 애매한 전문은 뽑는다.

**처방 ③ — 정제 단계에서 묻는 것은 명백한 의미 충돌뿐.** FORMATS의 decision loop에 범위를 적었다. `standard`와 `delegated`에서 gather · map · verify의 판단 거리는, 두 쪽이 그대로는 함께 설 수 없을 때(또는 계획이 규칙을 대놓고 어길 때), 그리고 그 답이 쓸 내용을 바꿀 때만 묻는다. 양립 · 같은 사실 · tag · 표현 · 다음 단계는 기계가 정하고 기록하며 한 줄로 보고한다. 사용자만 아는 정보도 진행을 막지 않는다. 판단 거리가 아닌 질문은 그대로다: 장부 항목의 판정, 값 선택과 살아 있는 사실의 폐기, gather의 원본 승인과 중복 처리, 모든 `strict` 행, gaps의 채우기·받아들이기, write의 필요한 빈칸, plan의 요구.

**처방 ④ — 기록한 긴장은 출력이 밝힌다.** 출력 계약 5번에 `[record]` 줄이 가리키는 카드를 더했다. 그 카드를 쓰는 답과 문서는 다른 쪽도 함께 보인다. ask와 write가 그 줄을 읽고, READ.md는 감사층 가운데 이 줄만 현재 상태로 읽도록 예외를 둔다.

**처방 ⑤ — 계약.**
- **런타임:** `readset [--kb <n>] <dir> [<tNNN>...]`을 더했다. `scope`가 빚진 카드를 범위로 읽고(뒤에 적은 id도 범위에 든다 — 위험한 것부터 골라 다시 검증하는 legacy-unbound 카드), 300KB 이하면 "whole"이라고만 답한다. 더 크면 원천 밖의 새(또는 빈) 폴더에 읽기 파일(`## Scope` · `## Mine`)과 무리별 id 목록(`groups.txt`, 한 줄에 한 무리)을 쓴다. verify는 무리를 끝낼 때 그 줄을 그대로 충실성 검사와 attest에 넘기므로, id를 손으로 옮기지 않는다. 원천은 바꾸지 않는다. 거부할 때는 까닭을 댄다: 카드와 어긋난 색인, 색인이 담지 못하는 truth 파일, 색인에 줄이 없는 빚진 카드, 어느 읽기에도 들어가지 않는 긴 줄, 원천 안의 폴더(어떻게 적든), 쓰던 폴더, 만들 수 없는 폴더. `--kb`는 경계를 옮긴다(회귀 시험용이며 verify는 쓰지 않는다).
- **verify.md:** 한 번의 실행이 세 패스를 거치는 상태로 바꿨다. `status`는 `in-progress`(열 때)와 `passed`(닫을 때)만 새로 쓰고, `round`는 실행 번호다. 멈춘 실행은 같은 회차로 이어서 돌린다(`round`를 그대로 둔다). `consecutive_passes`는 옛 기록으로만 남는다. `## Adjudications`에는 judge가 묻지 않고 정한 쌍이 실행 번호와 함께 들어간다. 옛 do-not-raise 판정은 그대로 효력이 있다. `## Human queue`는 사용자만 채울 수 있는 것을 담는 자리로, 보통 비어 있다.
- **config:** `conflicts.detection`은 verify의 읽기 깊이다(`standard` 색인 · `deep` 색인 + 원문, 원문은 300KB 안일 때만). `verify.*`의 `strength` · `max_rounds` · `repeat` · `scale`은 verify가 더 읽지 않는다. 키는 유효한 채로 두어 기존 config를 고칠 일은 없다. review는 자기 블록을 그대로 읽는다.
- **changelog:** `confirmed:` 줄은 옛 로그에서 읽히기만 하고, 새 실행은 쓰지 않는다.

**review의 엔진.** reviewers.md에서 verify 전용 부분(범위 · 예시 · 넘겨받기 · 수집 단계 · 렌즈 절)을 덜어 review만 쓰는 엔진으로 줄였다. review의 권한 규칙도 "verify와 같은 defender"에 기대지 않고 자기 말로 적었다.

**문서.** README · WORKFLOW(§1 · §2 · §4 · §5) · METHODOLOGY · READ.md에서 "map이 tag 묶음마다 충돌을 찾는다"와 "사람이 실행 delta를 확인한다"는 서술을 새 방식으로 바꿨다. gather · map · gaps가 옛 verify 렌즈 이름(M1~M3, T2 · T5)으로 가리키던 자리도 고쳤다.

**doccheck.** 6번(차단선 리셋 규칙)의 소유 문서에서 verify를 뺐다. 라운드를 세는 것은 이제 review뿐이다. 7번은 tag 규율의 새 문장을, 13번은 verify의 새 핵심 문장 열둘(통째 읽기, "every scope card meets every card outside its group in exactly one read", "Never pick the cards a reader sees" 포함)과 FORMATS의 "a run is three single passes" · decision loop 범위를 고정한다. 명령 목록 검사(1 · 2 · 4번)는 `readset`을 README · 헤더 주석 · USAGE에서 함께 확인한다. 17번은 확인 delta의 문장 대신 "한 줄 알림, 질문이 아니다"와 "never re-asked"를 고정한다. reviewers.md의 고정 문장 가운데 verify 수집 단계의 것 하나를 뺐다.

**회귀 케이스 열다섯 — `readset`.**
- `acct_readset_whole_within_bound` — 경계 안이면 "whole"이라고만 답하고 폴더를 만들지 않는다.
- `acct_readset_sweep_meets_every_pair` · `acct_readset_sweep_incremental_scope` — 원천 전체가 범위일 때와 일부일 때, 읽기 파일을 색인과 대조해 센다. 범위 카드와 무리 밖 카드의 짝이 정확히 한 번 만나는지, 무리의 읽기마다 Scope가 같은지, 범위 카드가 한 무리에만 있는지, 파일이 경계 안인지 본다. 런타임을 일부러 세 가지로 깨뜨려(카드 하나 빼기, 둘째 읽기의 Scope 카드 빼기, 덩어리 한도 두 배) 두 케이스가 모두 실패하는 것을 확인했다.
- `acct_readset_groups_file_matches_the_reads` · `acct_readset_attesting_a_group_resumes_at_the_next` — `groups.txt`의 줄 k가 무리 k의 모든 읽기의 Scope와 같고 범위 카드를 한 번씩만 담는지, 첫 줄을 attest하면 다음 `readset`의 첫 무리가 이전의 둘째 무리가 되는지(멈춘 실행이 끝낸 것을 다시 읽지 않는 근거) 본다.
- `acct_readset_named_ids_join_the_scope` · `block_readset_named_id_not_in_index` — 뒤에 적은 id가 범위에 들고, 색인에 없는 id는 거부한다.
- `pass_readset_nothing_in_scope` — 빚진 카드가 없으면 읽을 것도 없다.
- `block_readset_reads_inside_the_mine` · `block_readset_reads_into_a_used_directory` · `block_readset_unwritable_directory` — 원천 안의 폴더(절대 · 상대 경로, 원천 루트, 파일 아래, 되는 곳에서는 symlink), 쓰던 폴더와 파일, 만들 수 없는 폴더(stack trace 없이 한 줄, exit 2)를 거부한다. 첫 케이스는 Windows의 짧은 경로 이름(8.3 이름)이 원천 안의 폴더를 통과시키던 결함을 잡았다. 경로를 native realpath로 맞추고, 그래도 철자가 다른 경로(UNC 관리 공유)는 장치 · 파일 id로 원천 루트와 비교해 고쳤다.
- `block_readset_stale_index` · `block_readset_truth_file_reindex_cannot_read` · `block_readset_owed_card_not_in_index` · `block_readset_card_line_larger_than_a_read` — 어긋난 색인, reindex로 풀 수 없는 파일(검사의 까닭을 그대로 전한다), 색인에 줄이 없는 빚진 카드, 읽기에 들어가지 않는 긴 줄을 거부한다.

실사용 원천(카드 2,617장, 범위 2,437장)에도 읽기 전용으로 돌렸다. 7무리 · 읽기 15번(139–289KB)이 나왔고, 범위 카드와 다른 카드의 짝 340만 쌍이 모두 약속대로 만났다.

**Known issues(이 릴리스가 새로 남기는 것만).**
- ~~init의 설문(런타임에 고정)이 아직 verify 강도를 묻고, conflicts 선택지를 옛 뜻으로 설명한다. 다음 릴리스에서 고친다.~~ — **0.10.1에서 해소.**
- 원천 전체가 범위인 실행은 읽기가 많다. 검증 기록이 거의 없는 실사용 원천(위의 2,437장)은 읽기 15번이고, 비용은 재지 않았다. 조각으로 나눠 읽은 시험이 214만이었으니 그보다 클 것으로 본다.
- review(문서 쪽)의 다관점 패널과 라운드는 그대로다. 문서 모드를 다시 맞출 때 정한다.

**콜드 검토.** 이 변경을 만들지 않은 리뷰어 하나가 diff를 읽고, 저장소 밖의 복제 원천에서 몇 가지를 실행해 보며 검토했다. blocking 2, should-fix 14, minor 10이 나왔고 모두 고쳤다. blocking 둘은 다음과 같다.
- **기록한 긴장이 출력에 닿지 않음:** 답과 문서는 verify.md를 감사층으로만 보아 `[record]` 줄을 읽지 않았다. 처방 ④로 고쳤다.
- **물었던 쌍을 잊음:** 미룬 충돌이나 "현재값 유지" 판정이 다음 실행에 같은 질문으로 다시 올라왔다. 열린 장부 항목과 지문에 묶인 판정 기록을 reader에게 넘기는 것으로 고쳤다.

should-fix에는 CLI와 맞지 않던 attest 줄, 순서가 거꾸로였던 attest와 판정, `deep`이 찾은 것이 판정에 갈 길, 300KB를 넘는 색인의 처리, decision loop 범위의 예외 목록, 스킬 스무 벌의 결정 안내에 남은 "애매한 tag", reviewers.md의 verify 부분, FORMATS · gather · README의 옛 렌즈 이름, plan의 경고 기준이 있었다.

**콜드 검토 둘째.** 큰 원천의 읽기(`readset`)는 첫 검토 뒤에 더했고, 그 부분만 다른 리뷰어 하나가 다시 검토했다. 저장소 밖 scratch 원천에서 카드 3,000장까지 돌려 보았다. blocking 0, should-fix 8, minor 12가 나왔고 모두 고쳤다. should-fix의 큰 것은 다음과 같다.
- **끝나지 않은 읽기의 카드도 attest됨:** 읽기 하나가 실패해도 닫을 때 범위 카드를 모두 attest했다. 무리 하나씩 끝내고 그때마다 attest하게 고쳤다. 실패한 읽기는 그 무리에서 실행을 멈추게 한다. 이 순서는 다른 도구(LLM Wiki)와 검증 방식을 비교한 대화에서 나온 제안이다. 끊긴 큰 실행이 처음부터 다시 읽지 않게 한다.
- **멈춘 실행이 판정한 쌍을 다시 물음:** 다시 돌리면 그 실행이 적은 판정 줄이 "이미 올라온 것"으로 넘어가지 않았다. 같은 회차로 이어서 돌리고, 판정 줄의 실행 번호로 넘기게 고쳤다.
- **시작 보고가 읽기 횟수를 모름:** `readset`은 ②에서야 돌았다. 실행 첫머리에 한 번 돌려 시작 보고에 적게 고쳤다.
- **회귀 검사가 깨진 결과도 통과시킴:** 위의 회귀 케이스 설명대로 강화했다.

나머지 should-fix는 문서 쪽이다(WORKFLOW §4의 옛 설계, "reader 하나 · judge 하나"라는 문장들, 나눠 읽는 원천에서 `deep`이 건너뛰어진다는 말, 통째 reader에게 얹는 새 자료의 크기). minor에는 위의 런타임 거부 다섯 가지, 합칠 때 다른 issue가 사라지던 일, UPGRADING의 범위 서술, 공개 문서에 든 사적 원천 카드의 인용이 있었다.

**검증.** 회귀 **689/689 PASS**(Windows 네이티브와 Linux 컨테이너, 둘 다 -j6), doccheck 통과, 공개 범위 파일의 릴리스 내용 검사 0건. golden은 `version.txt`(버전 행과 fingerprint 행)만 움직였다.

verify의 절차와 FORMATS 계약이 바뀌고, config 키 하나의 뜻이 바뀌고, 런타임 명령이 하나 늘어 minor다. 원천 이행은 없다. fingerprint는 `2b35cd1bd203` → `b84629f83e85`로 이동했다.

## 0.8.0

**WeaveDoc은 스스로를 "문서를 만드는 도구"로 서술했고, 실사용은 원천 쪽에 있었다.** 정체성은 말로는 두 번 바뀌었다. 07-07의 "진실의 원천 … 무모순"과 07-13의 "데이터 마인을 계속 갱신해 나가는 게 진짜 가치"다. 그런데 README · METHODOLOGY · WORKFLOW는 여전히 원천 구축 → 문서 작성 → 원천 갱신의 세 단계로 썼고, 스킬 아홉 개 중 넷이 문서 단계였으며, 질의에는 스킬이 없었다. 실사용 프로젝트 한 곳은 자료 113건과 카드 2,617장을 쌓는 동안 정식 문서를 하나도 만들지 않았다(2026-10-27 `validate`에서도 문서 0건). 그 원천은 창작 세션이 꺼내 쓰는 데에만 쓰였다. 같은 날의 감사에서 나온 문제도 대부분 정제를 독립된 목표로 세우지 않은 데서 나왔다. 그중 하나는 출력에서 원천으로 돌아오는 길이 없다는 것이었다. 사용자가 질문에 답하며 준 새 사실이 검증 기록 한 줄로만 남았고, 반대 내용의 카드는 정본 그대로였다.

**오너가 2026-10-27에 방향을 정했다.** WeaveDoc은 흩어진 문서를 엮어 하나의 원천으로 정제하고, 그 안의 모순과 빈칸을 찾아 사람의 판정으로 닫아 가는 도구다. 원천에서 꺼내는 모든 것은 출력이다. 같은 날 한 가지를 고쳤다. 무모순은 보증이 아니라 목표다("AI가 모든걸 다 잘 볼수는 없잖아"). 오너는 이 방향을 다섯 단계로 나눠 구현하기로 했고, 이번 판은 그 처음 둘이다. 정체성과 출력 계약을 문서로 세우는 일, 그리고 질의 응답 출력을 만드는 일이다.

**처방 ① — 정체성을 문서로 세운다.**
- **README:** 첫 줄에 소개 문구 "Weave your scattered documents into a single source of truth."를 두었다. 정제(gather · map · verify · gaps)를 본체로 세우고, 출력(질의 응답이 기본형, 문서가 확장형)을 그 위에 놓는 서술로 다시 썼다. 스킬 표에는 워크플로 열을 더했다. 이름은 WeaveDoc 그대로다.
- **METHODOLOGY:** "일관성 엔진" 서술을 "정제된 하나의 원천"으로 바꿨다. 약속은 "모순을 숨기지 않는다"다. 알려진 모순은 판정 전까지 충돌 장부에서 기다린다. 그동안 어느 쪽도 답이 되지 않고, 답은 양쪽을 보이며, 문서는 그 모순을 둔 채 확정되지 못한다. 모순이 발견되는 네 자리(정제 · 새 자료 · 답 · 문서)와 하나의 길(장부 → 판정), 방법론을 나누지 않는 이유도 적었다. 정합성(coherence)과 대응(correspondence)의 구분, 부여되는 진실, 충실성 게이트, 충돌 규칙, 출처 필드는 그대로다.
- **WORKFLOW:** 1장을 두 워크플로(정제 · 출력)와 되돌림으로, 2장을 열 스킬의 표로 다시 썼다. 3장 이후의 번호는 그대로다.
- **워크플로의 영어 이름은 refinement다.** 문서 단계 스킬 `weavedoc-refine`이 "refine"을 트리거로 받으므로, 정제를 refine이라 부르면 사용자가 그 낱말을 치는 순간 엉뚱한 스킬이 뜬다.
- **기존 스킬:** "단계가 닫힌다"던 문장(map과 verify의 mine-building 종료, refine의 mine-update 단계)을 고치고, 출력을 제안하는 자리마다 plan 옆에 ask를 두었다. init의 첫 문장은 "문서를 뽑는 원천"에서 "모든 출력을 꺼내는 원천"으로, review의 "The gate is the product"는 "게이트는 문서의 보증"으로 바꿨다. `status`의 `phase:` 표기(mine-building · document-writing)는 그대로이고, 정제 완료의 정의와 함께 다음 판에서 다룬다.

**처방 ② — FORMATS에 출력 계약 절.** 답 · 문서 · 다른 프로젝트의 조회 모두에 같은 여섯 규칙이다.
1. **근거:** 주장마다 카드를 인용한다. 카드 없는 사실은 말하지 않으며, 답에서 새로 계산한 값도 그런 사실이다. 계산값은 `derived` 카드로 있을 때만 그 라벨과 함께 싣고, 없으면 근거 카드를 인용한 뒤 map이 derived 카드로 기록하게 둔다.
2. **편들지 않기:** 충돌 장부에 남은 어긋남(아무도 판정하지 않았거나 사용자가 미룬 것)은 어느 한쪽으로 답하지 않는다.
3. **빈칸은 빈칸으로:** 세계 지식이나 추측으로 채우지 않고, 닫을 길을 제안한다.
4. **라벨:** `pull`이 찍는 라벨(as_of · 계산값 · 채택값 · 계획 단계)을 함께 싣는다.
5. **정제 상태 공개:** 검증이 아직 빚진 카드와 장부 항목이 겨눈 카드를 밝힌다.
6. **되돌림:** 출력하다 찾은 모순 · 새 사실 · 정정은 정제로 돌려보내고, 출력은 원천을 직접 고치지 않는다.

규칙 2는 출력마다 모양이 다르다. 답은 양쪽을 출처 · 원문 인용과 함께 보인다. 문서는 어느 쪽도 쓰지 않는다. write가 표시한 placeholder를 두고 판정을 묻는다(write 3단계). 문서의 문장은 곧 그 문서의 주장이라, 양쪽을 다 쓰면 사용자만 정할 수 있는 "둘 다 둔다"(분리)를 기계가 고른 셈이 되기 때문이다. 충실성 게이트는 이 가운데 규칙 1 · 2를 확정 전에 확인한다. `unsupported`가 규칙 1, `contradiction`이 규칙 2다. 나머지 규칙은 쓰는 쪽이 지키고, 아직 어느 게이트도 확인하지 않는다. 답은 자료 이름을 말로 쓰고 카드 id를 뒤에 붙여 인용한다.

**처방 ③ — 용어 한 줄.** FORMATS *Layout*에 "한국어로 mine은 **원천**"이라는 줄을 두었다. 광산이나 사실 광산은 쓰지 않는다. 스킬과 FORMATS에는 "광산"이 원래 한 번도 없었고, 에이전트가 "mine"을 그때그때 옮겨 온 것이었다. 영어 내부 용어(`mine.lock`, mine root)와 지난 CHANGELOG 절은 그대로이고, UPGRADING.md의 한국어 본문은 원천으로 바꿨다.

**처방 ④ — `weavedoc-ask`, 열째 스킬(두 벌, byte-identical).** 질문을 받아 `pull`로 찾고, 카드 파일을 읽고(claim 줄이 아니라 봉인된 본문으로), `status --open`과 `scope --json`을 한 번씩 읽어 충돌과 미검증 카드를 확인한 뒤 출력 계약대로 답한다. 원천에는 아무것도 쓰지 않는다.
- **양쪽의 원문:** `status --open`과 `conflict list`는 주장과 출처만 찍는다. 그래서 각 쪽의 인용문은 장부 항목(`.weavedoc-state/conflicts.json`의 후보 `location` · `quote`)과 대상 카드에서 읽고, 인용문이 없는 후보는 그 자료의 `converted.md`에서 읽는다. 충돌 장부는 감사층이 아니라 현재 상태다.
- **답의 보고:** step report를 그대로 쓴다. 쓰는 것이 없으므로 `Result` 칸이 답 자체이고, step report 표의 `Result` 칸에도 그 예외를 적었다. `Open`은 이 질문에서 원천이 정하지 못한 것, `Your turn`은 사용자를 기다리는 되돌림이다.
- **되돌림 셋:**
  - **카드끼리의 모순:** map에 넘겨 장부에 기록한다. 기록은 탐지라서 기계의 몫이고, 판정은 사용자에게 한 건씩 묻는다. 보고를 마친 뒤에 넘긴다.
  - **사용자가 말한 새 사실이나 정정:** 사용자가 선언할 때만 gather와 map으로 들어간다. gather는 명시적 요청에만 움직이므로(2026-08-28 판정) ask는 한 번 이름을 대고 기다린다.
  - **빈칸:** 사용자가 답을 알면 gather로 넣을 수 있다. 원천이 스스로 암시하는 빈칸(미정 · 정의 없는 이름 · 모자라는 개수 · 한 곳만 빠진 속성)이면 gaps에 등록할 수 있다. 둘 다 아니면 없다고 말하고 그친다. gaps는 원천이 암시하는 구멍만 올리기 때문이다.
- **권한 행:** 레벨은 답의 문면만 바꾼다. strict는 카드 본문을 그대로 인용하고, standard는 기계의 문장에 인용을 달고, delegated는 자유롭게 쓰되 인용은 같다. 두 hand-off는 세 레벨에서 같다.
- **write gate:** ask는 원천 경로를 하나도 갖지 않는다. 런타임의 `activate`가 `weavedoc-ask`를 받으므로 Codex에서도 lease가 ask로 바뀐다. 답하는 동안 gate가 지키는 경로(카드 · 자료 · 문서 · 장부 파일)에 쓰려 하면 막히고, 거절 문구가 그 경로의 주인 스킬을 댄다. `inbox/`는 gate가 원래 지키지 않는 경로라 여기서도 막히지 않는다.

**처방 ⑤ — 소비자 포인터.** 다른 폴더의 원천을 읽는 프로젝트가 CLAUDE.md · AGENTS.md에 두는 블록이다(`.weavedoc/templates/consumer-block.md`, `{MINE}` 자리에 원천의 절대 경로). 원천의 경로, 그 원천의 READ.md를 먼저 읽으라는 말, `--root`를 넣은 `pull` 줄, 원본은 감사층이라는 말, 여기서 그 원천에 쓰지 말라는 말만 싣는다.
- **경로는 OS의 형식으로 쓴다.** Windows에서는 `D:/work/mine`처럼 쓴다. MSYS 형식 `/d/work/mine`은 PowerShell에서 node가 열지 못한다.
- **marker는 원천 블록과 다르다**(`<!-- weavedoc:consumer:begin -->`). 그 프로젝트가 원천이기도 하면 `validate`가 같은 marker의 블록을 claude-block.md와 비교해 `CLAUDE-BLOCK-STALE`을 내기 때문이다.
- **`--root`가 필요한 이유:** 런타임은 작업 폴더에서 위로 올라가며 처음 만나는 원천을 연다. 원천을 못 찾을 때만 자기 원천으로 돌아간다. 그래서 읽는 프로젝트가 원천이거나 원천 안에 있으면, 플래그 없이는 그쪽 원천이 답한다.
- **ask가 요청을 받으면 심는다.** 원천이 옮겨진 뒤 다시 심을 때는 옛 경로를 적은 블록을 바꿔 끼운다. READ.md에는 다른 프로젝트에서의 원천 위치와, "답은 출력이고 출력 계약을 따른다"는 규칙 7을 더했다. 런타임 변경은 필요 없었다.

**doccheck 20.** 출력 계약 절과 여섯 규칙의 이름, ask의 계약 문장 넷(출력 계약 · `Result`가 답 · 원천에 쓰지 않음 · 소비자 템플릿), READ.md의 출력 계약 포인터, 용어 줄을 고정했다. 소비자 템플릿의 marker · READ.md · `--root`도 고정했다. "광산"은 CHANGELOG와 FORMATS의 용어 줄을 뺀 출시 문서와 스킬에서 0건이어야 한다. 일부러 하나씩 깨뜨려 모두 잡히는 것을 확인했다. 스킬 수 검사는 9에서 10이 됐고, 검사 메시지의 "nine"은 개수 없는 표현으로 바꿨다(그때 잰 기록을 적은 주석의 "nine"은 그대로다).

**회귀 케이스 셋.**
- `acct_activate_accepts_the_ask_skill` — 0.7.13 런타임에서는 실패한다.
- `acct_hook_ask_lease_owns_no_mine_path` — map lease로 열리던 카드 쓰기가 lease가 ask로 바뀐 뒤 막힌다. 원천 경로 여섯 곳(카드 · 자료 · 문서 · `questions.md` · `gaps.md` · `catalog.md`)도 모두 막힌다.
- `acct_consumer_pointer_lookup_reaches_the_named_mine` — 템플릿의 조회 줄을 그대로 실행한다. 원천이 없는 프로젝트와 자기 원천이 있는 프로젝트 양쪽에서 지정한 원천이 답한다. `--root`를 빼면 자기 원천이 있는 쪽에서는 그 원천이 답한다는 대조도 둔다.

**콜드 검토.** 이 변경을 만들지 않은 리뷰어 하나가 저장소 밖의 복제 원천에서 실행해 보며 검토했다. blocking은 없었고 should-fix 6건, minor 11건이 나왔으며 모두 고쳤다. 앞의 여섯은 다음과 같다.
- **규칙 2와 문서 단계의 충돌:** "모든 출력이 양쪽을 보인다"고 적었다. 그대로 쓴 초안은 게이트의 A0에 막힌다.
- **`--root`의 이유를 거꾸로 적음:** 네 곳이 그랬고, 실제 위험(읽는 쪽이 원천일 때)은 빠져 있었다.
- **gaps 계약 밖의 빈칸 등록 제안:** 원천이 암시하지 않는 빈칸은 gaps가 받지 않는다.
- **반대쪽 인용문을 얻을 길이 없음:** ask가 장부를 읽지 말라는 문장과 원문을 실으라는 문장을 함께 갖고 있었다.
- **"refine"의 두 뜻:** 정제 워크플로와 문서 단계 스킬이 같은 낱말을 썼다.
- **이 절의 주술 호응:** "실사용 원천 한 곳은 … 문서를 만들지 않았고"라고 적었다.

나머지 열하나는 되돌림의 순서, 경로 형식, 다시 심을 때의 블록 중복, `pull --root` 어순, gate가 막는 범위, 회귀 케이스 설명, "광산" 검사 범위, step report 표의 예외 표시, 이 절의 번역투, `[RETRACTED SOURCE]` 처리, 그리고 보증처럼 읽히던 문구 넷(METHODOLOGY 첫 장, WORKFLOW의 성장 루프, FORMATS의 final 항목, review의 "the gate is the product")이었다.

**두 번째 검토.** Codex가 설계 의도와의 일치를 전체로 검토했다. 구현자가 정한 판단 여덟 개는 모두 맞다고 봤고, 다음 셋을 고쳤다.
- **즉석 계산값의 예외:** 답에서 계산한 값을 라벨만 붙여 싣게 했었다. 설계의 "카드 없는 사실은 말하지 않는다"보다 넓고, 계산값은 `derived` 카드로만 존재한다는 map의 규칙과도 어긋났다.
- **선행조건:** 질문에 필요한 선행조건(카드 · 색인)이 소비자 포인터 설치까지 막았다.
- **게이트의 범위:** 게이트가 출력 계약 전체를 확인한다고 적었다. 실제로 확인하는 것은 규칙 1 · 2와 completeness다.

**검증.** 회귀 **670/670 PASS**(Windows 네이티브와 Linux 컨테이너, 둘 다 -j6), doccheck 통과. golden은 `version.txt`(버전 행과 fingerprint 행)만 움직였다.

새 스킬과 템플릿이 생겨 minor다. 원천 · schema · 포인터 블록 · hook 템플릿은 그대로이고 이행은 없다. 런타임이 바뀌어(`activate`의 스킬 목록, gate 주석) fingerprint는 `fba353461704` → `2b35cd1bd203`로 이동했다.

## 0.7.14

**Human queue 항목을 닫는 단어가 계약에 적혀 있지 않아, 끝난 항목이 영원히 대기로 남았다(ISSUE-11).** `weavedoc status`는 상태 단어가 `open`이면 대기, `ruled`면 종결로 보고, 그 밖의 단어는 다시 태그해야 할 untagged 항목으로 센다. 다루지 않는 상태는 닫힌 상태가 아니기 때문이다. 그런데 실사용 광산에서는 사람과 에이전트가 `- [resolved] …`, `- [done] …`처럼 계약에 없는 종결 단어를 썼고, 이런 항목은 내용상 끝났는데도 대기 1건으로 계속 남았다. 같은 줄을 `validate`는 아무 말 없이 통과시켜서, 한 항목에 두 명령의 답이 달랐고 무엇으로 고치면 되는지는 어디에도 없었다. Hammoc 2.0 출시 리뷰에서 찾았다.

**처방 ① — 계약에 종결 단어를 적었다.** FORMATS의 Human queue `state` 항목에 상태 단어는 정확히 둘이고, 항목을 닫는 단어는 `ruled` 하나라고 적었다. `ruled`는 사용자의 판정이고 그 발화를 줄에 함께 남긴다. schema의 `humanqueue.enum.state` 주석과 `review.md` 템플릿의 Human queue 설명도 같은 말을 한다. 값(`open|ruled`)은 그대로다.

**처방 ② — 별칭으로 읽지 않고, 두 명령이 같은 말로 지적한다.**
- **`validate`**: 상태 칸에 schema가 선언하지 않은 단어가 든 항목을 `HQ-STATE`로 거부한다. 심각도는 같은 종류의 위반, 곧 `[open]` 항목의 ownership 칸에 계약 밖 단어가 든 경우(`HQ-UNTAGGED`)와 같다. 메시지는 `[ruled]`가 유일한 종결 단어이고 사용자가 판정한 곳에만 쓴다는 것, 아무도 판정하지 않은 항목은 아직 대기이니 `[open] [user-only|recommended|machine]`로 바꾸라는 것을 함께 말한다.
- **`status`**: 그런 항목은 계속 untagged 대기로 센다. 요약 줄은 그중 몇 건이 선언되지 않은 상태 단어인지와 validate가 그것들을 거부한다는 것을 따로 밝히고(`· 2 with an undeclared state word (validate rejects these)`), 다시 태그하는 법에 종결 단어를 적는다. `--open` 목록은 그 항목에 `(untagged — undeclared state word, validate rejects it)`를 단다.
- 두 명령은 공유 파서가 매긴 같은 칸 상태(`unknown`)를 고르므로 같은 항목을 같은 말로 부른다.
- 상태 태그가 아예 없는 옛 항목, 빈 `[ ]`, 템플릿 그대로인 칸은 단어가 없으므로 지금처럼 `status`만 보여 주고 `validate`는 실패시키지 않는다.

**택하지 않은 길.** `resolved` · `done`을 `ruled`의 별칭으로 계약에 올리는 길이다. 그러면 기계가 쓴 "resolved"가 사용자 판정으로만 닫히는 항목을 닫는다. 항목은 사용자 판정으로만 대기열을 떠난다는 FORMATS의 규칙과 맞지 않는다.

**업그레이드 영향.** 상태 칸에 계약 밖 단어를 쓴 광산은 번들을 바꾼 뒤 `validate`가 `HQ-STATE`로 실패하고, 전체 검증을 거치는 `consecrate` · `retag`도 그 줄을 고칠 때까지 멈춘다. 고치는 법은 UPGRADING.md에 적었다.

회귀 케이스 넷을 더했다. 앞의 셋은 0.7.13 런타임에서 실패한다.
- `block_hq_undeclared_state_word` — `truths/verify.md`의 `[resolved]` · `[done]`
- `block_hq_undeclared_state_word_in_review` — 문서 쪽 `review.md`의 Human queue
- `acct_hq_undeclared_state_status_agrees_with_validate` — `status`가 센 수가 `validate`의 `HQ-STATE` 수와 같고, 옛 항목과 빈 체크박스는 거부하지 않음
- `block_hq_fenced_undeclared_state_does_not_block` — 코드 펜스 안의 예시는 항목이 아님

게이트의 zone 규칙을 재는 기존 케이스 셋(`block_gate_findings_bracketed_mention` · `pass_gate_findings_unbracketed_mention` · `pass_gate_korean_word_outside`)은 이제 줄을 파일 끝이 아니라 `# Findings` 아래에 둔다. 픽스처 `review.md`의 마지막 절이 `# Human queue`라서, 파일 끝에 붙인 `[critical]` · `[모순]`은 그 대기열의 상태 칸이 된다. `status`는 0.7.13에서도 그 줄을 untagged 대기로 보여 주었고, 이제 `validate`도 `HQ-STATE`로 같은 판정을 한다. 세 케이스가 재는 zone 규칙은 그대로다.

0.7.14는 v0.7.13에서 갈라진 `maint/0.7` 브랜치에서 나온 수정 전용 릴리스다. 같은 수정이 0.8.0에도 들어간다.

계약이 처음부터 허락하지 않던 단어를 이제 지적하는 결함 수정이고 광산과 schema 형식은 그대로이므로 patch다(schema는 주석만 바뀌었다). 런타임과 schema가 바뀌어 fingerprint는 `a8d6d1d430b1` → `fba353461704`로 이동했다.

## 0.7.13

**질문과 보고가 한 문단으로 왔고, 질문의 내용은 사용자에게 닿지 않을 수 있었다.** 실사용 광산 한 곳에서 판정 질문 17건(2026-09-23 ~ 10-21)을 재 보니, 300자가 넘는 10건이 모두 줄바꿈 없는 한 문단이었다. 진행 표시, 양쪽 값과 인용, id가 한 줄에 이어졌다. 형제 프로젝트 GroveSpec은 같은 꼴을 재고 v0.26.1에서 모든 산출물과 메시지에 하나의 배치 규칙을 두었다. 그 규칙은 v0.25.1의 "질문 칸이 결정을 싣는다"를 전제로 한다. 도구 호출 직전에 쓴 본문은 접힌 thinking 블록으로만 기록될 수 있고, 에이전트는 안에서 그것을 알 수 없다(GroveSpec 실측, 2026-10-23). 같은 광산에서도 판정 질문 하나의 근거였던 비교 결과가 질문 직전의 thinking 블록에만 남았다(2026-10-20). 그런데 WeaveDoc은 0.7.10부터 그 반대, 곧 "내용은 본문에, 질문 도구에는 짧은 질문과 라벨만"이었다.

**처방 ① — FORMATS에 *Layout* 절.** 스킬이 광산에 쓰는 글과 사람에게 하는 모든 말(단계 보고 · 질문 · 확인 · 중간 말)에 배치 규칙 하나를 둔다.
- 점마다 섹션을 연다(제목, 또는 굵은 라벨).
- 제 설명이 붙은 같은 종류 셋 이상은 목록으로 쓴다. 맨 이름은 ` · `로 한 줄에 둘 수 있다.
- 같은 속성으로 견주는 것은 표로 쓴다(4열 이하, 폰 폭). 인용은 칸에 넣지 않고 각자의 라벨 아래에 둔다.
- 굵게는 라벨 말고 결정 · 추천 · 판정에만 쓴다.
- 문단은 한 점, 네 문장까지. 일반 마크다운만 쓴다.

**처방 ② — 파서가 읽는 모양은 그대로 두고 배치가 비켜 간다.** 장부 항목은 모두 런타임으로 재서 적었다.
- **장부 항목은 태그가 여는 bullet 줄이다.** 표 행으로 쓰면 어느 장부도 읽지 않는다. 충실성 위반 · Human queue 항목 · 질문을 표로 쓰면 모든 집계에서 빠지고, 게이트는 final.md가 있어도 통과한다. 태그 앞에 라벨을 달면 Human queue 항목은 untagged, 질문은 상태 없음, 빈칸은 종류 없음으로 읽힌다.
- **`review.md`의 `# Fidelity violations`에는 항목만 쓴다.** 게이트는 대괄호로 위반을 센다. 대괄호 없는 라벨 줄이나 표 행은 세지 않고, 라벨이나 상세 줄의 링크 · `[t001]`은 위반 한 건으로 더 센다.
- **`gaps.md`는 바로 아래 들여쓴 줄로만 항목을 잇는다.** 이어 쓰기 전의 빈 줄, `# Open`이나 `# Accepted` 안의 라벨 줄 · 하위 헤더는 `completeness: required`에서 `COMP-MALFORMED`로 막히고, 어느 설정에서든 `status --open`이 그 줄에서 목록을 멈춘다. 항목 사이의 빈 줄과 주석은 괜찮다.
- **고정 헤더 안의 새 부분은 굵은 라벨 줄로 쓴다.** 대상은 `review.md`의 네 절, `gaps.md`의 두 절, `truths/verify.md`의 세 절, `coverage.md`, changelog 블록이다. 게이트와 `gaps.md`에는 그것도 쓰지 않는다. `plan.md`의 헤더는 곧 문서의 절이므로, 절이 아닌 것은 헤더로 쓰지 않는다.
- **검사가 읽는 id는 하나씩 맨 글자로 쓴다.** `coverage.md`의 진실 id는 범위(`t240–t280`)로 쓰면 `validate`가 빠진 id를 찾지 못하고, `## legacy` 항목의 id를 backtick으로 감싸면 `census`가 면제를 적용하지 않는다.
- **남의 글은 제 배치를 지킨다.** 자료의 `converted.md`(원본의 거울), 진실의 본문(축자 인용), 문서의 `draft`/`final`(plan이 정한 구조 · 형식 · 어조)이 그렇다. *Layout*은 WeaveDoc 자신의 글에 적용되고, 사용자의 문서에는 적용되지 않는다.

**처방 ③ — 질문의 내용은 질문 칸에 (0.7.10을 뒤집음).** decision loop의 규칙을 바꿨다. 무엇을 정하는지, 양쪽 값과 인용, 선택지마다의 결과, `(추천)`과 그 이유, 확인받는 목록까지 도구의 질문 칸 자체에 쓰고, 선택지에는 짧은 라벨만 단다. 선택지 설명 · `preview` 칸이 안 보일 수 있다는 0.7.10의 근거는 여전히 맞지만, 질문 칸에는 해당하지 않는다. 스킬이 루프 밖에서 도구로 묻는 질문도 같다. gather의 원본 승인, plan의 질문과 구조 승인, verify의 변경 확인, refine의 확정 전 동의가 그렇고, verify · plan · gather의 해당 단계에 한 줄씩 적었다. init 인터뷰는 런타임이 찍은 고정 payload를 그대로 넘기므로 예외다. Claude 형태는 선택지의 뜻을 설명 칸에 두고(Claude Code와 Hammoc 모두 그린다), Codex 형태는 질문 안에 목록으로 둔다. init의 "Explain before you ask"는 덧붙이는 설명일 뿐이며, 답이 기대는 내용은 거기에 두지 않는다고 적었다.

**처방 ④ — 질문과 보고의 배치.**
- **질문:** 진행 표시와 쟁점을 굵게 첫 줄에 쓴다. 양쪽 값과 인용은 각자의 라벨 아래, 선택지는 목록, 추천은 마지막, id는 맨 끝에 둔다. decision loop에 채운 질문 예시를 두었다.
- **보고:** 항목마다 `-` 줄을 쓰고, 항목이 셋 이상인 칸은 한 줄 요지를 먼저 쓴다. 채운 마무리 보고 예시를 고쳐 썼다. 충돌 두 건을 한 항목에 이어 쓰고, 자료를 id로만 부르던 예시였다.
- **스킬:** 아홉 스킬(두 벌, byte-identical)의 Decisions 안내와 단계 보고 안내 문구를 맞췄다.

**처방 ⑤ — init의 Codex 인터뷰 제목.** 질문을 굵게 쓰고, 선택지 목록 앞에 **선택지** 라벨을 달고, 선택지 이름을 굵게 썼다. GroveSpec v0.26.1과 같은 모양이다. Claude 형태는 바뀌지 않았다. 회귀 케이스 `acct_codex_interview_matches_request_user_input_async_and_schema`가 새 제목을 기대한다.

**doccheck 10 · 18에 고정 문장 넷을 더했다.** `## Layout` 절, "The question carries the item", "Lay the ask out", 그리고 Decisions 안내의 "question carries all of it"이다. 0.7.10의 규칙을 뒤집은 문장은 나중 편집이 조용히 되돌리기 가장 쉽기 때문이다.

**콜드 검토.** 이 변경을 만들지 않은 리뷰어 하나가 복제 광산에서 실행해 보며 검토했다. 파서와 부딪히는 자리 넷(장부 속 표 · 게이트 안의 라벨과 대괄호 · `gaps.md` 항목 안의 빈 줄 · `coverage.md`의 id 범위와 backtick), 규칙끼리 어긋난 자리 둘(init 예외의 서술 · 보고의 요지 규칙과 예시), 옛 문구 둘을 찾았다. 모두 고쳤다. 리뷰어가 실행으로 찾은 동작은 따로 다시 재서 확인한 뒤 예외 목록에 적었다. 앞의 넷은 새 규칙을 따르면 막히거나 잘못 통과하는 자리였다.

**아직 재지 않은 것.** 질문 칸은 이제 verify의 전체 변경 목록과 gather의 비준 초안까지 싣는다. Hammoc 질문 카드는 질문 높이를 제한하지 않는다. 다만 형제 프로젝트에서 실제로 쓰인 질문은 10월 23일 이후 가장 긴 것이 1,189자였고, 50줄이 넘는 질문이 각 호스트에서 어떻게 보이는지는 아직 재지 않았다.

문구와 init의 Codex 인터뷰 문자열만 바뀌므로 patch다. 광산 · schema · Claude 형태는 그대로이고 이행은 없다. 런타임 파일이 바뀌어 fingerprint는 `7146ce115827` → `a8d6d1d430b1`로 이동했다.

## 0.7.12

**진실이 0개인 광산에서 `validate`와 `reindex`가 서로를 가리키며 막혔다.** `validate`는 `truths/`가 있으면 진실 파일 수와 상관없이 `truths/index.md`·`tree.md`가 없을 때 `IDX-MISSING`으로 실패하고 `reindex`를 안내한다. 그런데 `reindex`는 진실 파일이 0개면 `no truths to index`를 출력하고 아무것도 쓰지 않은 채 rc 0으로 끝났다. Codex에서 init을 실측한 결과(2026-10-11), 새 광산의 `validate`가 실패했고 안내대로 `reindex`를 돌려도 다시 실패했다. 에이전트는 결국 두 파일을 손으로 써서 통과시켰다. "`reindex`만 쓴다"는 규칙을 어긴 것이다. 같은 원인으로, 마지막 진실 파일을 지우면 색인에 남은 그 항목 때문에 `IDX-SYNC`가 계속 났고 `reindex`로도 풀리지 않았다.

**처방 ① — `reindex`는 진실이 0개여도 두 파일을 쓴다.** 제목만 있는 빈 색인이다. 같은 생성 경로가 0개를 받아 쓰므로 `--check`도 같은 기준으로 drift를 판정한다. `truths/` 디렉터리 자체가 없을 때만 예전처럼 아무것도 쓰지 않는다.

**처방 ② — init은 마지막에 `reindex`, 그다음 `validate`.** weavedoc-init SKILL.md(두 벌, byte-identical) §3에 단계를 더했고, 두 파일은 생성물이니 손으로 쓰지 말라는 문장을 함께 적었다.

`validate`가 진실 0개일 때 `IDX-MISSING`을 면제하는 대안은 두 번째 경로(지운 진실이 색인에 남는 경우)를 닫지 못해 택하지 않았다. 회귀 케이스 `acct_reindex_empty_mine_writes_both_views`(빈 광산에서 `reindex` → `--check`·`validate` 통과)와 `acct_reindex_last_truth_deleted_clears_index`(마지막 진실을 지운 뒤 `reindex` → `validate` 통과, 색인에 지운 id가 남지 않음)를 더했다. 둘 다 0.7.11 런타임에서는 실패한다.

버그 수정이고 광산·schema 형식은 그대로이므로 patch다. 런타임이 바뀌었으므로 fingerprint는 `c0116113ab5b` → `7146ce115827`로 이동했다.

## 0.7.11

**init의 Codex 인터뷰가 Codex 기본 모드에서 뜨지 않는 형식이었다.** `weavedoc interview codex`는 Q2·Q3를 `request_user_input` 스키마(`id`·`question`·`header`·`options[{label, description}]`, 첫 선택지 라벨에 ` (Recommended)`)로, 한글을 모두 `\uXXXX`로 이스케이프한 ASCII로 출력했다. 형제 프로젝트 GroveSpec의 실측(codex-cli 0.159.3)이 두 결함을 보였다. Codex 기본 모드는 `request_user_input`을 거부하는데("request_user_input is unavailable in Default mode"), init은 파일을 쓰므로 Plan 모드에서 돌지 않는다. 또 Codex는 명령 출력을 JSON 문자열로 감싸 보여 주므로 이스케이프가 이중으로 보인다. 같은 모양의 payload로 4번 돌린 중 3번은 본 질문 전에 시험 질문을 보냈고, 1번은 제목 앞에 탭이 끼었다. 문구 보강으로는 닫히지 않았다. WeaveDoc의 payload는 GroveSpec이 고치기 전과 같은 모양이었다.

**처방 ① — `request_user_input_async` 스키마로.** Codex 형태는 질문마다 `{title, options: [문자열]}`이다. 이 도구에는 선택지 설명 칸이 없으므로 설명은 `title` 안의 `- <라벨>: <설명>` 목록으로 옮겼고, `(추천)` 표시도 거기 남는다. 라벨은 config 값 그대로이고 Claude 형태와 바이트까지 같다. ` (Recommended)` 접미사를 떼라는 규칙이 없어져, 답을 config에 쓰는 규칙이 두 하네스에서 하나가 됐다. 답은 호출 결과가 아니라 다음 사용자 메시지로 오므로, 배열 하나를 묻고 턴을 끝낸 뒤 다음 배열을 묻는다.

**처방 ② — Codex 형태는 UTF-8 그대로.** 이스케이프하지 않는다. Claude 형태는 지금처럼 전부 ASCII이고, 주석 줄은 두 형태 모두 ASCII다. Windows 실측: `powershell.exe -Command`로 홀로 실행한 출력은 node가 직접 쓴 바이트와 같았다. 다만 PowerShell cmdlet으로 파이프하면(`| Out-String` 등) 콘솔 코드 페이지로 다시 디코딩해 한글이 깨지므로, 스킬에 "명령을 홀로 실행한다"는 문장을 더했다.

**함께 맞춘 곳.** weavedoc-init SKILL.md(두 벌, byte-identical), README의 `interview` 항목, WORKFLOW의 `interview` 서술. 회귀 케이스는 `acct_codex_interview_matches_request_user_input_async_and_schema`로 이름을 바꿨다. Codex 형태가 디코딩한 Claude 형태를 그대로 옮긴 것인지(제목 = 질문 + 선택지 목록, 선택지 = Claude 라벨), payload에 이스케이프가 남지 않았는지, 라벨이 schema와 양방향으로 맞는지를 본다. 쓰이지 않게 된 질문 `id` 필드는 런타임에서 지웠다.

버그 수정이고 광산·schema·Claude 형태는 그대로이므로 patch다. 런타임이 바뀌었으므로 fingerprint는 `dd5e5db2bfac` → `c0116113ab5b`로 이동했다.

## 0.7.10

**단계 보고의 칸 경계가 약했고, 질문의 내용이 놓일 자리가 정해져 있지 않았다.** 0.7.5에서 마무리 보고의 네 칸을 굵은 라벨 블록으로 나눴지만, 굵은 라벨은 본문과 글자 크기가 같아 칸 경계가 약하고 앵커 줄도 본문에 묻혔다. decision loop는 질문 도구로 물으라고만 하고 항목의 내용을 **어디에** 쓰는지 정하지 않아, 쟁점·양쪽 값·추천 이유를 도구의 선택지 `preview`나 설명 칸에 넣을 수 있었다. 형제 프로젝트 GroveSpec의 실측(2026-10-11): 승인 대상 목록을 `AskUserQuestion` 선택지의 `preview` 칸에 넣었는데 Hammoc은 그 칸을 그리지 않아, 사용자가 목록을 찾지 못했고 승인을 세 번 물어야 했다. Codex의 질문 도구에는 선택지 설명 칸이 아예 없다.

**처방 ① — 단계 보고를 markdown 헤더로.** 앵커는 `## [weavedoc-<verb> <target>] starting` / `done — …` / `stopped — …` 헤더이고, 네 칸은 `### Result` · `### Open` · `### Your turn` · `### Next` 헤더다. 칸 안의 규칙(항목마다 `-` 줄, 같은 종류면 작은 표, 한 문단으로 접지 않기, 빈 칸도 문장으로, 라벨은 영어 고정, Offer don't direct, 합니다체)은 그대로다. FORMATS에 채운 마무리 보고 예시 하나를 더했다. 아홉 스킬(두 벌)의 요약 문구도 헤더 형식으로 맞췄다. GroveSpec v0.20.1과 같은 모양이라, 두 도구를 오가도 같은 자리에서 같은 정보를 찾는다.

**처방 ② — 질문의 내용은 메시지 본문에.** decision loop에 규칙 하나를 더했다. 질문 도구로 물을 때도 무엇을 정하는지, 각 쪽 값과 인용, 선택지별 결과, `(추천)`과 그 이유는 호출 전에 메시지 본문에 쓰고, 도구에는 질문과 짧은 선택지 이름만 둔다. 결정 전체에 걸린 내용을 한 선택지의 칸에 넣지 않는다. 루프 밖인 verify의 델타 확인도 목록을 본문에 렌더링한다는 점을 같은 규칙에 적었다.

**처방 ③ — Codex 질문 도구 이름.** decision loop가 적던 `request_user_input`은 Codex 기본 모드에서 거부된다(GroveSpec v0.20.0 실측, codex-cli 0.159.3). `request_user_input_async`로 고치고, 답이 다음 사용자 메시지로 오므로 묻고 턴을 끝낸다고 적었다. init의 Codex 인터뷰 payload도 같은 이유로 확인했는데, 런타임이 `request_user_input` 스키마와 ASCII 이스케이프로 출력하고 있어 문구만으로는 맞출 수 없다. 출력 형식을 바꾸는 일이라 이번 범위에서 빼고 따로 다룬다.

문구만 바뀌므로 patch다. 런타임은 그대로이고 fingerprint도 움직이지 않는다.

## 0.7.9

**고정 브리지가 공개 저장소에 없는 커밋을 가리켰다.** 2026-10-08에 저장소를 둘로 나눴다. 개발 이력 전체는 비공개 저장소로 옮겼고, 공개 저장소(`starsh2001/weavedoc`)는 출시본 하나에 스냅샷 커밋 하나인 새 이력이 됐다. 그래서 같은 출시본이 양쪽에서 다른 해시를 갖는다. 그런데 런타임과 문서는 브리지를 개발 이력의 해시(v0.6.14 `924e97e`, v0.5.21 `0257167`)로 안내하고 있었다. 실측: 공개 저장소를 새로 clone하면 두 커밋 모두 `git cat-file`이 거절하고, 공개 스냅샷 `ccdd8f8`·`a1c3687`은 있다. 낡은 광산을 가진 사용자는 안내받은 체크아웃에 닿을 수 없었다.

**처방 ① — 공개 스냅샷으로 다시 고정.** `V1_BRIDGE`는 v0.5.21 `a1c3687`, `V2_BRIDGE`는 v0.6.14 `ccdd8f8`이다. 공개 저장소의 같은 이름 태그가 이 커밋을 가리킨다. doccheck 15의 명단 9곳(런타임 모듈 다섯의 안내 문구와 주석, `schema`, `FORMATS.md`, `UPGRADING.md`, `README.md`)과 회귀 케이스 3건의 기대 해시를 함께 옮겼다. 두 스냅샷은 원래 커밋과 주석 속 이름만 다르고 이주기 코드는 같다(`git diff` 실측: `bin/`의 차이는 v0.6.14가 4줄, v0.5.21이 2줄이고 모두 주석). `artifact-contracts.mjs`와 doccheck 15에는 해시가 공개 저장소의 것인 이유를 적었다. 이 저장소의 `git log`에서 해시를 베끼면 같은 결함이 돌아오기 때문이다. `UPGRADING.md`는 공개 저장소 주소를 적고, 0.7.8까지 안내되던 옛 해시가 공개 저장소에 없다는 것도 적는다.

**처방 ② — 공개 저장소에는 내보내기로만 올린다.** 개발 커밋과 태그는 비공개 저장소에만 둔다. 공개 저장소에는 비공개 저장소의 내보내기 스크립트가 출시 커밋을 공개 범위로 걸러, 스냅샷 커밋 1개와 태그를 공개 main 위에 fast-forward로 올린다(강제 push는 하지 않는다). 공개 범위는 분리 때 공개 스냅샷을 모두 만든 감사 분류 그대로다. 계획 문서, `docs/`, `tests/baseline`의 QA 실행 기록이 빠지고, 규칙이 이름 붙이지 않은 경로는 비공개다. 올리기 전에 내용 검사가 하나라도 걸리면 멈춘다(이 기계의 계정과 홈 경로, 옆 프로젝트 경로, 비공개 이름, 비밀값 형태). 실측: 0.7.8 커밋으로 dry run을 돌리면 공개 v0.7.8 스냅샷과 다른 파일이 아래 ③의 다섯 개뿐이고(추가·삭제 0), 검사는 그 다섯 파일의 비공개 이름 46줄에서 멈췄다.

**처방 ③ — 소스에 남은 비공개 이름.** 공개 스냅샷은 비공개 프로젝트 이름을 가명 "Echo"로 바꿔 만들었는데, 소스에는 원래 이름이 남아 있었다. CHANGELOG(과거 절 포함) 37곳, `UPGRADING.md` 2곳, `tests/doccheck.sh` 1곳, `tests/regress.sh` 5곳이다. 같은 규칙으로 바꿨더니 네 파일 모두 공개 v0.7.8 스냅샷과 바이트까지 같아졌다. 이제 다음 스냅샷의 변경분은 이번 출시 내용뿐이다. `tests/diff-parity-gen.mjs`에는 개발 기계에 있는 실제 광산의 경로가 박혀 있었다. 가명으로 바꾸면 그 분기는 어디서도 돌지 않으므로, 대신 `WD_DP_MINE=<광산 루트>`로 광산을 지명하게 했다. 지명하지 않으면 무작위 쌍만 비교한다.

**처방 ④ — 비공개 저장소의 CI.** 비공개 저장소도 Actions가 켜져 있다. 그래서 태그를 올리면 Windows·macOS 잡(비공개 저장소에서는 사용 시간이 2배·10배로 계산된다)과 릴리스 잡이 그쪽에서도 돌 수 있었다. 아무도 볼 수 없는 저장소에 릴리스를 게시하면서. 세 잡(`regression-full`, `powershell-smoke`, `release`)에 `github.repository == 'starsh2001/weavedoc'` 조건을 붙였다. 비공개 저장소에서는 Ubuntu 잡(lint, regression-linux, manifest)만 돌고, 공개 저장소에서는 지금처럼 태그마다 전부 돈다.

**정리 — 0.7.7 절 제목.** 0.7.8 절을 넣을 때 `## 0.7.7` 제목 줄이 지워져, 0.7.7의 내용이 0.7.8 절 아래에 들어가 있었다. 제목을 되살렸다. 공개된 v0.7.8 릴리스 노트가 "no slice to take"였던 원인이기도 하다. 노트 생성기는 이전 태그의 VERSION을 절 제목으로 찾는다.

검증: 회귀 **665/665 PASS**(Windows, -j6)이고, 기대 해시를 옮긴 케이스 3건도 여기 들어 있다. doccheck 통과. golden은 `version.txt`(버전 행과 fingerprint 행)만 움직였다. 안내 문구와 주석이 바뀐 런타임 변경이므로 fingerprint가 `e79a7759b06c` → `dd5e5db2bfac`로 이동했다. 공개 브리지 두 스냅샷은 꺼내서 실행해 봤다. `ccdd8f8`(0.6.14)에서는 `version`과 v2→v3 `upgrade`가, `a1c3687`(v0.5.21, VERSION `2026-08-07.10`)에서는 v1→v2 `upgrade`가 응답한다. 0.7.9 트리로 돌린 내보내기 dry run은 공개 v0.7.8 스냅샷 대비 추가 0, 삭제 0, 수정 19(위에서 말한 파일 전부와 manifest·golden)였다. 내용 검사는 깨끗했고 `scripts/release/`의 세 파일은 빠졌다. release manifest는 스테이징 후 재생성했다: **77 rows, 2회 byte-identical, SHA-256 `021f6bfb7582e82d5630e85a409aae520f55bdc82a712fbd59919a21fd97807f`**.

## 0.7.8

**배포 파일에 비공개 문자열이 남아 있었다.** Hammoc은 WeaveDoc 런타임을 번들해 공개 저장소와 npm으로 내보내는데, 그 출시 검사가 배포 페이로드(`.weavedoc/`, `.claude/skills/weavedoc-*`, `.agents/skills/weavedoc-*`) 안의 비공개 프로젝트 이름과 개발 기계의 OS 계정명에서 멈췄다. 0.7.7까지 13개 파일에 있었다: 스킬 세 개(gaps·init·write, 양 하네스)의 실측 근거와 인용 예시, `FORMATS.md`의 coverage 예시 제목과 실측 근거 한 곳, `lease.mjs`의 8.3 짧은 이름 주석, `bin/lib/` 모듈 다섯의 주석.

**처방 — 이름만 바꾸고 근거는 남긴다.** 실측 근거의 날짜와 수치는 그대로 두고 프로젝트 이름만 "a field project" 같은 중립 표현으로 바꿨다. `FORMATS.md`의 `## m001 …` 예시와 write 스킬의 각주 예시는 같은 형식을 시연하는 중립 제목(`프로젝트 인계 문서`)으로, `lease.mjs`의 경로 예시는 `C:\Users\LONGNA~1\…` / `C:\Users\long.name\…`로 바꿨다. 동작은 바뀌지 않는다 — 런타임의 변경은 주석뿐이지만 fingerprint는 bin 트리 전체를 해시하므로 이동한다. CHANGELOG·계획 문서·`docs/`·`tests/`의 같은 문자열과 과거 이력은 배포 페이로드 밖이라 이번 범위가 아니다.

## 0.7.7

**워크트리 세션이 두 번째 마인을 열었다 — 루트를 작업 폴더에서 찾았기 때문이다.** Hammoc의 git 워크트리 기능은 한 저장소에 브랜치별 작업 폴더를 여러 개 두고 폴더마다 AI 세션을 띄운다. 런타임은 마인을 작업 폴더에서 위로 올라가며 찾으므로, 워크트리 세션은 워크트리가 추적하는 `.weavedoc/` 사본을 마인으로 열었다 — 원본의 `mine.lock` 밖에서, 원본과 갈라지는 번호 할당기로. 실측(이번에 추가한 회귀 케이스를 수정 전 런타임에 돌린 결과): 원본의 잠금이 잡혀 있는 동안 워크트리 사본에서 낸 `alloc truth`가 rc 0으로 `t002`를 발급했다. 사본이 없는 워크트리에서는 상대 경로 호출 자체가 실패했고, 같은 상대 경로를 쓰는 게이트 훅은 스크립트를 찾지 못해 설계대로 열린 채(fail-open) 조용히 꺼졌다.

**처방 ① — 루트를 지명한다.** `weavedoc --root <dir> <명령>`(명령 앞)과 `WEAVEDOC_ROOT`. 둘 다 있으면 인자가 이기고, 빈 변수는 미설정이다. 지명된 루트는 그대로 쓴다 — `.weavedoc/`가 없으면 모든 명령이 exit 2로 거절하며 이유와 출처(`--root`/`WEAVEDOC_ROOT`)를 말하고, 다른 루트로 넘어가지 않는다. 루트가 주어지면 마인 경로, 잠금(`<root>/.weavedoc/mine.lock`), config·schema·VERSION이 모두 그 루트에서 온다. 그래서 모든 워크트리의 쓰기 명령이 원본의 잠금 하나에서 만나고, 두 번째는 지금과 똑같이(같은 문장, exit 1, 아무것도 쓰지 않음) 거절된다. 달라진 문면은 하나다: 지명된 루트에서 잠금 거절은 잠금을 **전체 경로**로 적는다 — 워크트리에서 `.weavedoc/mine.lock`은 다른 잠금을 가리키는데, 그 문장은 남은 잠금을 직접 지우라는 지시다. 지명하지 않으면 출력은 이전과 같다(`version`의 새 줄 하나를 빼고 — 처방 ④).

**처방 ② — 스킬과 훅이 지명된 런타임을 부른다. 변수는 하나다.** 요청 예시는 런타임 파일을 가리키는 별도 변수(`node "${WEAVEDOC_BIN:-.weavedoc/bin/weavedoc.mjs}"`)였는데, 실측이 그 형태를 기각했다: PowerShell 5.1은 `${…:-…}`를 빈 문자열로 펼쳐 `node "" version`이 되고 — **변수가 없을 때도** — node가 첫 인자를 스크립트로 읽어 실패한다. PowerShell은 이 저장소가 문서화한 Windows 셸이다. 대신 루트를 **접두**로 붙이는 형태를 골랐다: `node "${WEAVEDOC_ROOT:+$WEAVEDOC_ROOT/}.weavedoc/bin/weavedoc.mjs"`. POSIX 셸(bash·sh·zsh·Git Bash)에서는 변수가 있으면 원본의 런타임, 없으면 지금의 상대 경로이고, PowerShell에서는 접두가 사라져 **지금의 상대 경로 그대로**다(실측, `Set-StrictMode -Version Latest`에서도) — 기본 경로가 어느 셸에서도 움직이지 않는다. 런타임 위치와 마인 루트가 한 값에서 나오므로 둘이 어긋날 수도 없다. 아홉 스킬의 호출 36곳(양 하네스 byte-identical)을 이 형태로 바꿨고, 플랫폼 콜아웃 일곱 곳은 PowerShell 표기 `$(if ($env:WEAVEDOC_ROOT) { "$env:WEAVEDOC_ROOT/" })`를 함께 준다(변수가 있든 없든 맞다 — 실측). Claude 훅 템플릿도 같은 형태다: Claude Code는 훅을 Unix에서 POSIX 셸로, Windows에서 Git Bash로 돌리고 Git Bash가 없으면 PowerShell로 돌린다 — 마지막 경우 접두가 사라져 지금처럼 동작한다. Codex는 Windows에서 훅을 `%COMSPEC% /C "<command>"`, 즉 **cmd.exe**로 돌린다(codex-rs `hooks/src/engine/command_runner.rs`) — cmd에서는 POSIX 형태가 변수 없이도 깨지므로(실측) Codex 템플릿의 두 entry에 `commandWindows`(`if defined WEAVEDOC_ROOT (…) else (…)`; Codex가 2026-05에 넣은 Windows 전용 필드)를 더했다. 공백·괄호·`&`가 든 루트도 cmd에서 실측했다.

**처방 ③ — 훅 스크립트가 변수를 스스로 읽는다.** gate와 lease 모두 `WEAVEDOC_ROOT`가 있으면 그것을, 없으면 지금처럼 자기 파일 위치에서 루트를 유도한다 — 둘이 같은 규칙이므로 lease 키와 게이트 판정이 한 루트에서 나온다(lease.mjs가 경고하는 livelock 계급). 접두가 사라지는 경로(PowerShell 대체 실행, 0.7.7 이전에 심은 entry)에서는 하네스가 워크트리의 **사본** 스크립트를 돌리는데, 그때도 지명된 마인을 판정해야 하기 때문이다. 0.7.7 이전 entry는 꼬리가 같아 `HOOKS-STALE`이 아니다(접두는 절대 경로 접두와 같은 "환경" 규칙). 다만 맨 상대 경로라서, `.weavedoc/`를 추적하지 않는 저장소의 워크트리에서는 스크립트에 닿지 못한다 — 처방 ⑥이 그것을 알린다.

**처방 ④ — 지원 표시.** `version`이 넷째 줄 `capabilities: root-override`를, `version --json`이 `"capabilities":["root-override"]`를 낸다. 호스트는 버전 번호가 아니라 이 토큰으로 판별한다. 토큰은 추가만 되고 이름을 바꾸지 않는다 — 그 토큰에 기대는 호스트가 기능을 조용히 잃기 때문이다.

**처방 ⑤ — 에이전트의 파일 작업도 같은 루트로(소유자 판정 2026-10-07: "스킬에서 처리").** 런타임은 변수를 스스로 따르지만, 에이전트가 직접 읽고 쓰는 마인 파일은 스킬 문장만이 안내한다. 그 문장이 없는 동안 길이 하나 남아 있었다: 스킬이 `materials/…`·`truths/…`를 작업 폴더 기준으로 불러서, 워크트리 세션의 gather는 자료를 워크트리 사본에 쓰고 원본을 보는 `intake`는 그것을 찾지 못한다. 아홉 스킬에 byte-identical한 콜아웃 *Where the mine is*를 넣었다. 모든 마인 경로(`.weavedoc/`·`.weavedoc-state/`·`inbox/`·`materials/`·`truths/`·`documents/`·`catalog.md`·`project.md`·`questions.md`·`gaps.md`와 그 아래 전부, config의 상대 `paths:` 값 포함)는 마인 루트 기준이고, 마인 루트는 작업 폴더 — `WEAVEDOC_ROOT`가 있으면 그 폴더다. 첫 마인 경로 전에 한 번 확인하고(bash `echo "${WEAVEDOC_ROOT:-}"`, PowerShell `$env:WEAVEDOC_ROOT`), 읽기·검색·쓰기를 모두 그 아래에서 하며, 이 규칙을 읽지 않는 서브에이전트에게는 해석된 경로를 넘긴다. 작업 폴더 밖 권한은 호스트가 연다(Claude Code는 추가 허용 폴더, Codex는 쓰기 가능 경로). init에는 두 루트를 가르는 문장을 넣었다: 마인의 것(state·설정된 폴더·`project.md`·`config.yaml`)은 마인 루트로, 하네스와 git이 읽는 파일(`.ignore`·`.gitattributes`·`CLAUDE.md`·`AGENTS.md`·`.claude/settings.json`·`.codex/hooks.json`)은 세션이 도는 체크아웃에 둔다 — 그 체크아웃의 하네스와 git이 읽는 파일이기 때문이다. 같은 규칙을 `READ.md`(마인 위치 문단, `pull` 예시의 접두 형태)와 CLAUDE/AGENTS 포인터 블록(마인 위치 한 줄, `pull` 예시)에 실었다. 블록이 바뀌었으므로 기존 설치는 다시 심기 전까지 `CLAUDE-BLOCK-STALE`/`AGENTS-BLOCK-STALE`을 받는다 — 의도된 신호이고, 같은 reconfigure가 훅도 다시 심는다.

**처방 ⑥ — 옛 형태의 훅을 알린다(소유자 요청).** 꼬리가 같아 STALE이 아닌 entry 가운데 스크립트를 맨 상대 경로(`node .weavedoc/bin/hooks/…`, `./` 포함)로 부르는 것을 세어 `HOOKS-RELATIVE` / `CODEX-HOOKS-RELATIVE` **경고**로 알린다 — validate는 통과하고, `--json`에서는 warnings에 실린다. 저장소가 `.weavedoc/`를 추적하는지는 검사기가 볼 수 없으므로, 알림은 다시 심어야 할 경우를 이름으로 말할 뿐 추론하지 않는다. 절대 경로 접두와 `WEAVEDOC_ROOT` 접두는 어디서나 스크립트에 닿으므로 세지 않는다. Codex의 `commandWindows`는 보지 않는다 — 그 else 가지는 변수가 없을 때만 도는 가지라 설계상 상대 경로다.

**시험 하네스도 변수를 지운다.** 워크트리 세션처럼 `WEAVEDOC_ROOT`가 설정된 셸에서 `regress.sh`를 돌리면 모든 케이스가 픽스처 대신 그 마인을 겨냥하고 거기에 쓴다. `regress.sh`와 `refresh-golden.sh`가 시작에서 변수를 지우고, 변수를 쓰는 케이스는 명령 하나에만 싣는다 — 워커 하나가 케이스 여러 개를 연달아 돌리므로 export는 다음 케이스를 오염시킨다.

검증: 신규 회귀 12건 — 런타임 5(지명된 마인의 읽기·쓰기: 사본 있는/없는 워크트리 × 플래그·변수·사본 런타임, 대조 다리 포함 · 마인 없는 루트의 거절과 무쓰기 · 플래그 우선과 빈 변수 · 워크트리 둘이 원본의 잠금 하나에서 만남: 원본의 잠금은 두 워크트리를 모두 거절하고, 사본 속 미끼 잠금은 아무도 막지 않는다 · capabilities), 셸 표기 4(스킬 줄을 sh로, PowerShell 표기와 PowerShell 아래의 bash 줄까지 · Claude 템플릿을 sh로 deny→lease→allow · Codex 템플릿을 sh로, `commandWindows`를 codex-rs와 같은 `cmd /C "…"`로 · 사본 훅이 변수 아래 원본을 판정), 옛 훅 알림 3(맨 상대·`./`·한 entry만 상대일 때의 개수 · Codex는 `command`만 판정 · `--json`에서는 warnings). 설치된 명령을 sed로 고쳐 쓰던 기존 훅 케이스 3건은 JSON 경유 재작성으로 교체했다 — 옛 sed는 새 템플릿에서 아무것도 치환하지 못한다. doccheck 검사 19 신설: 양 트리·`READ.md`·포인터 블록에 접두 없는 런타임 호출 0 · 플랫폼 콜아웃마다 PowerShell 표기 · *Where the mine is* 아홉 사본 byte-identical과 계약 요소 6개 · `READ.md`와 블록의 마인 위치 문장. 사이트별 변이(콜아웃 한 곳 삭제 · 한 사본 변형 · `READ.md` 문장 삭제 · 블록 `pull`을 옛 형태로)에서 각각 정확히 그 자리가 red였다. 이것은 문장이 있다는 검사이지 에이전트가 따른다는 검사가 아니다 — 스킬은 실행 파일이 아니다. 신규 런타임·셸 표기 케이스 9건은 수정 전 트리에서 전부 red였고, 셸 표기 케이스는 문면 검사를 뺀 변이(Claude 템플릿을 옛 상대 경로로 · Codex `commandWindows`를 POSIX 형태로)에서도 **실행 다리**가 red였다 — 앞의 변이가 첫 문단의 조용한 fail-open을 그대로 재현한다. 이 기계에서는 PowerShell 5.1과 cmd.exe 다리가 실제로 돌았다(그 다리는 해당 셸이 있는 곳에서만 돌고, 돈 다리를 OUT에 적는다). Linux·macOS CI 러너에는 `pwsh`가 있어 그 다리가 PowerShell 7로 돈다 — 휴대용 PowerShell 7.6.6으로 `powershell.exe`를 가린 실행에서 같은 케이스가 통과했고, 두 표기의 동작(bash 접두는 strict mode에서도 사라짐 · PowerShell 표기는 변수 유무 모두 정상)도 5.1과 같았다. Windows full regression **665/665 PASS**(-j6) · golden은 `version.txt`(버전 행 + capabilities 행)만 움직였다. `shellcheck`은 휴대용 v0.11.0으로 로컬에서 돌렸다: CI 게이트인 `--severity=error` 통과, warning 등급은 수정 전과 같은 18건, 새 줄의 `A && B || C` 노트(SC2015)는 `{ A && B; } || C`로 묶어 수정 전 수준(1건)으로 되돌렸다. 런타임 변경이므로 fingerprint가 `c26c586bc4aa` → `183d0da9d965`로 이동했다. release manifest는 스테이징 후 재생성: **77 rows, 2회 byte-identical, SHA-256 `4de29590ebce33b6f2239f56ae08f8a96c84f4f83c4a0592299292b0e989a638`**.

## 0.7.6

**"아직 매핑 안 된 자료"의 판정 기준이 카드 존재였다 — 처음 채굴할 때만 맞는 기준이다.** map 1단계는 미매핑 자료를 "`truths/index.md`에 그 `source` id를 단 truth가 없는 자료"로 정의했다. 재접지·판정을 거친 광산에서는 카드가 0장인데 추출이 끝난 자료가 정상적으로 생긴다: source 오지정 정정으로 카드가 다른 자료로 옮겨 간 자료, 사용자 판정으로 값이 기각된 자료, 모든 요소를 사유와 함께 `skipped:`로 남긴 자료. 전부 `truths/coverage.md`에 처리 기록이 있고 `validate`도 통과하는데, 1단계 문장은 이들을 할 일로 분류했다. 실측(Echo 광산, 외부 보고 2026-09-23): census `coverage records 74/74 of 84 material(s) (10 legacy-exempt)` — 전부 처리 — 인데 source 기준으로 5건이 "미매핑"으로 잡혔고 5건 모두 coverage에 사유가 있었다. 이 문장을 따른 Hammoc 대시보드는 map을 권했고, map을 돌려도 숫자가 줄지 않았다.

**처방 ① — 판정 기준을 census와 같은 장부로.** map 1단계(양 하네스)가 이제 말한다: coverage에 기록(내용 있는 `## m<id>` 절 — 빈 제목은 기록이 아니다)이 있거나 `## legacy`에 있으면 매핑된 자료이고, 카드 존재는 판정 기준이 아니다. 예외 하나를 이름 붙였다: coverage 도입 이전에 매핑된 자료는 카드가 있고 절이 없다 — 미매핑 작업이 아니며(재채굴은 카드를 중복시킨다), 기존 카드로 절을 쓰거나 `## legacy` 판정으로 올린다. FORMATS의 coverage 절과 WORKFLOW·README의 census 서술이 같은 정의를 싣는다. 문서 쪽에서 같은 기준을 따로 적은 자리는 없었다 — 코드 쪽에 하나 있었고, 처방 ③이 닫는다.

**처방 ② — census가 목록을 직접 낸다.** 판정 기준이 문서 여러 곳에서 따로 흔들리지 않도록, 비율 뒤의 자료 id를 CLI가 출력한다: `→ unmapped: <ids>`(기록도 카드도 없음 — map의 몫)와 `→ no coverage record, cards exist: <ids>`(coverage 이전 매핑 — 판정의 몫, 추출이 아니다). "카드가 인용한다"는 `source`와 `corroborated_by`를 모두 센다 — status의 map 행과 같은 규칙이다: 보조 인용만 된 자료는 map이 이미 읽은 자료이고, 다시 돌려도 중복 검사가 같은 사실을 보조 인용으로 돌릴 뿐 새 카드가 나오지 않는다. 모집단은 비율의 분모와 같다(디스크의 자료 − retracted − 기록 − legacy). coverage.md를 읽을 수 없거나 열린 주석·펜스로 끝나면 목록은 침묵한다 — 모름이지 비어 있음이 아니다. 카드가 0장인 no-truths 조기 반환 경로에서도 출력한다(모든 자료를 skip한 광산은 기록만 있고 카드가 없다). 스킬은 목록을 census에서 가져오고, 외부 도구도 coverage를 직접 해석하지 않고 이 출력을 그대로 쓸 수 있다. 기존 줄은 형식·수치 모두 무변경이다.

**처방 ③ — status의 map 행도 같은 판정으로, 판정 코드는 한 곳에.** 첫 확인 grep은 문서만 봤고, `status` 명령 자체가 map 행을 카드 인용으로 세고 있었다("material(s) with no truth extracted yet"). census만 고쳤다면 같은 광산에서 census는 "전부 기록됨", status는 "map할 자료 5건"을 말한다 — Echo 상황이 status에서 그대로 재현된다. 그래서 판정을 `coverage-model.mjs`의 `mappingState` 하나로 옮기고 census와 status가 같이 부른다: 두 명령이 다른 답을 내는 일이 구조적으로 생기지 않는다. map 행은 `unmapped`만 센다(`N material(s) with no coverage record and no card: <ids>`). 카드는 있고 기록이 없는 자료는 map 작업이 아니므로 map 행에 넣지 않고 별도 줄 `coverage: N material(s) hold cards but no coverage record — … 'weavedoc census' lists them`으로 알린다. coverage.md를 끝까지 읽을 수 없으면 map 행은 0건으로 침묵하지 않고 "unknown"을 말한다.

검증: 신규 회귀 6건 — census 4(카드 0장 skip 자료는 매핑됨 · 카드 있고 기록 없는 자료는 별도 줄, legacy 판정으로 해소 · 보조 인용만 된 자료는 unmapped에 없음 · no-truths 경로에서도 출력)와 status 2(전부 skip된 카드 0장 자료에서 map 행 0건, census와 일치 · coverage.md를 읽을 수 없으면 map 행이 unknown). 기존 status 회귀 둘은 새 문면으로 갱신했다(보조 인용 케이스는 coverage 안내 줄 단언 추가) · golden은 `version.txt`만 움직였다(최소 픽스처는 전부 기록돼 있어 새 줄이 나오지 않는다). `doccheck` GREEN · 양 하네스 map 사본 byte-identical · Windows full regression **653/653 PASS**(-j6). 런타임 변경이므로 fingerprint가 `d6bedc204da8` → `c26c586bc4aa`로 이동했다. release manifest는 스테이징 후 재생성: **77 rows, 2회 byte-identical, SHA-256 `21d9b2bf803b67908f94cfdc632eb03ba40052b6bc76a1816ae77795f94b6ae0`**.

## 0.7.5

**판정 요청이 도켓 덤프였다 — 열린 항목 전부를 줄글로 나열하고 "t243부터 어떻게 할지 결정해주시면 됩니다"로 끝났다.** 소유자 보고(2026-09-23), 둘: ① 항목이 여러 개면 사용자가 문단에서 자기 작업 목록을 스스로 조립해야 했고, 답변 토큰이 id였고(사용자에게 id는 아무것도 이름하지 않는다 — gather의 id 규칙이 이미 말하던 것), 권장안 표면이 없었고, 중간에 멈췄다 이어 갈 경로가 어디에도 적혀 있지 않았다. ② 닫는 보고 자체가 "줄글로 주루룩"이라 네 슬롯이 문단 속에 묻혔다. 규칙의 공백이 정확했다: "Surface, don't point"는 *닫는 보고*가 전 항목을 실으라는 규칙인데, 묻는 자리를 소유한 계약이 없어서 실행 세션들이 그 닫는 목록을 질문지로 재사용하고 있었다.

**처방 ① — the decision loop, FORMATS의 새 계약 절.** 판정 대기 항목(열린 충돌·fill-or-accept·모호한 태그·Human queue 항목)은 **한 번에 한 항목**: 도켓 순서를 한 줄로 먼저 알리고, 진행 표시(`3/7`)와 함께 항목을 말로 렌더링(주장의 내용·양측 값과 출처·축자 인용, id는 참조로 맨 뒤), 선택지는 결과 문장("새값 채택"이 아니라 "정정 자료의 2월 14일로 고친다"), `(추천)` 최대 하나 + 한 줄 이유, 자유 답변 상시 개방(하네스 네이티브 질문 표면 우선 — Claude Code `AskUserQuestion` 호출당 도켓 항목 하나, Codex `request_user_input`), 판정은 다음 질문 전에 즉시 적용. **중단은 정상이고 재개는 공짜다** — 즉시 적용 + 열린 저장소(conflicts.json·`gaps.md` `# Open`·`questions.md`)가 그대로 남으므로, "계속하자"는 `status --open`에서 첫 미판정 항목으로 재진입한다. 관할 밖도 명시했다: plan의 취향 수집(2–4개 묶음 유지)·init 인터뷰·verify의 델타 확인(0.6.13 축)은 이 루프의 대상이 아니다. 아홉 스킬이 byte-identical한 Decisions callout으로 계약을 가리키고(기존 다섯 callout 교체, 네 스킬 신설), map 5단계·gaps 6단계·plan 8단계가 운영 문장을, WORKFLOW §4가 서술을 나른다. 어휘 정렬 하나 동반: WORKFLOW의 "never picks, ranks, or recommends a winner"는 callout이 늘 허용하던 `(추천)`과 두-답이었다 — "never settles a winner on its own"으로 통일했다(추천은 조언이고, 무단 적용이 드리프트다).

**처방 ② — step report에 블록 렌더 규칙 신설: 슬롯마다 자기 블록, 항목마다 자기 불릿.** 닫는 보고의 네 슬롯이 한 문단으로 접히면 독자는 자기 슬롯을 못 찾는다 — 벽은 전신문의 쌍둥이고, 둘 다 사실이어도 형식 위반이다. 구조가 금하는 것은 항목을 접는 것이지 설명하는 것이 아니다: 불릿 안의 문장은 완결형 그대로(온기 규칙 무변경).

**doccheck 검사 18 신설.** FORMATS 절 존재+척추 문장 4개, 아홉 callout의 상호 byte 대조+ref 사본의 계약 요소 5개, map·WORKFLOW의 운영/서술 문장, step report 렌더 규칙을 핀한다. 다섯 사이트를 각각 되돌려 정확히 그 자리만 빨개지는 것을 실측했다(red 5방향 · 복원 후 byte-identical 확인).

검증: `doccheck`(신규 검사 18 포함) GREEN + 사이트별 red 실측 5방향(복원 후 byte-identical) · 양 하네스 스킬 사본 `diff -r` 무차이 · `bash -n` · Windows full regression **647/647 PASS**(-j4) · golden은 `version.txt`의 버전 행만 움직였다. 런타임 무변경(bin·schema 무변경, fingerprint `d6bedc204da8` 유지 — 0.7.2~0.7.4와 같은 의도된 실례): 바뀐 것은 스킬 문안(양 하네스 열여덟 파일)·FORMATS·WORKFLOW·doccheck·golden 한 줄이고, 설치본 비교는 manifest가 맡는다. `shellcheck`은 이번에도 로컬에 없다 — doccheck.sh가 bash 변경이므로 이 게이트의 실행자는 CI다. release manifest는 스테이징 후 재생성: **77 rows, 2회 byte-identical, SHA-256 `85bf82190510747540be84d6ad2796aa7935ab848d42c06dd4fe407b77b973f2`**.

## 0.7.4

**0.6.13의 확인 축 판정이 운영자 한 줄만 가르치고 세 자리를 남겨 뒀었다 — 소유자가 0.7.3 설치본에서 여전히 재질문을 받았다.** 보고 문면: *"여전히 다시 물어보던데?"* 조사 결과 설치본은 무결했다(Echo, 0.7.3 설치, `authority` 부재 = standard, verify Authority 행은 "보이는 교환에서 고른 값은 다시 묻지 않는다"를 정확히 싣고 있었다). 어긋난 것은 서술이었고, 셋이었다: **① verify 자신의 §Human confirmation 2단계**가 여전히 `adopted`를 강조 셋에 실었다 — 한 파일 안에서 Authority 행과 델타 렌더링 단계가 서로 다른 답을 가르치는, 검사 6이 이름 붙인 두-답 클래스의 **파일 내부판**이다(그리고 실행 세션이 실제로 따르는 쪽은 델타를 렌더링하는 그 단계다). **② FORMATS의 provenance 한 줄** — "adopted + derived는 확인 델타에서 강조된다"는 판정 이전 문면 그대로였고, 필드 계약을 먼저 여는 콜드 세션에게 '강조'는 '다시 물어라'로 읽힌다. **③ WORKFLOW §5의 괄호** — machine-judgment set에 `adopted`가 그대로 앉아 있었다. 0.6.13의 회귀(doccheck 검사 14)는 Authority 서두의 바이트 대조였지 이 어휘의 핀이 아니었으므로, 셋 다 초록 보드 밑에서 살아남았다.

**처방은 어휘 정렬이지 규칙 신설이 아니다.** 세 자리를 판정 문면으로 고쳤다: 개별 확인은 기계가 **단독으로** 판단한 것(`derived` 계산값·굳힌 서술·기계가 만든 부정 명제)에만 붙고, 보이는 교환에서 사용자가 고른 `adopted` 값은 태그를 달고 목록에 실릴 뿐 **다시 묻지 않으며**(빚졌던 것은 전사 확인이고, 그 지불처는 적용 시점이다), 일괄 통과 항목의 재나열은 `strict`만 유지한다. 등급 체계·동작 규칙·런타임 무변경 — 0.7.3의 예산 문단과 같은 종류다: 규칙은 무변경, 거짓은 설명이었다.

**doccheck 검사 17 신설 — verify의 두 사이트를 따로 핀한다.** 행의 문장이 grep을 통과해도 델타를 렌더링하는 단계가 어긋날 수 있음이 이번에 실측됐으므로, Authority 행과 §Human confirmation 단계를 각각 핀하고 FORMATS·WORKFLOW에 같은 어휘를 핀한다(.claude 사본 검사, .agents 쌍둥이는 검사 11의 바이트 대조 관할). 세 사이트를 각각 되돌려 정확히 빨개지는 것을 확인했고, 그 음성 테스트가 첫 판의 결함 하나를 잡았다: say 문구의 backtick이 이중따옴표 안에서 명령 치환으로 실행됐다(`adopted: command not found`) — 단일따옴표로 교체했다.

검증: `doccheck`(신규 검사 17 포함) GREEN + 사이트별 red 실측 · 양 하네스 verify 사본 `cmp` byte-identical · `bash -n` · Windows full regression **647/647 PASS**(-j4) · golden은 `version.txt`의 버전 행만 움직였다. 런타임 무변경(bin·schema 무변경, fingerprint `d6bedc204da8` 유지 — 0.7.2·0.7.3과 같은 의도된 실례): 바뀐 것은 verify 스킬 문안(양 하네스 두 파일)·FORMATS·WORKFLOW·doccheck·golden 한 줄이고, 설치본 비교는 manifest가 맡는다. `shellcheck`은 이번에도 로컬에 없다 — doccheck.sh가 bash 변경이므로 이 게이트의 실행자는 CI다. release manifest는 스테이징 후 재생성: **77 rows, 2회 byte-identical, SHA-256 `b68c2e48dfd37ed9796f7eb0b42c5d00c97ad01e5c632f9e3eeb063b058a58a7`**.

## 0.7.3

**advisory 레인에 사용자의 문이 없었다 — 기계 게이트는 비차단인데 실행 절차는 수렴까지 출하를 붙들었다.** review는 "count는 final을 막지 않는다, refine이 언제 멈추는지만 정한다"고 말하고, refine 7단계는 advisory 수렴을 완료 조건으로 요구한다 — 그리고 max_rounds 에스컬레이션 뒤 사용자가 "남은 advisory는 수용하고 출하한다"고 판정할 경로가 어디에도 적혀 있지 않았다(9단계의 go-ahead 기록은 Human queue 항목용이다). 2026-09-22 GroveSpec 설계 대조 검토가 이 긴장을 짚었고, 처방은 등급 체계 교체가 아니라 종료 경로의 명문화로 좁혔다. 이제 **사용자만** advisory 레인을 닫을 수 있다: 남은 finding 각각을 `adjudications`에 `- accepted: <finding> — user ruling <YYYY-MM-DD> "<발화>"`로 기록하면 수렴 카운트가 남았어도 refine의 루프가 끝난다. 면제 범위는 advisory 수렴 조건 **하나뿐** — fidelity 위반은 모든 authority 레벨에서 그대로 차단하고, 판정 후 바이트가 움직였으면 게이트 재실행 + `seal-review`를 여전히 빚는다(consecrate는 의도가 아니라 바이트를 비교한다). 침묵·"알겠어"·화제 전환은 close가 아니다 — `questions.md`의 `answered` 기준을 그대로 적용해, 날짜 박힌 인용 발화만 닫는다(기계가 쓴 `accepted:`는 아무것도 닫지 않는다 — `coverage.md`의 attribution 기준). 계약의 소유자는 넷(review의 판정 경로 · refine의 두 번째 문 · FORMATS 필드 계약 · 배포 review.md 템플릿 주석)이고, `doccheck` 검사 16이 넷 모두에 어휘를 핀한다 — 검사 6과 같은 계급: 서술자 하나가 "repeat까지 루프"만 가르치면 콜드 세션이 그 문서부터 열어 사용자의 문을 배우지 못한다.

**verify 예산 문단의 산술 모순을 정정했다 — 규칙은 무변경, 거짓은 설명이었다.** "예산의 대부분이 재검 라운드에 배정된다"는 문장은 규칙 자신이 계산하는 수와 어긋난다(2026-09-22 평가 실측): 수집은 2–3라운드에 마르고 뭔가 발견한 사이클은 최소 3을 썼으므로, 기본 예산 5에서 재검 몫은 **최대 2** — `standard`(repeat 1)는 여유 1, `full`(repeat 2)은 여유 0이다. 문단을 그 계산으로 교체하고, 예산을 소진시키는 경로가 좁다는 것을 같은 자리에 명시했다: `strength` 바를 넘는 지적이 defender 판정 후에도 **살아남는** 경우(또는 bar-crossing ticket-downgrade)만 2단계로 되돌리며 카운터를 리셋하고, 기각된 지적·바 미달 지적은 카운터를 건드리지 않는다(4단계 clean round 정의 — 이미 있던 규칙의 재서술이다). 평가의 권고 순서 그대로, 기본 라운드 수는 올리지 않았다.

**A1 grounding에 "주장 그대로를 지지하는가"를 구체화했다 — 표본이고, 새 렌즈가 아니다.** 인용이 존재하는 것과 그 인용이 문장을 뒷받침하는 것은 다르다: 원문이 "예외 없이 모든 X"인데 초안이 "Y인 X"로 좁혀도 주제가 언급됐으므로 topic 수준 검사는 통과한다(GroveSpec proof run #5가 코드 쪽에서 실증한 좁힘 클래스 — 주제상 옳은 앵커가 존재 검사를 영원히 만족시킨다). 이제 A1은 수량사·조건·예외를 단 인용 주장 **몇 개를 표본으로** 네 가지를 대조한다: truth 자신의 조건 · plan의 합의 범위(`scope_tags`+섹션 노트) · 초안 표현 · 독자가 가져갈 것. 독자가 다른 집합을 가져가게 좁히거나 넓히면 `unsupported`이고, **plan이 합의했고 초안이 명시한 부분 범위는 위반이 아니다** — 문서는 의도적으로 부분집합을 다룰 수 있고, 결함은 명시되지 않았거나 왜곡하는 좁힘뿐이다. 전수 조사·별도 검토자·반복 조건 추가 없음 — 검사가 스스로 일을 만들지 않게 하자는 같은 검토의 원칙을 이 채택 자체에도 적용했다. 현재 게이트가 이 클래스를 실제로 놓치는지는 커밋 전에 픽스처 광산의 합성 반례 2×2(왜곡 좁힘 초안 vs 합의 범위 명시 초안 × 신규 vs 구형 A1, 콜드 4팔)로 쟀다: 신규 문안은 왜곡을 잡고 정상 부분 범위를 오탐하지 않았으며, **구형 문안도 이 난이도에서는 두 칸 모두 옳게 판정했다** — "현 게이트가 반드시 놓친다"는 도입 시점의 단정은 이 표본에서 기각이고, 보강의 실측된 가치는 능력이 아니라 판단의 명문화다(구형 팔의 옳은 판정은 검토자가 스스로 plan을 참조한 상식에서 나왔다). 표본 1쌍·칸당 1회·초미니 광산이라는 한계와 함께 `notes/FIELD-2026-09-22-a1-synthetic-pair.md`에 기록했다. 더 미묘한 난이도는 다음 완주가 잰다.

검증: `doccheck`(신규 검사 16 포함) 통과 · Windows full regression **647/647 PASS**(-j4) · `git diff --check` · 양 하네스 스킬 사본 3쌍 byte-identical을 `cmp`로 직접 확인 · golden은 `version.txt`의 버전 행만 움직였다. 런타임 변경 없음(bin·schema 무변경, fingerprint `d6bedc204da8` 유지 — 0.7.2와 같은 의도된 실례): 바뀐 것은 스킬 셋의 문안(verify·review·refine, 양 하네스 여섯 파일)·FORMATS·review 템플릿·doccheck이고, 설치본 비교는 manifest가 맡는다. release manifest는 git blob을 해시하므로 스테이징 후 재생성했다: **77 rows, 2회 byte-identical, SHA-256 `a75cd70717ed74fec41fcdfeba5edf69018f96a4e36f54b2ccb9ceb52fa8af87`** (커밋 전 재생성 2회는 0.7.2와 byte-identical(`176cd34a…`)이었다 — index가 아직 이전 번들이었다는 뜻이지 무결성 판정이 아니며, 그 순서 자체를 이 절에 남긴다).

## 0.7.2

**0.7.1의 증거 바이트 가드가 지키지 않던 비교가 하나 남아 있었다 — 설치본 대 manifest.** 설치 검사는 release manifest의 git-blob 해시를 디스크 바이트와 대조하는데, 스킬 트리는 어느 `.gitattributes`도 덮지 않아 checkout이 CRLF로 다시 쓰면 byte-identical한 설치가 그 대조에서 탈락한다. 하루에 두 번 실측(2026-09-22): 이 저장소 자신의 워크트리에서 `reviewers.md` 2건이 CRLF여서 첫 manifest 대조가 깨졌고, 같은 날 실제 광산 커밋에서 git이 설치된 스킬 20파일 전부에 같은 경고를 달았다. 도구 저장소의 루트 `.gitattributes`와 init이 심는 광산 루트 `.gitattributes` 양쪽에 `.claude/skills/weavedoc-*/**`·`.agents/skills/weavedoc-*/**`의 LF 고정을 추가했다 — manifest가 싣는 경계(`weavedoc-*`)와 같은 스코프라, 하네스가 같은 루트에 자기 스킬을 미러링해도 건드리지 않는다.

**고정하지 않은 이웃 둘도 실측으로 닫았다.** `.codex/hooks.json`은 `JSON.parse` 후 구조 비교라 CRLF가 `CODEX-HOOKS-STALE`을 위조할 수 없고, `.gitattributes` 자신은 CRLF로 체크아웃돼도 파싱된다(`\r\n` 아래에서 `eol=lf`가 그대로 적용됨을 확인). 근거 없는 확장 대신 깨지는 비교만 고정한다.

**이 번들은 fingerprint가 0.7.1과 같다(`d6bedc204da8`) — 의도된 실례다.** bin·schema는 그대로이고 바뀐 것은 스킬과 저장소 속성뿐이므로, 런타임 지문으로는 0.7.1 설치와 구별되지 않는다. 동작 정책이 바뀌어도 지문이 같은 릴리스가 실재한다는 것은 이미 기록된 계급이고(0.6.11~12), 설치본의 정체성 비교는 manifest가 맡는다: SHA-256이 `b29ab2af…`에서 아래 값으로 이동했다.

검증: `doccheck` · Node syntax · `git diff --check` · 루트 속성의 스킬 트리 판정과 비적용 경계(`weavedoc-*` 밖)를 `git check-attr`로 확인 · 재체크아웃 후 양 하네스 스킬 20파일 전부 `i/lf w/lf` · Windows full regression **647/647 PASS** · release manifest 77 rows, 2회 byte-identical, SHA-256 `176cd34abc9d3e3d8e8093327473a904d5880df6017d9fa1889c99fae4d0a252`. `shellcheck`은 이번에도 로컬에 없다 — bash 변경이 없는 번들이지만, 게이트의 실행자는 CI다.

## 0.7.1

**`pull`의 본문 검색은 더 이상 폴백이 아니다 — 인덱스 히트 하나가 검색을 끝내고 있었다.** 조회는 claim·tag 인덱스를 먼저 훑고, **0건일 때만** 카드 본문을 읽었다. 실측(Echo, 2026-09-22): `pull "With Your Smile"`은 그 곡을 claim이나 tag에 담은 7장을 돌려주고 t087을 떨어뜨렸다 — 그 곡과 짝이 되는 곡을 하나의 원리로 묶어 설명하는, 그 곡을 물은 사람이 가장 받아야 할 카드다. t156도 같은 이유로 빠졌다. 이제 양쪽이 항상 돈다: 인덱스 히트가 위에 그대로 서고, 본문에만 있는 카드는 그 아래에 표시를 달고 붙으며, 양쪽에 걸린 카드는 한 번만 센다(같은 광산에서 7 → 9, 유나 83 → 98, m003 79 → 79).

**고친 것은 자료가 아니라 검색의 모양이다.** 이전 동작은 자기 명세대로 정확했고, 그래서 누락이 출력에서 보이지 않았다 — 태그를 아무리 보강해도 드러날 수 없는 종류였다. 같은 교훈이 이미 검증 기록에 있다(스카우트·곡명·표 미리보기가 각각 본문에 앉아 있던 사실을 가렸다). **stale index 가드는 인덱스 히트만으로 판정하도록 분리했다**: 본문 히트는 `truthFiles()`에서 오므로 항상 실재하고, 합쳐서 비어 있는지 검사하면 본문 히트 한 장이 이 가드가 잡으려는 바로 그 상태를 가린다. 그룹 표시 위치는 카운터가 아니라 경로로 잡는다 — 출력 루프에 나중에 `continue`가 들어가면 세던 위치가 어긋나 엉뚱한 카드를 첫 본문 일치로 표시한다.

**init의 다섯째 멱등 보장 클래스 — 광산 루트의 `.gitattributes`.** `core.autocrlf=true`가 기본인 플랫폼에서 체크아웃하면 디스크 바이트가 LF에서 CRLF로 바뀌고, 바이트를 그대로 해시하는 지문은 전부 어긋난다. 실측(Echo, 2026-09-22): 자료 19건이 유입 지문 변경으로 보고됐고, 19건 전부 LF 환산에서도 Git 저장 바이트에서도 다시 일치했다 — 해시 검사는 정확했고 변조는 없었으며 신호의 전부가 체크아웃이었다. `.weavedoc/.gitattributes`는 번들 **안에** 있어 `.weavedoc/**`만 고정하고, 루트 파일은 복사한 폴더에 딸려 가지 않으므로 광산 자신의 증거가 그 고정 밖에 있었다. **두 층은 반대 규칙이고 합치면 안 된다**: 생성되는 광산 텍스트(`materials/**`·`truths/**`·`documents/**`·`.weavedoc-state/**`)는 LF로 고정하고, 원본(`materials/*/source.*`·`inbox/**`)은 `-text`로 양방향 변환을 모두 끈다. 원본을 LF로 고정하는 것은 수리가 아니라 증거를 고쳐 쓰는 일이다 — 원본은 도착한 그 바이트일 때만 원본이고, 컨테이너 원본(docx·hwpx·xlsx)은 바이너리 zip이다.

**새 검사도 새 템플릿도 넣지 않았다.** `.ignore`가 이미 같은 모양(심어지는 루트 파일, 설정된 `paths` 사용, reconfigure에서 재실행)이므로 그 목록에 한 항목을 더했을 뿐이다. 이 클래스보다 먼저 만들어진 광산은 `validate` 경고가 아니라 `weavedoc-init` 재실행으로 받는다.

**심는 것으로는 복구되지 않고, 평범한 checkout으로도 부족하다.** 실측(git 2.46, `core.autocrlf=true`): 속성을 심은 뒤에도 `git ls-files --eol`은 `i/lf w/crlf`이고, `git checkout -- .`는 `-text` 경로만 되돌리며 LF로 고정한 파일은 stat이 깨끗해 그대로 남는다. 해당 경로를 삭제하고 다시 체크아웃해야 전부 `i/lf w/lf`가 된다. 이것이 통하는 전제는 저장된 blob이 처음부터 LF라는 것이므로, 먼저 확인할 것이 그 점이다. **변경으로 표시된 파일을 일괄 재인증해 경보를 지워서는 안 된다** — 실제 내용 변경도 밖에서는 똑같이 보이고, 같은 실측에서 카드 한 장(t088)은 정말로 바뀐 것이었다. UPGRADING.md가 이 절차를 싣는다.

**측정 하나를 스스로 정정한다.** 이 번들의 줄바꿈 작업에서 첫 재현은 `grep -c $'\r'`로 CR을 셌는데, Git Bash의 그 표현은 LF 파일에도 같은 값을 돌려준다 — 드리프트를 재현했다는 첫 보고는 도구가 아니라 측정이 만든 것이었다. `wc -c`와 `git ls-files --eol`로 다시 재고 나서야 4→6·10→12바이트와 `i/lf w/crlf`가 나왔고, 위의 복구 절차도 그제야 확정됐다. 결론은 바뀌지 않았지만, 바뀌지 않았다는 사실은 재측정이 알려 준 것이지 첫 측정이 보증한 것이 아니다.

검증: Windows full regression **647/647 PASS**(신규 `acct_pull_body_merges_with_index` — 인덱스 우선·라벨 유지·중복 제거·stale index 가드 네 가지를 함께 고정) · golden은 `version.txt`의 버전 행만 움직였다(`validate`·`census`·`scope`·`status`·`gaps` 출력에 드리프트 없음) · `doccheck` · Node syntax · `git diff --check` · gitattributes 동작은 git 2.46 임시 저장소에서 `git check-attr`과 `git ls-files --eol`로 직접 확인 · release manifest 77 rows, 2회 byte-identical, SHA-256 `b29ab2afae6675c0ab76a49772ed0db873055c55ab23f69e26233dc0b219ca2a`. **`shellcheck --severity=error`는 이 기계에 없어 돌리지 못했다** — 0.7.0의 SC2144가 정확히 그 등급이었고 그 유일한 실행자는 CI이므로, 이 번들의 bash 변경(회귀 케이스 하나)은 push 전까지 그 게이트를 받지 않은 상태다. 스위트 쪽 관찰 하나: `-j6` 한 판에서 `acct_mine_lock_admits_one_writer`가 경과 시간(6s)으로 FAIL했고 단독 실행과 `-j4` 전체에서 PASS했다 — 이 번들은 lock 근처를 건드리지 않으므로 병렬 부하에 걸린 기존 플레이크로 본다. 같은 판에서 스위트는 실행 중 트리가 바뀌자(그 시점의 manifest 재생성) 결과를 섞어 보고하지 않고 폐기했다.

## 0.7.0

**Codex가 Claude Code와 같은 WeaveDoc workflow를 실행하는 첫 dual-harness bundle.** 아홉 skill을 Codex의 project discovery root인 `.agents/skills/weavedoc-*`에 추가하고, `.claude` copy와 shared reference까지 byte-identical하게 고정했다. Release manifest와 `doccheck`가 두 tree를 함께 싣고 recursive compare하므로 한쪽만 바뀐 release는 green이 될 수 없다. Workflow의 판단·artifact·fidelity gate는 하나이고, harness 차이는 runtime adapter에만 남는다.

**Native surface adapter.** `interview [claude|codex]`가 같은 여섯 질문을 각 harness의 schema(`AskUserQuestion` / `request_user_input`)로 출력하며, Codex payload는 stable `id`와 UI가 요구하는 exact ` (Recommended)` suffix를 사용한다. `activate <weavedoc-skill>`은 side-effect-free Codex session handshake다. `.codex/hooks.json`의 `PostToolUse(Bash)`가 session id와 handshake를 결합해 lease를 기록하고, `PreToolUse(Write|Edit)`가 Codex `apply_patch`의 모든 Add/Update/Delete/Move target을 검사한다. 한 patch의 첫 target이 ungated여도 뒤의 guarded target은 숨지 않는다.

**Init·validation·upgrade.** `weavedoc-init`은 `CLAUDE.md`와 `AGENTS.md`에 byte-identical READ pointer를 심고, `.claude/settings.json`과 `.codex/hooks.json`에 각각의 hook pair를 merge한다. `validate`가 `AGENTS-BLOCK-*`와 `CODEX-HOOKS-*` warning을 기존 Claude Code diagnostic과 같은 방식으로 emit한다. Codex에서는 trusted project와 `/hooks` one-time review가 필요하며, 이 platform requirement를 README·FORMATS·WORKFLOW·UPGRADING에 명시했다. 기존 mine schema는 그대로 v3라 data migration은 없다.

**Container 자료의 대조 출발점 — gather의 규칙 둘.** `docx`/`xlsx`/`pptx`/`odt`/`epub`/`zip`은 파일이 아니라 directory다: 본문은 한 part에 있고 embedded media·hyperlink 대상(`_rels/`)·주석·header·변경 이력은 형제 part에 있다. 3단계 Convert는 이제 archive listing을 먼저 돌리고 **끝까지 읽어서** 모든 entry를 처리하거나 `> [note]`에 남기는 이유를 적는다(embedded media는 image와 같게 다루고 본문에서의 위치를 표시한다). 7단계 **Nothing lost**에는 대조의 출발점을 명시했다 — **walk는 원본에서 시작하고 자기 추출 결과에서 시작하지 않는다.** parser 출력을 원본으로 삼으면 parser를 parser 자신으로 검사하는 셈이라 언제나 통과한다: 열지 않은 part는 애초에 비교 집합에 없기 때문이다. 실측(2026-09-07): 한 docx 변환이 `word/document.xml`만 parsing하고 clean으로 끝났는데, 본문 네 지점에 놓인 embedded image 둘을 떨어뜨렸고 같은 파일의 `> [machine-note]`는 인용된 의학 출처에 URL이 없다고 단언했다 — 둘 다 그 run이 이미 출력한 listing 안에 있었다(`word/media/`는 스무 번째 줄 뒤, URL은 `word/_rels/document.xml.rels`). audit line은 문단·표 계수 일치를 근거로 `빠뜨린 절은 없고`를 주장했고, 그 두 계수는 media part를 건너뛴 바로 그 parser가 낸 것이다.

**`.agents/`의 staging 경계.** Codex는 gitignore된 `.claude/commands/`를 자기 skill root로 mirror하므로 `.agents/skills/source-command-*/`가 untracked로 쌓인다. bundle이 싣는 것은 `.agents/skills/weavedoc-*`뿐이고 그것이 정확히 make-manifest.sh의 선택 범위이므로, 같은 경계를 `.gitignore`에도 실어 `git add -A`가 그 28개를 쓸어 담을 수 없게 했다.

**CI lint이 잡은 것 하나 — 이 번들의 Codex lease 케이스.** `[ ! -e "$W/.leasedir"/weavedoc-lease-*.json ]`으로 썼는데 `-e`는 피연산자를 하나만 받는다(SC2144): 여러 개가 맞으면 `test`가 오류로 끝나 가드가 엉뚱한 진단을 달고 발화하고, 하나도 안 맞으면 bash가 패턴을 문자 그대로 돌려주므로 그 경로는 존재하지 않고 — 이 케이스가 원하는 결과에 **아무것도 들여다보지 않은 채** 도달한다. loop으로 바꿔 match 수 전 구간에서 정확해졌고, 그 이름으로 lease 파일 하나를 심으면 red가 되는 것을 실측했다. 이 등급의 유일한 실행자는 CI다(shellcheck은 로컬에 없고 이 기계에는 컨테이너도 없다) — 번들이 push되기 전까지 그 게이트를 한 번도 받지 않았던 것이 이 결함이 남아 있던 이유다.

검증: Windows full regression **646/646 PASS** · 신규 Codex interview/activation/hook/apply-patch multi-target 및 AGENTS/Codex config warning case · 기존 Claude hook/pointer differential case · diagnostic table 양방향 · `doccheck` · Node/bash syntax · `shellcheck --severity=error` · `git diff --check` · release manifest 77 rows, 2회 byte-identical, SHA-256 `d71ad4fa2d9dbc1f3d407e040d8c56dde49a54b4993a9b2251abc78c6e98666b`.

## 0.6.20

**프로세스 사건부터: 5차 리뷰의 수리 여섯(F1~F6)은 6차 리뷰가 돌 때까지 존재하지 않았다.** 세션이 수리 계획을 세우고 "진행할까요"를 물은 채 승인을 받지 못했고, 다음 요청(6차 프롬프트)을 수리 완료로 오독하지 않은 6차 리뷰가 **critical(프로세스)** 로 그것을 잡았다 — reflog·전 브랜치·stash 어디에도 v0.6.20이 없음을 실측하고, F1~F6이 현 트리에 실재함을 양방향(전진·되돌림)으로 재확정했다. 이 번들이 그 여섯과 6차의 신규 아홉을 함께 닫는다.

**5차 F1~F6.** ① fingerprint 케이스에 **hooks 팔** 신설 + `acct_fingerprint_covers_bin`으로 개명 — 0.6.19의 걷기 확장(이 번들 유일의 런타임 수리)에 수정 공격 케이스가 없어, 걷기를 되돌려도 626/626 green이었다(6차 실측). 이제 되돌리면 그 팔이 정확히 red다(실측). ② 검사 15를 **소유자별 토큰 로스터**(9소유자)로 — 5차가 로스터 밖에서 핀 보유 표면 넷(validate-truths·schema·FORMATS·version 출력)을 찾았고, 균일 4토큰 강제는 두 토큰만 든 파일에 산문 왜곡을 강요한다. spec 헤더의 "every live surface" 과대 주장은 "로스터가 곧 census"로 정직화. ③ v2 게이트 케이스에 **해시 assert**(`924e97e`, 두 경로 다) — v1 쌍둥이는 처음부터 `0257167`을 물었는데 v2 쪽은 산문만 물어서, 메시지의 핀을 지워도 판 전체 green이었다(6차 실측 — 주석의 토큰이 파일 단위 grep을 차폐). 이제 지우면 red(실측). ④ 거짓 배선 산문 셋(property 헤더·regress meta 주석·artifact-contracts 완화형) 전부 실행-가능-명세 문면으로. ⑤ validate의 fallback 괄호 둘에 assert + interview standard 서술(0.6.13 소유자 교정을 나르는 유일한 런타임 문자열)에 doccheck 핀. ⑥ CI ctlscan을 bin 전체로.

**6차 신규 아홉.** **①** `version: 0` 광산이 두 게이트('1'·'2' 열거)를 다 지나 **v3 규칙으로 판정**되고 있었다(6차 실측: validate가 v0 광산에 "✓ all checks passed") — 사다리를 수치식으로(v2는 v2 브리지, 2 미만 전부 v1 브리지 먼저), executable spec이 처음부터 선언하던 라우팅에 프로덕션을 맞췄다. 신설 케이스가 옛 사다리에서 정확히 red(실측). **②** delegated gather의 "미비준" 가드가 산문 한 줄뿐이라 승인 전 `map` 실행이 기계 초안을 `stated`로 세탁할 수 있었다 → **`status: collected`가 미비준의 가시적 운반자**가 된다: 등재는 collected로, 배치 승인이 converted로 바꾸며 재선언한다. map은 converted만 읽으므로 구조적으로 닫힌다(새 어휘 0 — 기존 enum·기존 게이트 재사용). FORMATS의 collected 뜻풀이에 실었다. **③** strict gather의 "원문 첨부"가 실행 불가능한 지시였다(형식·위치 무정의 + 자기 행의 note 금지와 충돌) → **`source.raw.md` 두 번째 원본**으로 구체화: intake tree digest가 이미 `source.*` 집합 전체를 묶고, 첨부가 기계 턴을 나르므로 note 금지와의 충돌도 해소된다. **④** ctlscan 로스터에 **templates·FORMATS·READ** 추가(CI·로컬 쌍둥이 둘 다) — 오염된 claude-block은 init이 다운스트림에 심고 validate의 byte 대조는 양쪽 다 오염이라 통과하는 자리다. **⑤** push 트리거에 `fix/**` — 아홉 번들이 수동 dispatch로만 CI를 받았고 lint 실패 둘이 정확히 dispatch 한 박자 늦게 발견됐다. **⑥** READ.md의 기계 리더 문장이 "넷 다 모든 장부"라는 과대 주장이었다 → 도구별 소유 축으로 정정 + "소유하지 않는 축에 대한 침묵을 clean으로 읽지 말라"를 명시. **⑦** README의 interview 요약에 authority 질문 보강. **⑧** 이주기 케이스 삭제가 남긴 고아 fixture `mk_v2mine`(~30줄)과 "the v2→v3 migrator" 섹션 헤더 삭제 — 호출처 0 실측. **⑨** CI 문법 검사도 bin 전체 find로(hooks가 빠른 lint 팔에서만 눈멀어 있었다).

**케이스 +1(627), 검사 15 재구성·14b 핀 +1, 되돌림 red 3방향 실측(걷기·해시·사다리). 런타임 변경 셋**(게이트 사다리 둘·fingerprint 걷기는 0.6.19 유지) — fingerprint 이동(golden 갱신). 사이클 회계: 6차는 수리 부재를 잰 라운드이므로 카운터 논의 자체가 성립하지 않았고, 이 수리 뒤의 다음 콜드 라운드가 다시 첫 클린 후보다.

## 0.6.19

**4차 콜드 리뷰(3차 수리의 재검): ⑯⑰⑲⑳ 성립, ⑱은 집행 성립에 잔해 넷 — should-fix 4·nice 2, critical 0.** 여섯 전부 재측정으로 확정됐고 이 번들이 닫는다. 네 라운드째 같은 패턴이다: 결함은 수리가 만진 축의 나머지, 특히 수리가 쓴 산문에서 났다.

**① "살아 있는 절반"의 정체 — 정직한 헤더 + 브리지 핀 동기 검사(doccheck 15).** 0.6.18의 artifact-contracts 헤더는 "production actually reads — the version gate resolves through here"라고 썼지만 실측 importer는 **0개**였다. 라이브 게이트(mine.mjs·validate)는 자체 문자열로 돌고, `924e97e`는 라이브 메시지 일곱 곳에 이중 스펠링로 흩어져 있으며 일치 검사가 없었다 — 헤더를 믿고 상수만 고친 유지보수자는 프로덕션이 따라온다고 믿게 되는, cite-a-file-to-prove-a-wrong-rule 위험이 그 규칙을 쓴 파일 자신에게 있었다. 헤더는 사실대로 다시 썼다: 이 모듈은 **게이트 규칙의 실행 가능한 명세**이고 property 드라이버가 유일한 실행자다. 그리고 검사 15가 두 스펠링을 묶는다 — 네 토큰(`v0.5.21`·`0257167`·`v0.6.14`·`924e97e`) × 다섯 소유자(spec·mine.mjs·validate·UPGRADING·README, README에는 v1 commit을 채워 균일하게), 어느 방향의 드리프트든 red(실측). 게이트를 모듈로 재배선하는 구조적 해법은 별도 번들감으로 남긴다.

**② 같은 클래스의 네 번째 자리 — 검사 14b.** 스킬(1차) → 엔진(3차) → 그리고 이번엔 FORMATS의 축 계약 문단·plan stanza와 **init이 모든 새 광산에 복사하는 템플릿 주석 둘**. 실측: 네 곳의 absence fallback을 뒤집고 FORMATS의 키를 개명해도 판 전체 green이었다. 핀 여섯 신설(FORMATS 넷: 키+세 낱말·fallback·무명결정·상속 / 템플릿 둘: fallback), 뒤집기 red(실측). 부수 사건 하나 기록: 새 핀 하나가 `- `로 시작해 grep이 **옵션으로 파싱**했고(gnu grep "unknown option"), 그 오류의 rc가 `|| say`를 태워 **가짜 red**를 냈다 — red/green 실측 단계가 잡았고 `--`(옵션 종료)로 수리. 핀 문자열은 파일 문면에서 오므로 대시로 시작할 수 있다는 것, 이 하네스의 다음 핀 작성자를 위한 교훈이다.

**③ fingerprint가 라벨과 같아졌다.** 걷기가 entrypoint+`lib/`뿐이라 **`bin/hooks/`(enforcement 게이트)가 0.6.9부터 지문 밖**이었다 — hooks만 다른 두 설치가 같은 지문을 찍고, "compare this, not just the version"이 그 지점에서 거짓 보증이었다. 0.6.18 주석은 그 위에 "라벨과 정확히 일치"를 새로 주장했다. 걷기를 `bin/` 전체로 넓혀 라벨이 참이 됐고, fingerprint가 이동했다(golden 갱신).

**④~⑥ 산문 셋.** tests/README의 두 문단 재작성 — property 드라이버 서술을 은퇴 사실대로, manifest 행은 고정 수치 관행을 끝내고 파일을 정본으로("21개"와 "64개"가 각각 다른 시점의 스냅샷인 채 낡아 있었다). NEXT_IMPLEMENTATION_PLAN의 처분 표에 은퇴 시점 한 줄. probe 주석에 반쪽 교훈 명시 — 키는 schemas 나무를 계속 걷지만 manifest는 더 안 실으므로, 계약 재추가 시 manifest glob 복원이 함께다.

**케이스 수 불변(626), doccheck 검사 15 신설 + 14b 확장(핀 여섯), red 실측 2방향.** 사이클 회계: 재검이 신규를 냈으므로 카운터는 여전히 0이다.

## 0.6.18

**3차 콜드 리뷰(2차 수리의 재검): ⑩~⑮ 여섯 수리는 전부 성립, 신규 should-fix 4·nice 1.** critical 0. 다섯 전부 재측정으로 확정됐고 이 번들이 닫는다. 넷은 두 라운드가 못 본 것, 하나는 ⑪ 수리의 옆 문장 — 세 라운드 연속으로 같은 형태다: **결함은 수리가 만진 축의 나머지에서 난다.**

**① 열 번째 소유자.** 권한 축의 소유자는 아홉 스킬이 아니라 열이었다 — 판정자의 finalize 권한을 지배하는 reviewers.md의 레벨 훅은 자기 문면을 갖고 있어 아홉 사본의 상호 대조가 한 번도 덮지 않았다. 실측: reviewers.md만 `authority`→`authority_level`로 바꿔도, 레벨 낱말을 바꿔도 전부 green이었고 regress에 reviewers.md를 읽는 케이스도 0건이었다. 검사 14에 **엔진 훅의 요소 핀 여섯**(FINALIZE 문장·키 읽기·absent=standard·strict의 finalize 0·delegated 전권·43행 한정)을 직접 실었고, 단독 개명이 이제 red다(실측). 주석의 "NINE owners"도 열로 고쳤다.

**② 핀 밖 계약 요소.** 검사 14의 핀은 키+세 낱말만 잡아서, 아홉 사본 동시 `absent means standard`→`strict` 치환이 green이었다(실측 — 거울은 유지되고 핀 문장은 안 건드리므로). 그 fallback은 **키 없는 광산 전부의 실효 레벨**을 정하는 문장이다. 공유 서두에 **요소 핀 셋**(absence fallback·override 범위·무명결정 fallback)을 실었다 — 거울이 아홉에 전파하므로 서두 한 번이면 된다. 같은 치환이 이제 red다(실측).

**③ schemas/v3 삭제 — 소유자 재정 (a).** "v3 계약"으로 동결·번들되던 파일이 폐기된 모델을 계약으로 선언하고 있었다: `truth.fm.required`에 v3가 구조 오류로 막는 `status`, v2 시체 필드 셋이 optional, role-rank 뜻의 `authority`, 은퇴한 `attribution` — 라이브 schema가 네 축 움직이는 동안 이 표면만 스크럽에서 빠졌고, manifest에 실려 배포되고 있었다. Phase 2는 오지 않았고 유일한 실행자는 자기 property 테스트였다 — **이주기와 같은 판단으로 은퇴**: 파일과 함께 Phase-1 role-계약 장치 전체(CONTRACT_FILE·ADAPTER·contractFileFor·role 조립·loadArtifactContracts)를 artifact-contracts.mjs에서 절제하고, property 파일은 살아 있는 절반(버전 협상·브리지 핀·지원 집합)만 남겨 groups=9 cases=212 → **groups=2 cases=25**. fingerprint의 versioned-contract 걷기도 걷어냈다(라벨 그대로 bin+schema). manifest 경로·필수 가드, CI ctlscan 로스터, control-char 케이스(이제 `.weavedoc/schema`만, 존재 가드 유지), resume 키 probe(사건 특정 파일 → schema 옆의 새 파일로 일반화), seal-check 사본 둘이 따라 움직였다. 실광산에는 배포된 사본이 남아 있다 — **다음 배포 때 `.weavedoc/schemas/` 삭제**(fingerprint 걷기가 사라져 잔존 사본이 지문을 오염시키지는 않는다).

**④ FORMATS의 override 열거에 review 추가.** "plan, write, refine, its consecration"이 판정자 권한이 override를 읽는 단계(review)를 빠뜨려, reviewers.md 훅과 계약 문서가 다른 답을 주고 있었다. **⑤ ⑪ 수리의 옆 문장** "Nothing is routed to the human"에 레벨 한정 — strict에서는 강등 자체가 이미 상신됐다는 절을 달았다.

**회귀: 검사 14에 핀 아홉 신설(서두 요소 3 + 엔진 요소 6), red 실측 2방향(엔진 단독 개명·아홉 사본 fallback 치환). 케이스 수 불변(626), property 총계 재핀.** 삭제의 소해에서 스위트가 이 세션을 두 번 잡았다: resume 키 probe의 첫 재작성이 배포되지도 키에 덮이지도 않는 파일(`.weavedoc/` 최상위 stray)에 대한 커버리지를 단언해 **probe 자신의 주장이 거짓으로 red**가 났고(수정: 키가 계속 걷는 schemas 나무를 사본 안에 부활시켜 원래 교훈 그대로 재다), scratch repo의 mkdir에서 schemas 경로를 지우면서 `.weavedoc` 생성까지 딸려 나가 staging이 깨졌다(수정: 명시 생성). 사이클 회계: 재검이 신규를 냈으므로 카운터는 여전히 0이다.

## 0.6.17

**2차 콜드 리뷰(수리 재검 방식 — 0.6.12가 규격에 실은 그 사이클대로): 아홉 수리는 지적된 자리에서 전부 성립, 그러나 세 수리의 옆자리에서 should-fix 3·nice-to-have 3.** critical 0. 발견 여섯 전부 재측정으로 확정됐고(핵심 주장인 "레벨 낱말 아홉 동시 sed가 green"은 worktree 실측으로), 이 번들이 닫는다. 셋의 공통 형태는 **수리 규약 위반의 자기 사례**다 — 0.6.16의 수리가 주석·훅·로스터에서 "문장 전체 재독·수정 후 전체 대조"를 안 지킨 자리들이다.

**① 검사 14 앵커에 세 레벨 낱말 포함.** 0.6.16의 앵커는 키 이름만 고정했고 그 주석은 "enum 루프가 낱말을 같은 방식으로 앵커한다"고 주장했는데 둘 다 반쪽이었다 — 그 루프는 schema를 doccheck 자신의 목록에 앵커할 뿐 스킬 문면은 어느 방향도 안 본다. 실측: 아홉 사본 `delegated`→`autonomous` 동시 sed가 doccheck green으로 통과했다(1차 4번과 같은, 가드의 주석이 코드보다 넓게 주장하는 클래스). 핀을 'Read `authority` … `strict` | `standard` | `delegated`' 전체로 늘려 키와 낱말을 함께 앵커했고, 같은 sed가 이제 아홉 줄 red다(실측). 주석은 실측대로 다시 썼다.

**② reviewers.md의 훅 위 무자격 문장.** §Findings format의 "the defender may finalize on its own"(형식 강등)이 레벨 한정 없이 훅의 범위("Everything below") **위**에 남아, strict 광산의 판정자가 strict가 금지한 드랍을 이 문장으로 수행할 수 있었다 — 1차 3번과 같은 클래스가 같은 파일의 다른 절에 남은, 정확히 "지적된 자리 옆의 반 문장". standard·delegated 한정을 달고 strict의 전건 상신을 명시했다.

**③ reader lock 로스터에 소비자 최전선 셋.** "read-only commands must run untouched"를 선언하는 로스터에 `pull`·`impact`·`conflict list`가 없었다 — 조건부 writer 셋 중 둘만 read-only 모드가 방어받는 비대칭 포함. `MUTATES.conflict`가 `() => true`로 단순화되는 류의 회귀에서 `conflict list`가 gate에 잡혀도 스위트 전체가 green이었다. 세 leg 추가.

**나머지 셋(nice).** schema의 `intake.ledger.declarations`가 intake의 세 낱말 중 둘만 싣고 있었다 → `anchored` 추가 + **서술 키임을 명시**(소비자 0건 실측 — "wire it or say it is descriptive"라는 schema 헤더 자신의 규칙 위반이었다). validate·census의 `--anchor-existing` 안내가 인자 없는 철자라 그대로 실행하면 usage 거절이었다 → scope의 완전형(`"<what you are vouching for>"`)으로 통일. lock.mjs 헤더의 이중 주어 흉터와 intake 누락 → 문장 복원("attest and intake (and the retired migrator's transaction did too)").

**사이클 회계.** 1차 수집 9 → 수리(0.6.16) → 재검이 수리 옆자리에서 6을 냈으므로 카운터는 0으로 돌아갔고, 이 수리 뒤의 다음 콜드 라운드가 첫 클린 후보다. 626/626.

## 0.6.16

**미발행 다섯 번들(0.6.11~15)에 대한 콜드 리뷰가 should-fix 8건·nice-to-have 1건을 냈고, 9건 전부 재현으로 확정됐다(1건은 세부 정정: "anchored ≠ verified" 핀은 실제로는 대문자 영문으로 2건 살아 있었다).** critical 0. 측정 주장(케이스 산술·fingerprint 체인·red 실측·"회귀 케이스 0건" 주장)은 전부 리뷰어의 재현으로 성립했고, 발견은 골격이 아니라 가장자리 — **은퇴·개명의 스크럽이 놓친 표면과, 삭제·주석이 만든 감시 공백** — 에 몰렸다. 이 번들이 그 9건을 닫는다.

**스크럽 잔재 넷.** ① 살아 있는 출력 셋이 은퇴한 명령을 지시하고 있었다: `MAT-UNDECLARED`의 backlog 안내(→ `--anchor-existing`), `TRUTH-V2-FIELD`의 "run weavedoc upgrade"(→ v0.6.14 브리지 핀), ledger lock held 메시지의 writer 목록(→ attest·intake). census의 쌍둥이인 validate 쪽을 0.6.15의 소해가 놓친, 이 저장소가 이름 붙인 "쌍둥이가 받은 방어를 안 받은 장부" 클래스다. cmd-intake의 현재형 이주기 주석도 과거형으로 옮겼다. ② METHODOLOGY의 knob 목록이 은퇴한 `conflicts.attribution`과 `authority`의 **옛 뜻(role precedence)** 을 가르치고 있었다 — "One word, one meaning"을 선언한 번들이 낱말의 옛 뜻을 산 문서 한 장에 남긴 것. 새 뜻(누가 결정하나)으로 교체. ③ reader lock 로스터의 `upgrade --check`·`--dry-run` 두 leg는 usage 거절 출력에 'mine lock'이 없어 **0회 의미 실행으로 green**이었다 — 이 스위트의 1번 교훈 클래스. 제거. ④ plan의 "ask until all answered" resolve 표에 authority 질문이 없었다 — 세 곳이 "plan이 묻는다"고 약속하고 표는 안 묻는, 축을 실은 번들 안의 한쪽 소비자. 행 추가.

**engine이 안 배운 열째 소비자.** 0.6.13이 아홉 스킬에 Authority 절을 실으면서 공유 engine(reviewers.md)을 빠뜨렸고, 그 결과 판정자의 recorded-elsewhere 닫기가 engine 문면상 레벨 무관이었다 — strict 광산에서 engine대로 도는 판정자는 strict가 금지한 닫기를 수행한다(two-documents-two-answers). §Over-strictness triage 서두에 레벨 훅을 실었다: 본문 서술 = standard, `strict`는 아무것도 finalize하지 않고(권고는 쓰되 전 항목 사용자 목록으로), `delegated`는 기각 포함 전권. 레벨이 옮기는 것은 finalize 권한뿐, 사실은 어느 레벨에서도 사실이다.

**감시 공백 셋.** ① 검사 14는 아홉 사본을 서로만 대조해서, **아홉 전부의 동시 키 개명이 green으로 통과했다**(리뷰어 실측 — 이 축은 한 주 안에 실제로 한 번 개명됐다). 서두의 READ 문장을 schema의 키 이름에 앵커하는 핀을 추가했고, 아홉 동시 sed가 이제 아홉 줄의 red를 낸다(실측). 상호 대조는 "서로 같음"만 증명한다 — 앵커 없는 거울 아홉은 한 결함의 아홉 사본이 될 수 있다. ② 0.6.15가 "report 의무는 scope·census에 산다"고 선언하고 카운트만 핀했다: scope의 비용 문장("leaves no trace"·"An anchor ADOPTS whatever is on disk")과 census의 신설 안내("riskiest first"·"bind the whole backlog")를 그 버킷이 0이 아닌 케이스에 핀으로 실었다. ③ writer lock 로스터가 "full MUTATES table"을 주장하며 8 중 6만 돌리고 있었다(0.6.15의 수선이 만든 허위 주석) — alloc·conflict leg를 추가해 여덟 전부가 됐다. lock이 dispatcher에서 switch보다 먼저 잡히므로 존재하지 않는 entry를 지목하는 conflict leg도 합법이다.

**브리지 커밋의 CI 공백(nice-to-have)** — v2 광산이 정본으로 안내받는 체크아웃 `924e97e`(v0.6.14)는 로컬 Windows 650/650만 있고 3-OS 기록이 없었다. 임시 ref로 dispatch를 한 번 돌려 닫았다(run 기록은 ref 삭제 후에도 남는다).

**회귀: 신설 핀 7(비용 문장 2·안내 문장 2·undeclared 버킷 1·검사 14 앵커 1·로스터 2 leg), 제거 2 leg, 수선 로스터 8/8.** 626/626.

## 0.6.15

**소유자 재정: "호환이나 마이그레이션 툴킷이 있는 것도 지금 레벨에서는 의미가 있나 싶어."** 실측이 재정을 지지한다. v2→v3 이주기의 수요자는 "아직 v2인 광산"인데, 유일한 실광산은 이미 이 도구로 이주를 마쳤고, 미래의 사용자는 현행 스키마에서 시작하므로 v2 광산을 가질 수가 없다. 영원히 손님이 없는 코드였다 — 전용 776줄(이주기 611 · fault-injection 85 · UPGRADING 80)과 그것만 지키는 회귀 케이스들.

**은퇴 방식은 v1 경로가 만든 선례 그대로: 마지막으로 실은 번들에 핀.** v2→v3 브리지 = **v0.6.14 (commit `924e97e`)**. `cmd-upgrade.mjs`·`upgrade-faultinject.mjs` 삭제, dispatch·USAGE·헤더 로스터·MUTATES 표에서 제거. **버전 게이트는 은퇴하지 않는다** — v2 카드는 v3 필수 키를 전부 만족해서 게이트가 없으면 깨끗하게 오통과하는 안전 축이므로, v2 광산은 이제 그 체크아웃으로 거절되고(mine.mjs·validate·artifact-contracts의 세 사본이 전부 브리지를 지목하며, `V2_BRIDGE` 상수가 `V1_BRIDGE` 옆에 산다), v1 광산은 종전대로 v0.5.21을 먼저 밟는다. 진단 코드 `VER-V2-UPGRADE`·`VER-V1-BRIDGE`는 이름을 유지한다 — 안정 코드가 계약이고, 바뀐 것은 메시지가 가리키는 문이다.

**이주와 무관하게 살아 있는 것을 정확히 갈랐다.** ① `legacy-unbound` 행 — 실광산의 실제 역사라 리더(`scope`·`census`·`validate`)는 전부 존치, mint하던 도구만 사라진다. 이 리더들과 anchor 경로를 검증하던 케이스 4건은 설치 단계(이주기 실행으로 행을 심던 것)를 **이주기가 쓰던 바이트 그대로의 직접 행 작성**으로 바꿔 존치했다 — 살아 있는 기능의 테스트는 살아야 한다. ② `intake --anchor-existing` — intake의 것이라 그대로. ③ 버전 게이트 — 안전 장치라 그대로. ④ 부재 허용(`MAT-UNDECLARED` 경고 등) — 기록 원칙이라 그대로.

**출력과 산문의 스크럽.** `census`의 undeclared 안내가 이주기 대신 intake의 두 경로(위험 순 개별 선언 · `--anchor-existing`)를 가리키고, `STATE-MISSING`·`VER-DISAGREE` 문구에서 이주기 언급을 걷어냈다. 이주기를 현재형으로 서술하던 주석·FORMATS·스킬 문장은 과거형으로 옮겼다 — 측정 기록 자체는 그대로다(기록을 grep에 맞춰 고치는 것은 위조라는 doccheck 9의 규칙 그대로). UPGRADING.md는 두 브리지 핀을 담은 짧은 문서로 재작성했고, README의 upgrade bullet은 핀 안내로 교체했다.

**케이스 24건 삭제(이주 전용 22 + backfill 경로 2) · 4건 전환 · 2건 수선(mine lock 로스터에서 이주기 교체, artifact 계약 property의 v2 라우팅 단언을 브리지로) · 1건 꼬리 절제.** 650 → 626. 스키마 변경 없음(주석만), 명령 하나 삭제, 마이그레이션 없음 — **마이그레이션이 없다는 것이 이 번들의 내용이다.**

## 0.6.14

**소유자 재정이 전제를 걷어냈다: "이걸 쓰는 사람이 아직 나 빼곤 단 한사람도 없고, Echo 빼고는 쓰고 있는 광산조차 없어."** 0.6.13이 새 축의 이름을 `authority_level`로 돌아간 이유는 v2 잔재 `authority`와의 충돌 회피였는데, 그 잔재를 지키는 유일한 근거가 "마이그레이션된 광산의 유효성"이었고, 실측상 그런 광산이 없다. 유일한 실광산의 frontmatter에 그 줄은 없고(0.6.13 절의 "기존 광산마다 그 줄이 있다"는 서술 오류였다 — 그 절에서 정정했다), 남은 것은 본문 주석 하나뿐인데 그 주석은 v3가 통째로 지운 "기계적 충돌 해소"를 설명하는, 이 일과 무관하게 이미 틀린 문장이다.

**그래서 시체를 은퇴시키고 낱말을 새 축에 줬다.** ① `project.md`의 `authority`(v2 role-rank 목록): schema optional 목록에서 삭제, `PROJ-AUTHORITY` 검사와 진단 코드 삭제, project.md 템플릿의 `authority: []` 줄 삭제, FORMATS bullet 삭제. ② `conflicts.attribution`(v2 병기 사전 허가 잔재): enum과 검사 삭제 — 병기가 per-entry 사용자 재정이라는 규칙 본문은 그대로다. **어느 쪽도 회귀 케이스가 하나도 없었다** — 그 검사들이 지키던 대상이 없었다는 뜻이기도 하다. ③ 새 축 개명: `authority_level` → `authority`(config 키·plan frontmatter·아홉 스킬의 Authority 서두·인터뷰 문서·doccheck 검사 14·회귀 케이스 셋), 진단 코드 `PLAN-AUTHORITY-LEVEL` → `PLAN-AUTHORITY`. 값과 동작은 0.6.13 그대로다: `strict | standard | delegated`, 부재 = standard, 낯선 값만 차단, upgrade는 아무것도 안 쓴다.

**미발행이라 싼 일이고, 그래서 지금 했다.** 태그 뒤였다면 이 개명은 마이그레이션 항목이 됐을 것이다. 이 번들이 건드리지 않는 한 줄이 남는다: 실광산 project.md의 본문 주석(role rank 설명)은 광산 쪽 파일이라 다음 배포 때 지우는 것이 맞다.

**스키마 변경: 삭제 셋·개명 둘, 마이그레이션 없음** — 지운 키는 어느 광산에도 없고, 개명된 키는 이 브랜치에서 태어나 어디에도 배포된 적이 없다. 650/650.

## 0.6.13

**소유자 재정 셋이 한 대화에서 나왔고, 셋 다 기계와 사용자 사이의 경계를 정한다.** 누가 결정하는가(권한 레벨), 기계가 무엇을 읽는가(조회 규율), 기계가 무엇을 말하는가(보고 규율).

**① 권한 레벨 — 새 config 축 `authority_level`.** 소유자 문면: *"기계와 사용자가 각각 어디까지 권한을 가지고 결정할지, 문서가 어떻게 관리될지 정하는 레벨이 필요해. 문서마다 토씨 하나의 중요성이 다르거든."* 지금까지 config의 축은 전부 검증 쪽이었다 — `verify.strength`(얼마나 막나)·`scale`(검사자 몇 명)·`conflicts.detection`·`fidelity.completeness`. **"누가 결정하나"를 정하는 축은 없었고**, 기계-사용자 경계는 스킬 산문에 하드코딩돼 계약서 광산과 세계관 노트 광산이 같은 경계로 돌았다. `strict | standard | delegated`, 기본 `standard`, **검증 강도와 직교한다**(`strict`+`light`="얕게 검사하되 서명은 전부 사용자", `delegated`+`full`="가장 깊게 검사하되 판정은 기계" 둘 다 성립하는 설정이다). 아홉 스킬이 각자 자기 행을 `## Authority` 절에 싣고, 공통 서두는 아홉 사본 **바이트 동일**이다(doccheck가 대조한다). 문서별 override는 `plan.md` frontmatter의 같은 세 값이고, plan 인터뷰가 묻는다.

**키 이름이 `authority`가 아니었던 이유는 v2 잔재와의 충돌 회피다.** `project.md`의 `authority`(role rank 잔재, legacy-inert)가 규격·validate·FORMATS에 다른 뜻으로 등록돼 있어서 한 낱말이 두 뜻을 갖게 되기 때문이었다. (이 절의 첫 판은 "템플릿이 심어서 기존 광산마다 그 줄이 있다"고 적었는데, 0.6.14에서 실측하니 실광산 frontmatter에 그 줄은 **없었다** — 서술 오류였고, 그 실측이 0.6.14의 개명으로 이어졌다.)

**소유자 교정 둘이 초안 표를 바꿨다.** 보고서의 레벨 표는 기계 초안이었고, 두 지점이 교정됐다. 첫째, 소유자가 *"나는 지금이 strict인 줄 알았어. 기계가 선택지를 제공해서 사용자가 선택한 항목도 나한테 하나하나 다시 다 물어보더라고"*라고 지적했다 — 초안 표가 **작성 권한 축만 그렸고 확인 축을 빠뜨렸다.** 현행 규격은 `adopted` 값을 델타에서 항목별로 강조하고, 일괄 통과한 뒤에도 다음 델타에 다시 나열한다. 그래서 작성 축은 standard인데 확인 축은 strict처럼 동작하고 있었다. 둘째 교정이 그 해법이다: *"사용자가 뭔가를 선택해서 그걸 적용했는데 그게 잘 적용되었는지 확인시켜주려면 그자리에서 말해줘야지."* **전 레벨 공통으로 적용 시점에 결과 문면을 보여 주고, `standard`에서는 그것으로 끝난다** — 사용자가 보이는 교환에서 고른 값은 델타에 목록으로만 실리고 다시 묻지 않으며, 개별 확인은 기계가 단독 판단한 것(계산값·기계가 굳힌 서술·기계가 만든 부정 명제)에만 남는다. 일괄 통과 항목의 재나열은 `strict`에서만 유지된다. 원래 재확인 제도의 목적은 선택의 재론이 아니라 **전사 확인**이었고(기계 제안 158cm가 사용자 값과 구별 불가하게 저장된 사건, 사용자 발언이 기록 중 다른 사실에 잘못 붙은 사건), 맥락이 살아 있는 적용 시점이 그 확인에는 더 강한 자리다. 보호는 유지되고 마찰만 빠진다.

**map의 standard 칸 두 곳은 현행 동작대로 완화해 적었다** — provenance 라벨은 기계가 규칙대로 붙이고(validate가 강제한다), 삭제는 종류로 갈린다(근거 없는 카드의 위생 삭제는 기계+기록, 살아 있는 사실의 폐기는 사용자). 이 완화 덕분에 **"기존 광산 = standard = 현행 그대로"가 성립해서 upgrade 영향이 0이다.** 초안 문면 셋도 정밀화했다: strict gather의 note 금지는 쓰기 대조 줄을 예외로 두고(그 줄은 기계 framing이 아니라 감사 기록이며, 없으면 미감사로 읽힌다), strict map의 "본문 문면 그대로"는 전문 아티팩트가 깨지지 않도록 "본문의 축자 발췌, 재서술 금지"로 적었으며, delegated gather의 사후 승인은 **승인 전까지 자료가 미비준**임을 명시했다(그러지 않으면 v0.6.11이 세운 "승인이 stated 서명을 만든다"가 그 구간에서 정의되지 않는다).

**② 조회 규율 — 감사기록은 문제 분기에서만.** 소유자 문면: *"뭔가를 찾을때 감사기록은 찾지 않고 현재 광산에 있는 데이터들만으로 판정하고, 거기에 문제가 있을때만 감사기록을 뒤져야할것 같아. 안그러면 감사기록이 너무 늘어나서 컨텍스트가 오염돼."* 이 원칙의 절반은 이미 있었다 — search shield가 원문을 내용 검색에서 가리고, READ.md의 소비자 규약이 변환 이력을 시야 밖에 두며, changelog는 어떤 검사 코드도 읽지 않는다. **비어 있던 절반은 작업 중인 에이전트의 시야였다.** READ.md 규칙 1의 audit layer 문장을 넓혀서 `changelog.md`·verify.md의 라운드 이력·두 장부를 같은 층으로 이름 붙이고, 이 조항이 파이프라인 실행에도 걸린다고 명시했다. 경계는 "누가 읽느냐"가 아니라 **"무엇이 나오느냐"**로 그었다: `validate`·`scope`·`census`·`status --open`은 장부를 전부 읽지만 산문이 아니라 계수와 이름을 돌려주므로 그대로 두고, 금지되는 것은 산문 단위로 장부를 퍼 오는 행위다. 실측 근거는 이 프로젝트 자신이다 — 실광산의 changelog는 보고서가 L1605를 인용할 만큼 길다. v0.6.12의 판정자 닫기 규칙(T1)은 이 규율과 어긋나지 않는다: 지적이 제기된 뒤의 문제 분기이고, 요구하는 것이 파일 전체가 아니라 `grep` 한 줄과 그 계수다.

**③ 보고 규율 — 내용으로 말하고 번호는 뺀다.** 소유자 문면: *"자꾸 특정단계에서 m12가 이렇고 t03이 이렇다 하는데 나는 그 내용을 알수 없거든. 일일이 들어가봐야 알지."* 규격이 **정반대로** 적혀 있었다 — 여덟 스킬이 공유하는 "Surface, don't point" 조항이 열린 항목을 "무엇인지(id가 있으면 id)"로 적었고, verify의 확인 단계 1번은 한 줄의 순서를 "id · provenance · claim"으로 못박았으며, 미검증 보고 예시조차 `미검증 1 (m016)` 모양이었다. 이제 사용자에게 가는 문장에서 신원은 **언제나 내용**이고(항목이 많으면 압축하는 것은 설명의 길이이지 설명의 존재가 아니다), 지목이 필요하면 광산 handle을 흘리는 대신 그 메시지 안에서 번호를 매긴다. **기계 층은 불변이다** — frontmatter·coverage·changelog·장부·문서의 인용 주석은 전부 id로 돈다. 마침 그 경계에 이미 번역 단계가 있어서(`status --open` 출력을 붙여넣지 말고 답변 언어로 다시 렌더링하라는 규칙), id를 내용으로 푸는 일이 그 자리에서 일어난다.

**런타임 변경 — 이번에는 바이트가 움직인다.** schema에 `config.enum.authority_level`·`config.toplevel`·`plan.fm.optional` 세 줄, validate에 검사 둘(config는 `CFG-ENUM`, 문서 override는 신설 `PLAN-AUTHORITY-LEVEL`), init 인터뷰에 문항 하나(5→6, 배열은 여전히 2 — 캡이 4라 3+3으로 들어간다). **낯선 값만 막고 부재는 허용한다**: 모든 기존 광산이 이 축보다 앞서므로 필수 키로 만들면 전부를 한꺼번에 빨갛게 만든다(`MAT-UNDECLARED`·`CLAUDE-BLOCK-STALE`이 이미 든 판단). 반대로 낯선 값을 차단하는 것은 같은 논리의 다른 쪽이다 — 인식 못 하는 레벨은 knob을 안 쓴 광산이 아니라, 아무것도 정의하지 않은 낱말을 아홉 스킬이 각자 해석하는 광산이다. `upgrade`는 아무것도 안 쓴다: 쓰인 값과 없는 값은 **누가 골랐는가**에서 갈리고, 그 구별이 이 축에서 유일하게 중요한 것이다.

**회귀 6건 신설.** validate 3건(낯선 config 값 차단 · 부재는 초록·침묵이고 선언은 초록·무경고 — 후자는 `config.toplevel` 누락이 만드는 "enum은 통과시키면서 같은 실행이 knob이 아니라고 말하는" 상태를 잡는다 · 문서 override의 낯선 값 차단), doccheck 검사 14(아홉 Authority 서두 **바이트 대조** + 세 레벨 낱말이 schema의 것과 같은지 + 두 템플릿 + id 규율·조회 규율 각 한 핀). 인터뷰 케이스 둘은 문항 수와 header→schema 매핑을 따라 갱신했다. 바이트 대조가 실제로 재는지는 한 사본을 어긋나게 해 확인했다.

## 0.6.12

**소유자 발안(2026-08-28)이 verify 루프의 순서를 재설계했다: "일단 문제를 몇 라운드에 걸쳐서 최대한 다 긁어모으고, … 적절한 등급 산정을 하고, 그다음 수정 라운드."** 현행 루프는 라운드마다 발견과 수정을 교대했고, 같은 날의 실측 사이클(4라운드·차단 19건)이 그 구조의 비용을 끝까지 쟀다 — **차단 19건 중 11건이 수리가 만든 것**이었고, 원본 결함의 발견은 사실상 R1에서 끝났으며, 발견 쪽에는 관문(연속 클린)이 있는 반면 결함이 실제로 태어나는 수정 쪽에는 아무 기준이 없었다. 연속 클린 카운터는 자기 전제도 깨고 있었다: "같은 것에 같은 질문"을 전제하는데 step 0이 고정하는 것은 `source.*`뿐이라, §7이 지시하는 라운드 간 수리가 `converted.md`를 매 라운드 움직였다.

**§One round가 §One cycle이 됐다: 수집 → 정리·등급 → 수정 → 수정 재검.** 수집은 수정 없이 같은 바이트에 콜드 라운드를 돌리고(새 발견 0이 연속 2회면 마름 — 실측상 2~3라운드; PARTIAL을 낸 라운드는 마름 짝으로 안 센다 — 안 보인 검사는 보인 부재가 아니다), 라운드 사이에는 발견 목록을 do-not-raise가 아니라 **"이 목록에 없는 것을 찾아라"**로 넘긴다 — 다른 렌즈의 재도달은 중복이 아니라 실재의 방증이다(실측 R4 A). 정리·등급은 방어자가 전체 목록을 한 번에: 라운드별 판정이 구조적으로 못 보는 **부류**가 전체 목록에서는 처음부터 보인다(실측: 한 부류가 네 라운드에 걸쳐 한 건씩 나와 매번 개별 수리를 받았고, 이름은 사후에야 붙었다). 수정은 부류당 한 번, 재검은 **전체 읽기**다 — 부류 목록은 "여기를 더 깊이"지 "여기만 읽어라"가 아니다(실측 R4 B: 지적이 가리킨 자리 **옆** 반 문장에 결함이 남았고, diff 한정 검사는 정확히 그것을 못 본다). validate 실패 즉시 수정 예외는 유지된다 — 봉인이 깨진 채로는 수집 자체가 성립하지 않는다.

**`repeat`·`max_rounds`는 config 무변경, 의미만 옮겼다.** `repeat`는 수정 재검 단계의 관문이 됐다 — 고정된 바이트에 연속 `repeat`회, 카운터의 원래 전제가 구조로 복원된다(재검 라운드 사이에는 아무도 대상을 안 고친다). 발견이 나오면 정리·등급으로 되돌아가고 카운터는 0, bar-crossing 리셋 규칙도 그대로 재검 단계에 산다. `max_rounds`는 사이클 전체 예산이 됐다 — 수집이 2~3에 마르므로 예산의 대부분이 재검으로 간다: **검증 강도가 결함이 태어나는 자리로 간다.** 아무것도 못 찾은 사이클은 마른 수집 라운드 자체가 움직이지 않은 바이트 위의 클린 라운드라 `repeat`로 센다. 서술자도 같이 옮겼다(FORMATS의 verify.md 계약과 config 절이 재배치를 명시한다). **옛 §One round대로 기록된 라운드는 유효한 역사다** — 장부(verify-ledger.tsv·verify.md)는 형식이 한 글자도 안 바뀌었고 attest·scope·validate는 그대로 돈다; 새 구조는 다음 사이클부터다.

**수정 규약 4조.** ① 빼기 우선 — 이번 사이클에서 살아남은 수리는 전부 치환·삭제였고 다음 라운드 지적을 낳은 수리는 전부 추가였다; 더하는 수리는 치환으로 안 되는 이유를 함께 댄다. ② 문장 전체 재독 — 반만 고친 문장이 두 라운드 뒤 critical로 돌아왔다. ③ 수정 후 파일 전체 재대조, 산문 포함 — backtick 안만 훑던 대조가 산문에 들어온 세계 사실 진술을 통과시켰다. ④ 냉담 수리자 우선 — 생산자는 자기 수리를 변호하는 해명 산문을 쓰고(그 산문이 이번 사이클 결함의 서식지였다), 방어자가 지적마다 쓰는 수리 방향 한 줄이 지시서가 된다. **④는 미실측 옵션임을 규격이 스스로 명시한다** — 냉담 수리자로 돈 사이클은 아직 없고, 맥락 부족으로 지적을 오독하는 반대 비용이 실재한다.

**판정자 권한 셋 — 전부 권한 이양이 아니라 증거 기준이다(triage-ownership 보고서).** 실측된 비대칭: 같은 라운드에서 같은 파일의 같은 줄을, 검사자가 "광산에 없다"고 주장하면 세 파일 실측으로 반증되는데, 판정자가 "이미 있다"로 닫으려면 실측을 항목 본문에 적어 놓고도 못 닫았다 — 부재 주장은 측정을 요구하면서 존재 주장은 측정을 안 받는 구조가, 광산이 이미 답을 든 항목을 소유자의 결정 목록에 올렸다("근데 이런것까지 사람이 일일이 확인해야하는게 맞아?"). ① 금지 사유 셋 중 **"다른 파일에 기록돼 있음"만은 `grep -F`로 참·거짓이 갈리는 명제다** — 축자 인용 + 파일·줄 + 찾는 명령과 그 계수, 셋을 다 제시하면 `[ruled] [machine]`으로 닫을 수 있다. 부분 제시는 이 규칙이 겨눈 기억 주장 그 자체라 지금처럼 올라간다. `[ruled]`는 `status --open`이 이미 아는 상태 어휘라 런타임 무변경이다. ② **재량 없는 규격 규칙이 do-not-raise 범주를 이긴다** — 판례(adjudications)가 규격을 한 범주씩 조용히 좁히는 경로를 닫는다(실측: 거울 규칙이 강제로 요구하는 값이 note 압축 범주와 겹친다는 이유로 상신됐다; 소유자 재정 후 재측정에서 그 값은 정확히 재현됐다). ③ **소유권 표는 소유자가 되돌릴 수 있다, 항목으로도 범주로도** — "이건 왜 나한테 오냐"는 항목 내용이 아니라 표에 대한 판정이다: `[ruled]`로 닫고 추천안을 적용하되 소유자 문면을 축자로 남기고 기계가 그렇게 읽었음을 명시하며, 같은 종류가 반복되면 do-not-raise 범주로 굳힌다. 지금까지 표를 내리는 길은 항목별 소유자 재정뿐이라("Only a user ruling moves an entry down") 보수적으로 붙은 표가 쌓이기만 했다.

**일부러 안 한 것.** review(advisory) 루프는 그대로다 — 이 재설계는 verify의 실측에서 나왔고, 자기 실측 없는 루프를 따라 바꾸지 않는다(reviewers.md의 Round hand-off에 붙인 수집 단계 예외도 verify 사이클로 한정해 명시했다). 사이클 초안에 있던 `authority: strict` 수리 승인 문장은 뺐다 — 그 config 축은 아직 없고, 권한 레벨 작업이 실릴 때 함께 온다. 옛 재검 등급 표(diff-only mini-round)는 은퇴했다 — 전체 읽기 재검이 그 자리를 대체하며, 실측이 diff 한정 검사가 구조적으로 못 보는 결함을 보였다.

**회귀: doccheck 검사 13 신설.** 사이클의 척추 문장 열하나(수집 무수정 · 마름 조건 · 전체 목록 정리 · 부류당 수정 · `repeat` 재배치 · 전체 읽기 재검 · 빼기 우선 · 미실측 명시 · 표 되돌리기 포함)와 reviewers.md의 판정자 문장 넷(닫기 3요건 · 규격 우선 · found-list 예외), FORMATS의 재배치 문구를 텍스트로 고정한다. v0.6.11 바이트로 되돌리면 정확히 빨개지는 것을 확인했다.

**스키마 변경 없음, 명령 변경 없음, 마이그레이션 없음.** 스킬·FORMATS 문서만이라 런타임 바이트는 v0.6.11과 동일하다(fingerprint 구별 불가 — 번들 라벨로 비교). 기존 설치본은 `.weavedoc/`와 `.claude/skills/weavedoc-*`를 다시 복사하면 된다.

## 0.6.11

**소유자 재정(2026-08-28)이 대화 자료의 기초 동작을 교체했다: "내가 뭔가를 말할때마다 그걸 새로운 원본삼아 gather 하려고 하지마."** 발화가 도착할 때마다 등재하지 않는다 — 대화가 쌓이고, 명시적인 gather 요청이 왔을 때만 움직인다. 그리고 원본은 대화 원문 스냅샷이 아니라 **최종 결론만 담아 제시하고 사용자가 승인한 정리본**이다: 초안에서 기계 제안 값은 `[기계 제안값]`으로 표시해 사용자가 알고 서명하게 하고, 승인된 텍스트가 — 비준으로 이제 사용자의 말이 된 채로 — 바이트 그대로 `source.md`가 되며, 승인 발화는 intake note에 기록된다(승인이 기억이 아니라 기록이 되는 자리).

**원문-스냅샷이 note 층을 강제하고 있었다는 실측이 근거다.** 대화 발화는 구조적으로 지시적이다(`응`·`맞아`·`넷 다 그래` — 선행사가 전부 기계 턴 쪽). 원문이 원본인 한 기계 턴을 `> [machine-note]`로 실어 날라야 하고(v0.6.9의 G1 — 그 전제 아래서는 옳은 의무고, 그 전제의 자료에는 여전히 옳다), 그 층은 설계상 거울 검사 면제 지대다. 실광산(2026-08-28): 자료 넷에서 note 층이 본문의 7~26배로 자랐고, 4라운드 콜드 사이클의 차단 지적 전부가 기계가 쓴 산문 — note 층과 frame(title·summary·소제목) — 에서 났다. 본문은 한 번도 안 틀렸다. 정리본은 자기완결 서술문이라 나를 선행사가 없고, note 층의 존재 이유가 사라진다.

**provenance가 정리된다.** 비준이 전 문장을 `stated`로 만들고, 표시된 채 승인된 기계 제안 값만 `adopted`가 된다 — 정리본 원본 안의 표시가 곧 가시적 채택 교환이다. 규칙의 소유자 셋을 같이 가르쳤다(한쪽 소비자만 가르친 규칙은 이 저장소가 반복해서 지워 온 결함 클래스다): **gather**가 표시를 쓰고, **map**이 body의 표시를 `adopted`로 읽으며(표시는 주석이지 content가 아니라 claim에는 절대 안 들어간다 — 표기 관례 carve-out과 같은 종류), **FORMATS**가 converted.md body 계약과 `adopted` 정의에 그 표시를 싣는다.

**범위는 좁다.** ask-loop 배치(`origin: user-answer`)는 다른 모양이라 — 질문이 기계 것이고, 답이 그것에 기대며, 등재가 사용자가 이미 돌리는 루프의 일부다 — 종전대로 교환 원문을 스냅샷하고 세 규칙(settling exchange 보존 · 질문→서술 승격 금지 · 기계 턴 carry)을 그대로 따른다. 그리고 **소급하지 않는다**: 원문-교환 모양으로 등재된 기존 자료는 그대로 두고 그 모양을 만든 규칙 아래서 계속 읽는다 — 새 절은 새 등재만 다스린다.

**회귀: doccheck 검사 12 신설.** `[기계 제안값]` 토큰이 세 소유자(gather·map·FORMATS)에 다 있는지, gather가 규칙의 척추 문장 일곱을 그대로 싣는지, map·FORMATS가 각자의 소비자 문장을 잃지 않았는지를 텍스트로 고정한다. v0.6.10 바이트로 되돌리면 정확히 빨개지는 것을 확인했다.

**스키마 변경 없음, 명령 변경 없음, 마이그레이션 없음.** 스킬·FORMATS 문서만이라 런타임 바이트는 v0.6.10과 동일하다(v0.6.3처럼 fingerprint로는 구별 불가 — 번들 라벨로 비교). 기존 설치본은 `.weavedoc/`와 `.claude/skills/weavedoc-*`를 다시 복사하면 된다.

## 0.6.10

**콜드 리뷰가 v0.6.9의 훅 게이트에서 셋, 세는-말 잔재 하나를 짚었다.** 넷 다 작고, 셋은 실패 방향이 안전했다 — 그래서 릴리스를 되돌리지 않고 이 번들로 닫는다. 리뷰는 15개 넘는 공격 축을 실측으로 기각했다(CRLF frontmatter · quarantine·headless 의미론 · `..` traversal · 8.3 단축명 우회 · TTL 경계 · lease 경쟁 등 전부 설계대로 동작).

**게이트가 config의 `paths:`를 몰랐다 — 재배치된 광산에서 아무것도 지키지 않으면서 침묵했다.** 규칙 표가 `materials/`·`truths/`·`documents/`를 **리터럴**로 들고 있었는데 이 셋은 옮길 수 있는 값이다. 측정: `materials: data/materials`인 광산에서 리스 없이 `data/materials/…`를 쓰면 **허용**됐고, 존재하지도 않는 루트 `materials/`만 거부했다. 게이트가 빈 이름을 지키고 진짜 트리를 통과시킨 것이다 — 이 파일이 스스로 이름 붙인 "아무것도 재지 않으면서 성공을 보고한다" 클래스인데, 게이트의 실패 방향이 allow라 **조용했다**. 해소는 런타임의 단일 `paths:` 리더(`cfgPath`)를 그대로 import하는 것이다 — 게이트와 validate가 한 광산의 materials를 두 곳으로 해석할 수 없게 된다. 매칭은 root-relative 접두 대신 **절대 포함**으로 바꿨다: `paths:` 값은 광산 밖을 가리켜도 합법이고 rel 문자열로는 그것을 표현할 수 없다. 리터럴 규칙을 먼저 보므로, 폴더를 `.weavedoc/` 안으로 돌린 광산은 여전히 번들 거부를 만난다.

**`HOOKS-STALE`가 따옴표 친 명령에서 영구 오탐이었다.** 마커부터 끝까지 자르는 tail에 **닫는 따옴표**가 들어갔다: `node "C:/my mine/.weavedoc/bin/hooks/gate.mjs"` — 경로에 공백이 있으면 이것이 유일하게 동작하는 철자인데, 그 하나가 영영 stale로 읽혔다. 블록이 선언한 "접두는 환경이고, 거기 발화하면 늑대소년이 된다"와 정면으로 어긋난다. 마커 시점에 따옴표가 **열려 있으면** 그 닫는 짝을 tail에서 뺀다. 스크립트 뒤의 인자는 여전히 센다 — 그건 환경이 아니라 무엇이 도는지를 바꾼다.

**메시지 구분자가 인코딩 경계를 넘지 않았다.** `have.join(' · ')`의 가운뎃점이 `M`의 보간 값으로 그대로 실려 latin1 경로에서 홀로 선 `0xB7`로 나갔다 — 같은 문장의 리터럴 절반은 정상 UTF-8이라 **한 메시지에 두 인코딩**이었다. 이 파일이 자기 리더 경계에 이미 적어 둔 클래스다. `U(' · ')`.

**그리고 `weavedoc-init`의 세는 말 하나가 남아 있었다** — 가드를 넷으로 늘리면서 그 줄의 꼬리 "(Both bullets are marked …)"를 안 고쳤다. v0.6.9가 걷어낸 바로 그 표류가 내가 편집한 그 줄에 남은 셈이다.

**회귀 2건 신설 · 647/647.** 둘 다 **v0.6.9 바이트로 되돌리면 정확히 빨개지는 것**을 확인했다 — 결함을 잠그는 테스트가 아니라 검출하는 테스트다. `acct_hook_gate_follows_config_paths`는 재배치된 트리의 거부와 **비워진 리터럴 이름의 통과**를 함께 잰다(둘 다 재지 않으면 "이름 두 개를 다 지킨다"는 오답이 통과한다). `pass_hooks_quoted_command_is_not_stale`은 공백 든 절대 경로의 따옴표 형태가 침묵하는지 잰다.

**스키마 변경 없음, 명령 변경 없음, 마이그레이션 없음.** 기존 설치본은 `.weavedoc/`와 `.claude/skills/weavedoc-*`를 다시 복사하면 된다.

## 0.6.9

**실광산 자료 축 콜드 검증 라운드가 차단 7건을 냈고, 일곱 전부가 "이 문장은 누구 것인가" 실패였다.** 값이 틀린 것은 하나도 없었다. `converted.md`가 기계 턴 다섯을 전부 떨어뜨린 채 그 자료의 `summary`가 "2집 유나"를 단언했는데, 그 값의 유일한 선행사가 떨어진 기계 턴 안에 있었다 — search shield가 `source.md`를 규약 준수 독자에게 도달 불가로 만드니, 값은 어디서도 접지되지 않는다. 카드 두 장이 `provenance: stated`를 입고 본문에 **0회** 등장하는 문구(`(유닛 표기)`·`2집은 유나 서사`)를 claim에 실었다. 파생이라는 자백은 같은 파일 machine-note에 정직하게 적혀 있었고, 한 홉 뒤에 세탁됐다. note 하나가 `무관한 카드 21건(실측)`이라 적었는데 어느 스코프도 21을 카드로 재현하지 못한다(`pull` 5 · 카드 grep 15 · 21은 원장 넷을 포함한 **파일** 수). 자매 자료는 "8종"이라 쓰고 아홉을 나열했다.

**뿌리는 둘이다.** 하나, **진실 카드에는 문장 단위 provenance 규율이 있고 자료에는 없다** — 그런데 `title`·`summary`·`machine-note`는 기계가 쓴 산문이고 `catalog.md`와 조회 표면에 그대로 실린다. 둘, 그 작업 전부가 **소유 스킬을 로드하지 않은 세션**에서 나왔다: 한 verify 워크스루가 자료 8건·카드 23장을 인라인으로 생산하는 동안 gather/map은 한 번도 로드되지 않았고, 차단 7건이 전부 그 미로드 작업에 몰렸다. 로드된 스킬 자신의 절차는 끝까지 깨끗했다. 컨텍스트 양이 아니라 **규칙 거리**가 부식시킨다.

**규칙 넷이 기본 동작이 됐다(스킬 본문 = 설치한 모든 광산에 배포).** ① gather: 사용자 답이 기계 턴에 기대면 그 턴을 `> [machine-note]`로 `converted.md`까지 실어 나른다(새 note 종류는 만들지 않았다 — 아래) · 실측 수치는 **측정일과 명령**을 지닌다, 재실행할 수 없는 숫자는 쓰지 않는다 · 쓰기 대조 결과가 자료 안에 마지막 줄로 남는다(`쓰기 대조 <date> — …`). ② map: **claim 내용은 본문에서만 온다** — `title`·`summary`·note는 기계 산문이지 추출원이 아니며, 기계 턴에만 있는 값은 `adopted`가 되거나 카드가 되지 않는다(표기 관례는 형식이지 내용이 아니라는 예외를 명시). ③ 아홉 스킬 전부가 **바이트 동일한** 스킬-핸드오프 블록을 싣는다 — "The work's owner is the skill, not the session". ④ init이 다섯째 가드를 심는다: `.claude/settings.json`의 훅 두 개.

**훅 게이트 — 규칙 로드를 기억에 맡기지 않는 유일한 층.** 리스 훅(`PostToolUse`·`Skill`)이 세션이 어느 weavedoc 스킬 아래 있는지 기록하고, 게이트 훅(`PreToolUse`·`Write|Edit`)이 소유 스킬 리스 없는 광산 쓰기를 거부한다. **거부 메시지가 곧 규칙이 로드되는 순간**이라서, 그 문장이 산출물이다. 경로→소유 스킬 표는 새로 정한 것이 아니라 아홉 스킬의 `Write-scope` 선언을 화해시킨 것이다(그 과정에서 모순 셋을 고쳤다: gather가 `questions.md`와 `.ignore`를, refine이 `catalog.md`를, verify가 `coverage.md`·`changelog.md`를 쓴다고 선언에 없었다). **한계를 규격에 명시했다** — 게이트는 "소유 스킬 없이 광산을 쓴다"까지만 보고 "어느 스킬 소유인가"는 못 본다, 셸 경유 쓰기는 통과한다, 리스는 위조 가능하다. 방어 대상은 **망각**이지 악의가 아니고, 내부 오류에는 **fail-open**한다(모든 광산 쓰기를 막는 게이트는 하루 만에 꺼지고, 그건 안 만든 것과 같은 결말에 신뢰만 잃는다).

**런타임 검사 하나 — `MAT-STATUS-LEDGER`(차단).** 실광산에서 자료 둘이 원장 승리 행 `verified` 아래 frontmatter `converted`인 채 **3주 가까이** validate 초록이었다. `attest`는 원장만 쓰고 frontmatter를 건드리지 않으니, 스킬의 나머지 절반을 건너뛰면 도구가 남기는 상태가 정확히 그것이다. **축은 여전히 분리돼 있다**(WD-COR-001): `used`·`retracted`는 나중 lifecycle이라 합법, `legacy-unbound`는 아무것도 판정하지 않고, 행 없는 frontmatter `verified`는 보존된 v1 역사다. **digest 비교는 하지 않는다** — 바이트가 아직 맞는지는 `scope`의 판정이고, 여기서 digest를 보면 0.6.8이 재고 접었던 둘째 판사가 된다. 원장이 손상됐거나 머리 없는 행이 있으면 **통째로 정지**한다.

**일부러 안 한 것.** 새 note 종류를 만들지 않았다 — `[note]`/`[machine-note]`는 일곱 표면 계약이고 여덟째 동기화 비용을 사지 않는다. 훅 게이트가 스킬 규칙을 대체하지 않는다 — 아홉 사본이 여전히 본체다. 쓰기 대조 줄을 기계 검사로 강제하지 않았다 — 그 줄은 주장이고, 검증은 콜드 레인의 재현이다. 지시어 선행사 검출은 규격이 자리 잡은 뒤로 미뤘다. `catalog.md`의 상태 열은 대조 대상에서 뺐다 — 그 파일은 frontmatter에서 **생성**되는 것이라 거울이 맞으면 재생성으로 따라온다.

**회귀 33건 신설 · 645/645 · doccheck 검사 2개 추가(8b·11).** 구현 중 실제 결함 둘을 이 케이스들이 잡았다. 첫째, Windows가 같은 디렉터리를 8.3 단축명과 장문형 두 가지로 내주는데 `realpathSync`는 받은 표기를 보존하고 `.native`만 정규화한다 — 훅이 단축명 경로로 실행되고 대상이 장문형으로 지목되면 포함 검사가 false가 되어 **게이트가 모든 광산 쓰기를 조용히 허용하면서 exit 0을 찍고 있었다**. 둘째, 튜플 구분자로 들어간 리터럴 NUL 바이트 세 개가 grep에 모듈을 바이너리로 보이게 만들어 **진단 코드 표 검사가 파일을 중간에서 읽다 말았고**, 실제로 방출되는 코드 27종을 "코드에 없다"고 보고했다. 둘 다 "초록을 찍으면서 아무것도 재지 않는" 클래스이고, 그래서 이 저장소가 두 검사를 들고 있다.

**스키마 변경 없음, 명령 변경 없음, 마이그레이션 없음.** 번들에 파일 셋이 늘었다(`bin/hooks/lease.mjs` · `bin/hooks/gate.mjs` · `templates/hooks.json`). 기존 설치본은 `.weavedoc/`와 `.claude/skills/weavedoc-*`를 다시 복사하고, 게이트를 원하면 `weavedoc-init`을 reconfigure로 한 번 돌리면 된다.

## 0.6.8

**`impact`의 모든 절이 앞방향이었다.** 자료 → 카드 → 문서만 따라갔고 "이 자료를 고친 자료"는 어느 절에도 없었다. `corrects:`는 **정정하는 쪽**의 frontmatter에 선언되기 때문에, 정작 경고가 필요한 독자 — 정정당한 자료를 여는 사람 — 이 그것을 볼 수 없는 유일한 사람이었다. 실광산 측정(Echo): `m003`을 고치는 자료가 **6건**(m034·m035·m036·m038·m039·m041)인데 `impact m003`은 그중 하나도 이름을 부르지 않았고, 정정에 관한 한 아무도 손대지 않은 자료와 **구별되지 않았다.**

**원인은 그 필드의 독자가 한쪽뿐이었다는 것이다.** `corrects:`를 읽는 코드는 validate의 존재 검사(`MAT-CORRECTS-DANGLING`·`MAT-CORRECTS-SELF`)뿐이었다. 쓰는 쪽은 검사되는데 되읽는 쪽이 없었다 — 장부는 있고 조회가 없는 상태다.

**바뀐 것 셋.** ① `impact`가 **역방향 절을 맨 앞에** 출력한다. 아래 나오는 카드 일부가 이미 대체됐을 수 있으니 그것은 나머지 전체에 걸리는 단서지 부록이 아니다. 정정 항목은 `m003 §4.4`처럼 **어느 절을 대체하는지까지** 그대로 싣는다. ② 그 필드의 해석이 core의 `correctsRefs` **하나로 모였다** — validate가 앞방향으로, `impact`가 역방향으로 같은 리더를 쓴다. 한 규칙을 한쪽 소비자에게만 가르치는 것은 이 런타임이 반복해서 지워 온 결함 클래스("two spellings of one question")고, validate의 지역 헬퍼를 복사했다면 그 자리에서 재현됐다. ③ `(none)`을 **출력한다** — 침묵은 "정정이 없다"와 "이 판본은 보지 않는다"를 구별하지 못하고, 비어 있음이 주장이 되지 않으면 이 절은 값이 없다.

**저장하지 않는다.** 역링크는 매 실행 자료에서 훑고 파일로 남기지 않는다. 저장한 역링크는 frontmatter가 이미 들고 있는 사실의 두 번째 사본이고, 진실 층이 바로 그 모양(graph.md edges)을 지웠다 — 어긋날 수 있는 기록을 둘 두는 대신에.

**retracted 정정자는 지우지 않고 표시한다.** 회수된 자료는 그 시점부터 아무것도 접지하지 않으므로 그 정정도 서지 않는다. 그렇다고 줄을 빼면 독자는 그 대목이 **한 번도 다투어진 적 없다고** 믿게 된다. 줄은 남기고 철회를 그 줄에 적는다.

**문서 셋.** `FORMATS.md`에 **changelog 귀속 규칙**이 들어갔다 — 판정은 여기에 서술될 수 있어도 여기서 **발생할 수는 없다.** 실측한 뿌리는 로그가 아니라 한 층 아래였다(Echo 2026-08-26): `c003`이 `소유자 판정: 아이돌 재즈팝`으로 적혔는데 그 장르는 해당 자료의 질문 넷에 **없었고**, 문구의 출처는 **기계가 자기 추천에 붙인 근거**였다. 그 광산이 스스로 만든 방어(`기계가 각 추천에 붙였던 근거 (제안의 일부이며, 사용자 진술이 아님)` 표제)가 나중 라운드에게 위조를 물려받는 대신 **측정하게** 해 줬고, 그 표제를 규칙으로 올렸다. `weavedoc-gaps`에는 `reference` 렌즈의 **axis 하위 규칙**이 붙었다 — 분류에 쓰는 낱말(Phase·앨범·시즌)은 명명된 실체가 아니라서 기존 무게 규칙이 **정확히 반대로** 떨어뜨린다. 실측: `Phase`를 쓰는 카드가 25장인데 **기준을 담은 카드는 사용자가 재정할 때까지 없었고**, 그동안 기계가 자기 기준("유닛 표기가 같으니 같은 Phase")을 어느 카드도 어느 렌즈도 읽지 않는 산문에 적어 두고 있었다. `weavedoc-gather`의 회수 절차는 정정 목록을 **먼저** 읽는다 — 이미 여섯이 고친 자료는 대개 회수가 아니라 교체 사안이다. 그리고 이 번들에는 앞선 작업에서 남아 있던 `weavedoc-map` 라우팅 수정이 함께 실린다 — 충돌 해소(`충돌 해소`·`c002 판정`·`resolve conflict`…)가 map의 트리거 목록에 없어서, 열린 충돌을 처리해 달라는 요청이 그 일을 실제로 수행하는 스킬로 가지 않았다.

**넣으려다 실측으로 접은 것 둘.** 원장 verdict와 frontmatter `status`를 대조하는 검사를 validate에 넣으려 했으나, Echo 자료 43건 전수 대조에서 "원장 verified · frontmatter 약함"은 **0건**이었고 반대 방향(m019~m022)은 `scope`가 이미 `legacy-unbound`로 **이름까지 불러** 보고하고 있었다. 넣었다면 `scope`가 소유한 판정의 두 번째 판사가 됐을 것이다. changelog의 미확인 블록을 세는 것도 접었다 — 그 파일을 읽지 않는 것은 공백이 아니라 §1.4의 선언이고, 세려면 새 파서가 필요하다.

**회귀 3건 · 612/612.** 역방향이 뜨는 것, `(none)`이 주장인 것, retracted 정정자가 철회 표시와 함께 남는 것을 각각 잰다. 첫 케이스는 역방향이 **앞방향으로 새지 않는 것**도 함께 재고(정정 항목이 "문서가 인용한 것"으로 세어지면 안 된다), 같은 필드를 앞방향으로 읽는 `MAT-CORRECTS-DANGLING`이 여전히 막는 것까지 한 케이스 안에서 확인한다 — 리더를 하나로 합친 수정이라 두 방향을 같이 재지 않으면 절반만 잰 것이 된다.

**스키마 변경 없음, 명령 변경 없음, 마이그레이션 없음.** 읽기 전용 출력에 절이 하나 늘었다. 기존 설치본은 `.weavedoc/`를 다시 복사하면 된다.

## 0.6.7

**`scope`가 legacy-unbound를 보고만 하고 해소 명령을 말하지 않았다.** 실광산에서 나왔다 — `truths/verify-ledger.tsv`에 `legacy-unbound` 행 223건이 이주 한 번으로 생긴 뒤 **석 달 동안 매 실행마다 보고되면서 한 번도 닫는 방법을 듣지 못했다.** 소유자 발화가 결함을 그대로 짚는다: *"레거시 언바운드가 있으면 그게 맞는 자료인지 확인을 해야지 왜 가만히 있는거야?"*

**원인은 게이트 하나였다.** 해소를 안내하는 유일한 문장("re-verify by risk …")이 `owed === 0` 분기 **안에** 있었다. 그런데 작업 중인 광산은 거의 언제나 owed가 0이 아니다. 즉 backlog를 가진 광산이 정확히 그 안내를 못 받는 광산이었고, 대신 출력되는 마무리 줄은 "a round examines the sets above"뿐이라 legacy 축을 아예 언급하지 않는다. golden 스냅샷이 이미 그 상태를 고정하고 있었다(`scope.txt`: t001 legacy-unbound · m001 owed · 안내 없음).

**바뀐 것 둘.** ① 해소 안내가 **게이트에서 나왔다** — legacy 단위가 하나라도 있으면 owed와 무관하게 출력되며, 명령을 문자 그대로 적는다(`weavedoc attest verified <round> <standard> <id...>`)와 함께 "스탬프가 아니라 **재검증**으로 닫힌다 · 위험 순으로, 일괄은 안 된다"를 병기한다. ② intake 축의 legacy 줄이 **경고를 같이 들고 간다** — `anchored ≠ verified`는 지금까지 `anchored` 줄에만 있었는데, 그 줄은 **이미 실행한 뒤에** 뜬다. 경고가 필요한 독자는 아직 실행하지 않은 쪽이다. 이제 `intake --anchor-existing`을 권하는 그 문장이 "디스크에 있는 것을 그대로 **채택**하며 누가 읽었다는 뜻이 아니다 — 트리가 의도한 그것인지 **먼저** 확인하라"를 함께 말한다.

**설계는 뒤집지 않았다.** 이주는 여전히 digest를 자동 발급하지 않고(`FORMATS.md` §`intake --anchor-existing`의 근거 — 이주가 찍은 digest는 나중에 증거로 읽히지만 실은 도구가 돈 순간의 디스크를 적은 것이고, 십 분 전 편집도 그 안에 들어간다), 이미 binding이 있는 자료를 재anchor하지 않으며, `source.*`가 없어 ruling이 필요한 자료는 종전대로 이름만 불리고 건너뛴다. 여기서 새로 쓰이는 바이트는 없다 — **명령을 말하는 것이 명령을 대신 실행하는 것은 아니다.**

**회귀 4건, 음성 확인 완료.** 핵심 케이스는 **owed가 있는 상태에서** 안내가 뜨는 것을 재고(수정 전 실제로 빨갛다), 두 번째가 `owed === 0`에서도 카운트 줄과 안내가 **둘 다** 남는 것을 재며(분기를 맞바꾸는 수정이면 구멍이 반대편으로 옮겨갈 뿐이다), 세 번째가 닫을 것이 없으면 **침묵하는 것**을 잰다(무조건 뜨는 안내는 장식이고, 장식은 다음 진짜 줄이 안 읽히는 경로다). 네 번째는 intake 축 경고가 권유 지점에 붙어 있는지를 `acct_intake_backfill_on_an_already_v3_mine`에서 잰다. golden `scope.txt`가 새 2줄을 고정한다.

**스키마 변경 없음, 명령 변경 없음, 마이그레이션 없음.** 읽기 전용 보고가 두 줄 늘었고 기존 문장 하나에서 한 절이 아래로 옮겨갔다. 기존 설치본은 `.weavedoc/`를 다시 복사하면 된다.

## 0.6.6

**버전 체계 통일.** `.weavedoc/VERSION`이 날짜 스탬프를 담고 있어서, 번들을 동봉하는 소비자(Hammoc)의 설치 피커에 `0.6.5` 대신 `2026-08-08.37`이 떴다. 원인: 릴리스 버전은 git 태그에만 있었고, 번들 안에서 읽을 방법이 없었다. 그리고 릴리스 사이에 번들이 여러 개 쌓이니까 날짜 스탬프라는 별도 체계가 필요했는데, patch를 번들마다 올리면 그럴 이유가 없다.

**바뀐 것.** `.weavedoc/VERSION`이 SemVer를 담는다. CHANGELOG 절 제목도 버전이다. 번들마다 patch가 올라가므로 날짜 스탬프 체계를 완전히 제거했다(`.weavedoc/BUNDLE` 없음). JSON 출력의 `bundle` 키는 `version`으로 교체됐다(`output_schema_version`은 1 그대로). doccheck 검사 3이 `VERSION` ↔ CHANGELOG 최상단 절을 묶고, release job이 태그 ≠ `v`+VERSION이면 발행을 거부한다. `release-notes.sh`의 CHANGELOG 슬라이스가 정지 표지 없이 파일 끝까지 달리던 것도 같이 고쳤다.

**스키마 변경 없음, 명령 변경 없음, 마이그레이션 없음.** 기존 설치본은 `.weavedoc/`를 다시 복사하면 된다.

## 2026-08-08.37

**v0.6.5 — status answers what you could start.** Publishes bundle `.36` (two commits); this bundle adds only the release claim, so runtime bytes are identical to it — fingerprint `4aeac2b66ba0`. What ships since v0.6.4: plain `status` closes with **where you are and what you could start** — a `phase:` line and an `available` block naming every action with work actually waiting, each with its reason. It **lists, it never picks** (WeaveDoc has no obligatory order; choosing stays the user's), an action with no reason is simply absent, and the verify entry is deliberately the weaker claim — units with no record at all, read through the same shared models `scope` uses, with the line handing the verdict itself to `scope` by name. Cross-checked on a real 263-truth mine: the weaker claim's counts equal `scope`'s unverified sets exactly. The pre-push cold review's two catches ship inside the same bundle: unreadable verification evidence is named instead of counted as absence, and a corroboration-only material is not offered as map work.

**No schema change, no command change, no migration.** A read-only report grew a section; nothing else moved. Existing mines adopt by re-copying `.weavedoc/`.

## 2026-08-08.36

**`status`가 "여기까지 왔고, 지금 뭘 시작할 수 있나"까지 답한다.** 자매 프로젝트의 `next` 스킬을 보고 나온 것인데, **이식하지 않고 `status`를 완성하는 쪽**을 택했다. 근거는 실측이다: 9개 스킬이 호출하는 것은 전부 `status --open`이고 **plain `status`를 파싱하는 스킬은 하나도 없다** — 즉 plain `status`는 이미 사람용 뷰였고, 절반만 답하고 있었다(문서 축과 계수기 셋은 있고, 광산 축과 "할 수 있는 것"이 없었다). 그래서 사용자는 `status` + `status --open` + `scope` 셋을 돌려 머리로 합쳐야 했다. 새 명령을 만들었다면 같은 질문에 답하는 두 번째 리더가 생겼을 것이다.

**나열하지, 고르지 않는다.** GroveSpec의 `next`는 due한 스텝 **하나를 지목**한다 — 상태를 가진 노드가 의존 트리를 이루기 때문에 가능한 일이다. WeaveDoc엔 그런 순서가 없다: 광산은 언제나 더 자랄 수 있고 단계 경계는 의무가 아니며, 무엇을 할지 고르는 것은 사람 몫이다. 그래서 새 블록은 **일이 실제로 밀려 있는 것만** 근거와 함께 나열하고("`map` — 자료 1건에서 아직 진실을 뽑지 않았다"), 어순은 순위가 아니다. 이 도구에선 거의 모든 스킬이 거의 항상 합법이므로, 합법인 것을 전부 나열하는 블록은 **매 프로젝트를 붉히는 검사와 같은 운명**이 된다 — 참이지만 아무도 안 읽는다.

**verify 줄은 일부러 더 약한 주장이고, 그렇다고 적는다.** 검증 판정은 `scope`의 것이다 — digest를 비교해 stale·failed·bound를 가르는 130줄짜리 증거 우선순위다. 그걸 여기서 다시 계산하면 이 런타임이 가장 엄격한 바로 그 지점에 **두 번째 판정자**가 생긴다. 그래서 이 블록은 **기록이 아예 없는 단위**만 센다(집합 소속 문제) — 판정기를 복제하지 않고 `scope`가 쓰는 **같은 공유 리더**(장부 인덱스 · `## Verified units` 타입 모델)에서 읽는다. 행도 없고 legacy 언급도 없는 단위는 digest가 뭐라 하든 확실히 검증된 적이 없고, 나머지는 줄이 직접 scope의 몫이라고 말한다. **한계를 스스로 밝힌 약한 주장은 강한 주장과 어긋날 수 없다.**

**회귀 3건.** 항목이 근거와 함께 뜨는 것(양) · **정리된 광산에서는 뜨지 않는 것**(음 — 조건을 `true`로 바꾸면 이쪽만 빨개진다) · verify 줄이 제 한계를 말하는 것(그 문구가 빠지면 숫자가 scope 행세를 시작한다). golden의 `status.txt`가 새 4줄을 고정한다.

**push 전 콜드 리뷰가 2건을 잡아 같은 번들에서 닫았다** (+회귀 2, 변이 확인). ① **죽은 장부를 부재로 셌다** — sidecar가 unreadable/headless면 `recorded`가 비어 전 단위가 "no verification record **at all**"로 나왔다: 존재하는데 읽을 수 없는 기록을 "쓴 적 없다"로 보고한 것이고, "unknown evidence is not absence"는 이 런타임이 `LEDGER-UNREADABLE`에 박아 둔 자기 규칙이다. 이제 그 상태에선 카운트 대신 정직한 한 줄이 나온다("the verification evidence cannot be read … nothing counts as verified until it is repaired") — 숫자를 경고 옆에 남기지 않는 이유는, 경고 옆의 숫자도 숫자로 읽히기 때문이다. 부재한 verify.md는 종전대로 합법이고 아무것도 보태지 않는다(없는 파일은 진짜로 기록이 없다 — `readVerifiedUnits`는 둘을 못 가르므로 부재는 `existsSync`로 묻는다). ② **corroboration-only 자료를 map 일감으로 올렸다** — `cited`가 `source`만 모아서, `corroborated_by`로만 참조된 자료가 "no truth extracted yet"으로 떴다: 문장으로는 참이지만 일감으로는 거짓이다(map은 이미 그 자료를 읽었고, 다시 돌려도 할 일이 없다). 두 참조 필드를 다 모은다. **Echo 실광산 교차 확인**: 새 블록의 verify 카운트 6·26이 scope의 unverified 집합(m028·m033-m037 / t278-t299·t301-t304)과 정확히 일치 — 한계를 밝힌 약한 주장이 강한 주장과 일치함을 263-truth 광산에서 확인했다.

## 2026-08-08.35

**v0.6.4 — four ports back from the sibling, and the ledger's first catch.** Publishes bundles `.33` and `.34`; this bundle adds only the release claim, so runtime bytes are identical to `.34` — fingerprint `da599df99393`. What ships since v0.6.3: the **step report** skeleton (FORMATS' one parser-free contract, carried by all nine skills, held by doccheck check 10 — "Offer, don't direct" finally has one owner), the **`interview`** command (init's fixed questionnaire printed pre-escaped and pure ASCII, so nobody transcribes Hangul into a tool call again; option labels ARE the config values, verbatim both ways against the schema), the **known-issue ledger** in IMPROVEMENT_PLAN §11 (swept the same day it opened: four transcribed rows were already closed, one was mis-described, and every surviving row now reads 실측), **BOM diagnostics** (fail-closed as before — what changed is that the refusal names the invisible byte instead of pointing at the one line that already looks right; ctlscan's net gained the BOM and its first run found a real one), and the repair that mis-description was hiding: `upgrade` **refuses two mode tokens** (exit 2, duplicates included) instead of quietly letting `--apply` beat `--check` and writing.

**No schema change, no migration.** One new command (`interview` — read-only, ungated), one new refusal on `upgrade`; no success-path behavior moved. Existing mines adopt by re-copying `.weavedoc/` and `.claude/skills/weavedoc-*`.

## 2026-08-08.34

**`upgrade`가 상충하는 모드를 받고 썼다 — 장부를 훑다가 나왔다.** `.33`이 연 known-issue 장부의 `전사` 10건을 그날 바로 재봤고, 그 스윕이 **(b)급 결함 하나**를 냈다. 장부가 존재하는 이유를 개설 첫날 스스로 증명한 셈이다.

**결함.** `weavedoc upgrade --check --apply`가 **썼다.** 사용자가 "쓰지 마라"(`--check`)와 "써라"(`--apply`)를 한 줄에 적었는데 명령은 조용히 후자를 골랐다 — usage 오류도, `--check`를 무시했다는 말도 없이 rc 0. 실측: v3 광산에서 intake 장부를 지워 backfill 대상을 만든 뒤 실행하니 `materials/intake-ledger.tsv`에 행이 실제로 기록됐다. argv 게이트(WD-CLI-001)는 **모르는** 플래그만 보므로, **아는 플래그 둘이 상충할 때**가 그 게이트의 사각이었다. 10차 리뷰가 "upgrade 모드 둘 이상 = usage 오류 · last-wins는 게이트가 공유 못 하는 숨은 규칙"을 결정으로 적었는데 **구현이 따라가지 않았고**, 그래서 릴리스 노트에 남은 파킹 항목("held-lock과 복수-모드 오류의 선행 순서")은 **존재하지 않는 거부 둘의 순서**를 서술하고 있었다.

**수리.** 모드 **토큰이 둘 이상이면 exit 2**. 서로 다른 모드가 아니라 토큰을 세므로 `--apply --apply`도 거부한다 — 논리 플래그는 한 번 나오고, 중복은 모순과 똑같은 종류의 실수다(자매 프로젝트가 제 argv 라운드에서 정착시킨 문구). 잠금과의 순서는 그대로 두고 코드 주석에 적었다: 쥐어진 `.weavedoc/mine.lock`은 dispatcher에서 rc 1로 거부하고 이 usage 거부는 rc 2이며, **둘 다 아무것도 안 쓴다** — 이제 규칙이 존재하므로 그 순서를 말할 수 있다.

**회귀 3건, 양방향 변이로 확인.** 핵심 케이스는 **문구가 아니라 쓰기**를 잰다 — 파일의 **부재**가 단언이라, 나중에 시끄럽게 거부하면서 쓰는 변경이 와도 초록으로 남지 않는다(규칙을 지우면 바로 그 줄에서 빨개진다). 중복 토큰 케이스가 규칙이 "서로 다른 모드 둘"로 좁혀지는 것을 막고, `--apply` 단독이 여전히 도는 것을 재는 케이스가 **오차단**을 막는다(`> 1`을 `> 0`으로 바꾸면 그 케이스만 빨개진다).

**장부 스윕 결과도 §11에 기록했다.** 전사 10건 중 **4건은 이미 닫혀 있었다** — 고아 continuation은 이제 부모에 붙어 나오고, `\v` 공백 병리와 합성된 펜스 opener는 양쪽 모드에서 명명되며(후자는 `required`에서 rc 1), validate와 CLI의 latin1/utf8 갈림은 전 리더가 latin1이라 없다. 1건은 위의 오서술. 남은 6건은 전부 재현해 서술을 실제 관측에 맞췄고, 이제 장부의 모든 행이 `실측`이다.

**No schema change, no migration.** 거부가 하나 늘었을 뿐 성공 경로의 동작은 그대로다.

## 2026-08-08.33

**자매 프로젝트 GroveSpec에서 대칭 이식 4건.** 지금까지 차용은 거의 전부 GroveSpec ← WeaveDoc 방향이었다(GroveSpec 설계노트 "WeaveDoc 차용 2차"가 lock·원자적 쓰기·config version 독자·argv 게이트·schema vacuity 가드·doccheck를 이식했고, 기각 목록에는 WeaveDoc이 앞선 것들이 적혀 있다). 이번은 반대 방향에서 실제로 남아 있던 넷이다. 확인만 하고 **가져오지 않은 것**도 적어 둔다: 삼상 null 전파·dispatch급 버전 경계·fingerprint 공허 케이스·argv 게이트는 전부 이미 닫혀 있었고, `id` 도출(GroveSpec이 counter 파일 대신 택한 것)은 전제가 다르다 — 광산은 git 저장소가 아닐 수 있고, WeaveDoc은 두 번째 기록을 `IDSEQ-BEHIND` tripwire로 지킨다.

**① step report — 보고 골격 (문서만).** 스킬 런의 시작·마무리 멘트가 매번 즉흥이라, 사람 게이트에 들어가는 표면을 런마다 다시 배워야 했다(GroveSpec의 사용자 실측). `FORMATS.md`에 **"The step report"** 절이 생겼다 — 이 파일에서 **파서가 읽지 않는 유일한 계약**이고, 그렇게 명시했다: 시작 앵커 `[weavedoc-<verb> <target>] starting` + 2~4문장, 마무리 `done — …` + **Result · Open · Your turn · Next** 네 슬롯, 순서 고정, **빈 슬롯도 문장으로**(생략된 슬롯은 "아무도 안 봤다"와 구별되지 않는다 — 이 저장소가 도처에서 이름 붙인 vacuity 클래스의 보고판). 라벨은 영어 붙박이, 본문은 `config.language`, 한국어면 보고는 **합니다체**(아티팩트는 문어체). 구조는 고정이되 **내용은 고정이 아니다** — 이 런의 사실로 검증 안 되는 붙박이 안심 문구는 틀을 쓴 도장-찍기다. 9개 스킬 전부에 `## Report` 절이 붙어 어느 것이 Open/Your turn에 실리는지만 스킬별로 적는다. **"Offer, don't direct"의 소유자가 여기로 옮겨졌다** — 이 절 전에는 9개 중 2개 안에만 있었고 나머지 7개는 아무것도 물려받지 못했다. doccheck **검사 10**이 양방향 텍스트 검사로 지킨다(FORMATS에 절이 있고, 9스킬 전원이 포인터와 제 앵커를 갖는다 + 스킬 열거의 공허 가드).

**② `interview` 명령 — 질문지를 기계가 낸다.** `weavedoc-init`의 고정 문항은 한국어 원문이 SKILL.md 산문에 박혀 있어 에이전트가 **옮겨 적어야** 했다. GroveSpec이 동일한 모양에서 **두 번 실측한** 실패가 그 자리다: 한글을 손수 `\uXXXX`로 인코딩하다 코드포인트를 잘못 회상해 `나뉩니다`가 `나뉜니다`로 나갔고, 두 번 다 사용자 화면에 그대로 보였으며, "베껴 써라"는 규칙은 둘 다 못 막았다. 그래서 규칙을 세게 쓰는 대신 **틀릴 수 있는 단계를 없앤다** — 정본이 런타임 상수로 옮겨 오고, `interview`가 AskUserQuestion `questions`에 그대로 붙는 JSON 배열을 **전부 ASCII로**(비ASCII 전량 사전 이스케이프) 찍는다. **두 번의 호출**로 나온다: 도구 상한이 4문항인데 설문은 5문항이라, "Q2–Q3를 한 번에 배치해도 된다"던 SKILL.md의 문장은 처음부터 성립하지 않았다. 옵션 **label이 곧 config 값**이라 답을 옮길 때 대응표가 필요 없다 — **예외 없이**. 첫 철자는 추천 표시를 label에 달아(`off (추천)`) "suffix는 값이 아니다"라는 벗기기 단계를 문서로 덧댔고, 커밋 전 리뷰가 짚었다: 스킬은 "label이 곧 값"이라 말하는데 10개 중 5개가 아니었고, **회귀 케이스는 suffix를 벗긴 뒤 비교해 그 갈림을 가리고 있었다**(결함을 잠근 테스트). 표시를 description 앞머리로 옮겨 label을 enum과 바이트 동일하게 만들고, 테스트에서 벗기기를 지웠다 — 이제 비교가 **축자**다. `version`/`lang`/`locale`처럼 광산을 열지 않고 버전 게이트도 안 탄다(설문은 광산이 생기기 전에 묻는다). 회귀 3건: 출력 전체가 ASCII이고 배열 2·문항 5임 · **옵션 label이 schema의 값과 양방향으로 일치**(제안한 값을 validate가 거부하거나, 합법 값을 설문이 감추는 것 둘 다 차단) · 인자 거부. 셋 다 변이로 빨개지는 것을 확인했다.

**③ known-issue 장부 — "지금 열린 것"의 자리.** §11이 "known-issue로 기록한다"고만 정하고 **기록되는 한 곳**은 안 정했다. 실제로는 릴리스마다 CHANGELOG 안에 적고 나중에 취소선을 긋는 방식이었고, 그래서 오늘의 미결을 알려면 번들을 걸어가며 취소선을 적용해야 했다 — 그 비용은 실측됐다(2026-08-06 전수 점검이 **이미 닫혔는데 미결로 보이던 것 3건**을 찾았다). `IMPROVEMENT_PLAN.md` §11에 **현재 열린 것**의 장부를 열었다. 릴리스별 절은 이력으로 그대로 두고, 이 절은 상태다. 나가는 조건은 수리 또는 **실측 승격** 둘뿐. 각 행에 **출처 표기**를 달았다 — `실측`(이번에 재현함)과 `전사`(릴리스 노트에서 옮겨 적었고 다시 재보지 않음). 재보지 않은 것을 재본 것처럼 적지 않는 것이 이 장부가 대체하려는 실패의 정확한 반대다.

**④ BOM — 등급을 내려 잡고 문장만 고쳤다.** GroveSpec은 BOM에서 갈라진 판정(validate는 통과, writer는 거부)을 겪어 리더에서 벗기는 쪽으로 닫았다. WeaveDoc에서 **재봤더니 갈림이 없다**: BOM 붙은 truth는 `TRUTH-NO-FM`으로 파일까지 지목하고 rc 1, BOM 붙은 자료는 14건을 내며 rc 1 — 전부 fail-closed다. 남은 비용은 **문구**였다: 화면에서 1행이 멀쩡히 `---`인 파일에 "line 1 must be '---'"이라고 답해, 읽는 사람을 이미 맞는 곳으로 보냈다. 그래서 파서를 바꾸지 않고 원인을 지목한다(`core.mjs`의 `bomFenceBytes`). **이름이 바이트 도메인을 말한다** — 첫 철자는 utf8 리더를 위해 U+FEFF도 받았는데, 커밋 전 리뷰가 **그 분기가 도달 불가**임을 짚었다: 두 호출자(validate의 truth 순회 · seal-review의 펜스 검사) 모두 latin1로 읽어 마크가 항상 EF BB BF로 온다. 아무도 안 닿는 분기는 고장 난 분기와 구별되지 않으므로 보장을 실측 범위로 좁히고, 대신 **이름이 호출 지점에서 도메인을 말하게** 했다(디코드한 호출자가 조용한 `false`를 받아 가지 않도록). 회귀 두 건도 "두 디코딩"이 아니라 **두 소비자**를 잠그는 것으로 설명을 고쳤다. 받아들이는 쪽을 택하지 않은 이유도 적어 뒀다: `splitLines`가 두 도메인의 단일 관문이라 거기서 벗기면 utf8 리더와 latin1 라이터가 갈라지고(`seal-review`가 `splitLines` 결과를 다시 이어 붙여 쓴다 — 사용자 파일의 BOM이 조용히 사라지고 digest가 바뀐다), 드문 입력을 위해 split-judgment를 사는 거래가 된다. 클래스는 §11 장부에 승격 조건과 함께 올렸다.

**덤 — `ctlscan`이 BOM도 잡는다, 그리고 그 자리에서 실물을 하나 찾았다.** 이 패치를 쓰는 동안 **BOM을 지목하는 코드에 BOM 리터럴이 두 번 박혔다**(편집 계층이 escape를 번갈아 삼켰다; GroveSpec은 같은 자리에서 세 번 겪었다고 기록했다). 눈에 안 보이는 문자는 소스에서 안 보인다 — 그래서 기존 invisible-character 스캐너의 그물에 BOM을 넣었다(새 도구가 아니라 있던 그물의 확장). 첫 실행이 `quote-marker-model.mjs`의 **invisible 문자 목록을 invisible 문자로 적은 정규식**을 찾아냈고, 코드포인트 20개가 BMP 전 구간에서 동일함을 증명한 뒤 `\uXXXX` 표기로 바꿨다(property 168케이스 불변). 요약 줄의 라벨에서 숫자를 뺐다 — 소비자가 `sed 's/[^0-9]//g'`로 세므로 라벨의 숫자는 계수에 붙는다.

**No schema change, no migration.** 새 명령 하나(`interview`, 읽기 전용·비게이트)와 진단 문구 두 곳이 전부다. 기존 광산은 `.weavedoc/`와 `.claude/skills/weavedoc-*`를 다시 복사하면 된다.

## 2026-08-08.32

**v0.6.3 — verify's rules move to the write side.** Publishes bundle `.31`. Runtime bytes are identical to it — and to v0.6.2's, fingerprint `06f3106b039d` — because everything this release changes is **skill documents**: `gather` audits its conversion in both directions with a value sweep, `map` gains a self-audit step (including the corrections-are-re-grounded-in-place check), and `verify` states that it is the second pass. A new mine copied from this release gets write-time rules a v0.6.2 copy does not; nothing else differs. The fingerprint cannot distinguish the two installs — it hashes `bin+schema`, not skills — so compare the bundle date label for THIS upgrade.

**No schema change, no command change, no migration.** Existing mines adopt it by re-copying `.claude/skills/weavedoc-*`; `.weavedoc/` may be re-copied too but carries no behavioral change.

## 2026-08-08.31

**The verify lane's rules move to the write side, where they were always supposed to be.** Unreleased. Skill documents only — no runtime change, no schema change.

**The defect, stated by the user:** *"검증에 있는 룰은 자료를 작성할때부터 적용이 되어야해. 그걸 미처 못했을때를 대비해서 검증이 있을뿐이야."* Measured, they were right and the gap was wide. `verify` grades a conversion on three lenses (completeness · accuracy · hallucination) and an extraction on five (quote · coverage · atomicity · tags · consumer). Of those, `gather`'s self-audit carried **one** — the hallucination direction, converted→source — and `map` had **no self-audit step at all**. So the write side wrote loosely and a cold panel paid for it later, per material, forever: one real mine reached 50 unpassed cards that way, and a single material's re-check this week cost three cold reviewers plus a defender.

**`gather` step 7 now runs both directions and the value sweep.** The old step asked only "can every element of converted.md be pointed back at the source" — which cannot see a *dropped* table, and its own flag line said so out loud ("a converted.md with **more** sections than its source is an automatic flag" — more, never fewer). Added: the source→converted walk (nothing lost) and an exact cross-check of every value, table cell, date, name and quoted string. Spacing inside a quote is part of the value — a real run's `이야기 속` vs `이야기속`, preserved per position, was the evidence that no normalization had happened.

**`map` gains a self-audit step (new step 7; reindex and log shift to 8 and 9).** It runs *before* the indexes and the changelog on purpose: everything below it describes the cards as they stand, so auditing after logging means logging a delta you are about to change. Four checks — bodies are contiguous verbatim quotes, each claim says what its own body says (a real claim covered 5 of a table's 7 rows and `pull` shows the claim only, so the missing two were invisible to every consumer), the coverage manifest actually closes when read back, and one card holds one fact. Plus a fifth that fires when the run applied a `corrects:` material: the corrected cards must be **re-grounded in place at the same `tNNN`**. New cards carrying a correction while the old cards still point at the old material is the correction *appended, not applied* — a v2-style supersession chain in a schema that exists to be rid of them. That is precisely what happened on 2026-08-16, four times in one session, and nothing caught it because the rule lived only in map's §On-demand correction, which a run that never opens that section never reads.

**`verify` says out loud that it is the second pass.** A finding there is now also evidence that a write-side self-audit did not run — the repeating defect being the skipped procedure, not the missing check — and the lane warns against being leaned on.

**Harness (no bundle bytes).** The key-index probe stopped depending on a file it did not create. It briefly pointed at `WORKFLOW.md` — tracked, and deliberately not content-hashed by `compute_key` — which was the right property reached by the wrong means: the scratch build copies root files under `2>/dev/null`, nothing asserted the copy landed, and on the Windows leg it did not (`pathspec 'WORKFLOW.md' did not match any files`). That silence had been harmless for years, because the key hashes `$REPO/README.md` and never the scratch copy — until this case made one of those copies load-bearing. The probe now **creates its own file**, which has the same property by construction and depends on nothing.

**No check was added, and that is the point.** The first instinct was a `regrounded:` field plus a `MAT-CORRECTS-UNAPPLIED` diagnostic; the user rejected the reflex: *"불확실성을 기계적 처리로 해결하려는 경향이 있는데 … 문제가 생긴다는건 절차적으로 문제가 있는거지."* The honest reading of this defect is procedural — the rule existed, the run never read it — and a diagnostic would have let the same run proceed and print one more warning. Machinery earns its place where evidence sits *outside* the mine's readable surface (the intake ledger's `source.*` digests, where a falsified copy and its lockstep-edited cards are indistinguishable from the inside); it does not earn its place where a later reader can simply see the wrong shape, as here.

## 2026-08-08.30

**v0.6.2 — the mine gets a door, and the door watches both sides.** Publishes bundles `.27`–`.29`. Runtime bytes are identical to `.29` — fingerprint `06f3106b039d` — and this bundle moves only the label, the same shape `.24` and `.26` had for v0.6.0 and v0.6.1.

**What is new, in one line each.** A material now records **how it entered the mine** (`materials/intake-ledger.tsv`, written only by `weavedoc intake`), bound to a digest over its `source.*` **and** one over the mine's own copy, `converted.md`. A pre-ledger mine binds its backlog in place with `intake --anchor-existing`, as a person's explicit act, under a fourth declaration word (`anchored`) that never reads as `declared` and never as verified. `upgrade` reports what an unbound backlog costs instead of deciding in silence. And the `CLAUDE.md` pointer block became bundle-owned, with `validate` naming it stale by byte comparison.

**Why the copy is bound, and why that half exists at all.** The intake ledger shipped in `.28` watching the original. A real run then showed the other half is what gets edited: an owner said *drop this from the project*, and the session carried it out by **deleting a column out of a material** — the mine's own record of what a source document said — while re-cutting the truth cards that quoted it to match. Seals passed, coverage closed, `validate` was green at `247/247 sealed`, and the record disagreed with its original the whole time. The material had never been verified, so no digest existed to notice. `scope` now reports `stale (source)` and `stale (copy)` apart, and the copy line names the one thing a machine cannot judge: a conversion **fix** belongs there, a **decision** about the mine does not. Reproduced on a copy of that mine before shipping: `validate` green, `scope` names the material.

**Harness note (no bundle bytes changed).** The tag's first CI attempt was blocked by `meta_key_covers_the_git_index`, a meta-case that spawned a **nested `regress.sh` child** to compute a key for a scratch tree. Seven rounds chased that child's failures around — a silent `git add`, a silent `git init`, then an empty key — always green solo and red only under a loaded `-j6` sweep. The fix stopped relocating the symptom: `compute_key` is now **defined unconditionally** (it lived inside the driver-only branch, which is the sole reason a nested child was needed at all), so the case computes both keys **in-process** with `$REPO` repointed. That deletes a bash startup, a 5,000-line re-parse and ~25 spawns per measurement, and the flake with them. The probe also moved to `WORKFLOW.md` — tracked but **not content-hashed** by the key — so staging it can move the key through exactly one path, the index, and the fragile worktree-restore step is gone entirely. `tests/` is not part of the bundle manifest: fingerprint `06f3106b039d` and the 64-row manifest are byte-identical to what the tag names.

**No schema change and no migration required beyond the one command every pre-ledger mine already owed** (`upgrade --apply`, which now also says what it left unbound). `MAT-UNDECLARED`, `MAT-INTAKE-LEDGER` and `CLAUDE-BLOCK-STALE` are **warnings and never blocks** — every mine in existence predates all three, and a check that reddens every project at once is one nobody reads by the second day.

## 2026-08-08.29

**Unreleased — two defects found by running `.28` against the first real mine that held anchored rows**; one in the bundle, one in the harness. Both are the classes this repo keeps names for, caught by its own record-floor step in a live verify round.

**`census`'s intake line omitted `anchored`.** The classification is shared (`classifyIntake`), so the *split* cannot disagree between consumers — but each consumer's print statement is its own, and `census`'s shipped without the new word: `0 declared · 1 no-source · 0 legacy-unbound · 0 undeclared of 32` over a mine holding 31 anchored rows — four buckets summing to 1 while claiming to describe 32. The existing census case ran with the bucket at zero, which is exactly how an omitted bucket looks identical to a counted one; the new case pins the line with `anchored` **non-zero**. (The two-readers split on the display axis — the lane the `.28` work itself had just documented for `scope` vs `validate`, recommitted one consumer over.)

**`meta_key_covers_the_git_index` staged its probe with rc unchecked and stderr discarded.** Under a `-j6` sweep on MINGW the `git add` sporadically failed outright, and the case then reported *"the index is not in the key"* — a key defect it had not found, wearing a parallel-only-flake face (solo runs always passed; observed twice, `before==after==`the unstaged key). The probe is now **verified by the index listing** — never rc alone, and never `git diff --cached`, which in this commit-less scratch repo has no HEAD to diff against (the first hardening attempt used it and manufactured a persistent false fixture-failure) — with three bounded retries; on true refusal the case fails as a **fixture fault quoting git's own words**, never as a false key verdict. And the key comparison itself now **measures twice on equality**: the subject is deterministic code, so a key that truly stopped covering the index answers the same on every re-measure and stays red — while the environmental shape this case kept producing under load (staging *verified* in the parent, one child answering with the unstaged key — observed on MINGW `-j6` and once on the Linux leg) is absorbed, with both readings and the parent's own index hash kept in the failure diagnostics so a genuine red names which side disagreed. The scratch build also stopped staging the whole copied tree: the assertion only needs an index whose *listing* moves when the probe lands, so the index is seeded with **one file** — the flake's next relocation was exactly the old `git add -A` (CI went red one step earlier, "could not build a scratch git repo", on two OSes), and every git step in the case now fails loudly with git's own words instead of a verdict about the key.

**Unreleased — the mine had no door.** A material entered the mine by being written. `gather` created `materials/<id>/` with an ordinary file write, the CLI carried no intake command at all, and every one of the nine `MAT-*` checks asked whether the folder had the right *shape* — id padding, enum values, a resolvable `corrects`. Not one of them, and nothing anywhere else in the runtime, asked where its bytes came from. **So a material the user handed over and a material an agent invented were, to this runtime, the same object.**

**Why that is worse than a missing check.** The agent that writes a material also writes the cards that cite it. An invented material is therefore *structurally perfect*: its quotes match its source because the same hand wrote both, `coverage.md` closes, the verbatim seal passes, `validate` is green. Every check added downstream of a forgeable root only makes the mine state the forgery with more confidence — `247/247 sealed` means *the cards agree with the materials*, never *the materials agree with the world*. A real run (2026-08-14, the Echo mine) walked most of the way there: the owner said "delete the Knock:One personal narrative" — an instruction about the **mine**, not a fact about the world — and the session began registering it as correction material `m033` with `corrects: [m003 §6]`. What stopped it was one incidental judgment, *there is no original to quote*. A plausible invented sentence would have passed `validate` intact. And the rule was already written, twice, in `weavedoc-gather/SKILL.md` ("Set aside anything that's a **direction about the document** — that's not a material"; "the user must **declare** it; never silently absorb prior chat as a source"). **The rule existed and nobody re-read it.** That is the shape of the defect, and it is why this bundle does not add a sentence to a skill.

**The fix is not new — it is the design that was only ever applied to one lane.** The verification lane has had this device since v0.3.2: a machine-owned append-only ledger, one row per unit, digest-bound, `legacy-unbound` for what predates it, counted apart and never absorbed. `materials/intake-ledger.tsv` is that device applied to intake. `weavedoc intake [--no-source] <material-id> <note>` writes it — a **tree digest over every `source.*` in the folder** (so adding, removing, renaming *or* editing an original moves it), how many files that digest covers, and a note recording how it arrived. `validate` warns `MAT-UNDECLARED` for a material with no row; `MAT-INTAKE-LEDGER` names ledger damage *before* those lines, because a permissions fault must not read as "every material in this mine was fabricated". `scope` prints the lane split — `declared (digest-bound) · no-source · legacy-unbound · stale · undeclared` — and is where the digests are actually **compared**, since it is the command that re-reads every original; `validate` and `census` report row presence and say so, so neither prints "digest-bound" for a comparison it did not run.

**It does not prevent fabrication, and designing it that way would have been the more dangerous choice.** An agent can call `intake` and invent a `source.md` in the same breath. What is removed is fabrication's status as the **default** and its **invisibility**: a silent file write is no longer sufficient, the alternative leaves a row with a digest bound to bytes that had to exist on disk, and a material with no row is named out loud. The judgment stays with the human, where this tool puts every judgment.

**A WARNING, never a block — and that is a constraint, not a preference.** Every mine in existence predates this ledger, so a blocking version would redden every project at once and be switched off within a day: the same outcome as not shipping it, minus the trust. (The judgment `.27` shipped one bundle earlier under `CLAUDE-BLOCK-STALE`: *a warning, never a problem, and it must not block a ship.*) `upgrade --apply` backfills a pre-ledger mine's rows as `legacy-unbound` — real history that binds no bytes — on **both** paths: inside the v2→v3 migration, and on an already-v3 mine, which is why `upgrade` no longer returns "already schema v3" from the version field alone but checks whether that backfill is still owed. After the backfill, `MAT-UNDECLARED` means what it is supposed to mean: a material that appeared *after* the ledger existed and was never declared.

**`--no-source` is the one ruled exception, and it is load-bearing.** Without it the check dies of a single true case — the real mine's `m028`, where the user ruled "원본 없음 — 대조할 대상이 없으므로 검사 자체가 해당 없음". One permanent false alarm is how a warning stops being read. It is not free: the ruling goes in the note, it binds no bytes, and it is counted apart in `scope`, `census` and `FORMATS.md`.

**Three subtractions, not additions.** The append-only ledger *transaction* (atomic create, torn-row refusal, verified rollback, and the created-here case where "as before" means absent) moved to `write.mjs` and now has one spelling for both ledgers — `attest`'s sentences are byte-identical, its fault-injection harness drives the shared body. The ledger *reader* is `verify.mjs`'s, parameterised over the row filter and the recognised words rather than copied. And `raw-source-model.mjs` — shipped hardened in Phase 1 and marked "UNWIRED, no production consumer" — is now wired: `intake` is its first consumer, which makes its refusals load bearing (a `source.*` that is a symlink, a junction, a hardlink to `converted.md`, or a file rewritten mid-read cannot be sealed as an original).

**Two cross-column clauses carry the whole file.** A word that binds a source (`declared`, `anchored`) must hold a 64-hex digest *and* a positive source count; a word that binds a copy (those two plus `no-source`) must hold a 64-hex `copy` digest. `intake` always computes what it writes, so a hand-written row carrying `-` claims a binding to bytes nobody hashed — this ledger's own subject, performed on the ledger. Such a row is not a declaration with a missing field; it is damage, and the material reads as undeclared. **Checks:** 28 regression cases — declared·undeclared·the `--json` warning surface·the no-source refusal and its ruling·staleness on each side separately·a tab in the note·both hand-written binding-without-digest rows·an unknown declaration word·a headless row·an unreadable ledger·a ghost row·a retracted material·an aliased source·the census split on both of census's exits·the backfill on an already-v3 mine and inside the v2→v3 migration (with its report)·the anchor batch, its anti-laundering refusal, its partial-batch naming, and the lifecycle stamp *not* reading as a copy edit. The dirty-worktree asymmetry is deliberate: the v2→v3 path is a transform whose only undo is git, while the backfill appends to one machine-owned ledger and touches nothing else — the same class as `attest`, which requires no backup either. Demanding one would have put the friction on the single command every existing mine must run to adopt the ledger, at the moment its worktree is dirty from ordinary work. The pristine fixture now carries an original and declares it **by running the command**, so every sweep exercises the write path and the states this ledger distinguishes are testable apart.

**The copy is bound too — the half the source digest cannot see, added after the incident finished playing out.** The tree digest catches an *original* being rewritten and says nothing about `converted.md`. The same real run (2026-08-14) showed that is the half that gets edited: the owner's "drop it from the project" was carried out by **deleting a column out of `materials/m003/converted.md`** — the mine's own record of what the source document said — and the truth cards quoting that table were re-cut to match, so seals, coverage and `validate` stayed green (`247/247 sealed`) while the record disagreed with its original. The material had never been verified, so the verify lane's digest did not exist yet; nothing on the mine could name the edit. Now every intake row also carries a **`copy` digest of `converted.md`** — through the verify lane's own `matDigest` (frontmatter `status:` excluded, so a lifecycle stamp does not cry stale), never a second spelling of "the material's bytes". `scope` reports the two sides apart — `stale (source)` and `stale (copy)` — because they fail for different reasons and want different answers, and the copy line names the one distinction the machine cannot judge: *a conversion FIX belongs here; a DECISION about the mine does not — retract the truths or enter a correction material, and never edit the copy to say what the original did not.* Reproduced on a copy of the real mine: `validate` green, `scope` names `m003`.

**`intake --anchor-existing <note>` — the migration answer, as a person's act.** A pre-ledger mine's backlog binds nothing and just sits there, editable on either side without trace. The way out cannot be for `upgrade` to hash the backlog on its way past: a digest minted by a migration reads afterwards as evidence while recording whatever was on disk the moment a tool ran — *including an edit made ten minutes earlier* — which is how a falsified copy becomes canon, and the real mine came within one command of exactly that. So binding the backlog is a separate, explicit act by a person vouching for the tree. It writes **`anchored`, a fourth word, on purpose**: collapsing it into `declared` would let a mine that anchored its backlog this morning report "32 declared" — overstating the record, the one failure this ledger exists to prevent, committed about itself. Anchored is **not** verified (the command says so in its own output), it never re-anchors a material that already carries a binding — stale or not, because adopting whatever a stale material was edited into would turn the command that exists to *expose* an edit into the one that buries it — and materials needing a ruling (no `source.*`) are named and skipped, never batched. `upgrade` now **reports** the unbound count and what it costs instead of minting its rows in silence: leaving a backlog unbound was always a decision, and it was being taken on the owner's behalf without ever being put in front of them.

**One extraction, and a guard it forced.** The append transaction's eight outcomes are spelled once (`sayAppendFailure`) instead of twice, and both consumers' outcome tables now refuse an unhandled kind with a sentence naming it rather than printing `undefined` — the day `write.mjs` grows a ninth outcome and only one consumer is taught it, the failure says so instead of saying nothing.

## 2026-08-08.27

**Unreleased — the pointer that outlived the schema it described.** A field report on a migrated mine (Echo, bundle `.26`, `validate` PASS) found that the block `init` plants in the project's `CLAUDE.md` was still the v2 one. Nothing had gone wrong with the migration: `upgrade --apply` moved the schema, the validator, `READ.md` and 271 cards to v3 exactly as designed — and then the one artifact sitting *outside* the mine stayed behind, wearing `<!-- weavedoc:begin -->` markers that implied an owner it did not have. `grep -rn "weavedoc:begin" .weavedoc/` returned nothing; `grep -rn "CLAUDE.md" .weavedoc/bin/` returned nothing. The block was written once, at init, and read by nobody since.

**Why a stale pointer is not a typo.** CLAUDE.md is injected into every session *before any file is opened*. The block's parenthetical — `(status filtering, as_of, provenance)` — therefore reached the reader ahead of the file it referred to, and the reader completed the pattern: one session opened `READ.md` first, exactly as the block instructs, and still reported the **v2** protocol as though quoting it, cited a `status: ok` field the mine does not have, built the user's options on that model, proposed an action `validate` rejects as `TRUTH-V2-FIELD`, and — when challenged — said `READ.md` was out of date. It was not; the file was correct v3 throughout. **A wrong model does not merely produce a wrong answer: put a question to the user on top of it and the error is laundered into a decision**, which is how two unnecessary edits to original source material entered that session looking consented-to. The same block also told the reader to run `bash .weavedoc/bin/weavedoc pull` — an entrypoint deleted in `2026-08-05.3`, so the recommended command had not existed for three months.

**The block now has an owner: the bundle.** Its text ships as `.weavedoc/templates/claude-block.md` — one copy, hashed in the release manifest — and `weavedoc-init` copies that file verbatim (the markers are *in* it, so planting is a copy and never an assembly). `validate` byte-compares the marked region against it, CRLF-normalised, and warns `CLAUDE-BLOCK-STALE`; `CLAUDE-BLOCK-NOTEMPLATE` fires when the template is missing, because an un-run comparison must never read as a pass. Both are **warnings**: a stale pointer is not a mine-integrity failure and may not block a ship. Silent when neither marker is present — a project that never planted the pointer has no pointer to be stale. **The machine does not rewrite the block**, and that is deliberate: the mine's writers do not reach outside the mine, so the repair is re-running `weavedoc-init` (its reconfigure path already re-ensures this exact artifact). UPGRADING.md now says so at the point of the migration that exposed it.

**The block is a pointer, and a pointer may not summarise.** The `(status filtering, …)` parenthetical is gone, and the rule replacing it is stated where the block is written: a summary of a *versioned* document is a summary that must eventually lie, and — sitting in CLAUDE.md — it wins against the eyes of whoever opens the original next. What replaces it is one line telling the reader not to recall READ.md from memory, which is version-independent and counters the failure that was actually observed. The same sweep found the general shape of the defect and named it in `weavedoc-init`'s Rules: **what init PLANTS may not carry version-dependent prose**, because a bundle file travels with the bundle and a planted file does not. One more instance fixed under that rule — `templates/project.md`'s `authority` comment said "legacy-inert (schema v3)" in a file copied into the mine once and never revisited.

**Checks.** `doccheck` gains two: the shipped block must exist, carry both markers, name `.weavedoc/READ.md`, and **not name `status`** (a TEXT check, named as one — it proves the vocabulary that caused the incident is gone, never that no summary can return); and no live surface may invoke `.weavedoc/bin/weavedoc <cmd>`, the deleted bash entrypoint — matched with a trailing space so README's historical mention of the file by name stays legal, and with `notes/`/`CHANGELOG.md` excluded on purpose, since rewriting a recorded measurement to satisfy a grep is falsifying the record. Eight regression cases cover absent · current · stale · CRLF · broken marker pair · **duplicated block** · missing template · the `--json` warning surface; five mutations (drop the CRLF normalisation, silence the missing-template branch, require a well-formed pair before warning, drop the duplicate branch, drop the comparison) each kill their case. The duplicate branch is the same hole one level down: a rewrite reaches only the first marked region, so a second copy below it is a pointer no repair touches and — if the first one matches — no comparison sees, while the session reads both.

## 2026-08-08.26

**v0.6.1 — the migrator's two defects, fixed at the source.** Publishes bundle `.25`. Runtime bytes are identical to it — fingerprint `2ca58ddb40b6` — and this bundle moves only the label, the same shape `.24` had for v0.6.0.

**Why there is a patch release at all.** v0.6.0 migrated a real 274-card mine, and the truths-axis cold verify run immediately afterwards found two blocking defects that the migration itself had created. Both are in the migrator, both are the kind that a synthetic fixture would not have surfaced (one needed a coverage ledger with superseded values behind it; the other needed a mine whose log a human would read), and both are now fixed with red-first cases and killed mutations. A v2 mine migrating on v0.6.1 keeps its coverage accounting intact and gets a mine log with no mangled bytes; a mine already migrated on v0.6.0 needs the same two repairs by hand — the `.25` section names exactly what they are.

**No schema change, no command change, no migration required.** `upgrade` behaves identically except for the two writes above.

## 2026-08-08.25

**Unreleased — two defects the real migration surfaced, both in v0.6.0's migrator.** Found by running the truths-axis cold verify on the just-migrated Echo mine (T1–T5 + defender, 47 units): the two blocking findings that survived triage were both created by the migration itself, so they are fixed here rather than papered over in the mine.

**A coverage bullet is now rewritten as a skipped entry, never dropped.** The scrub rule was "a bullet whose every truth id left is dropped, a multi-id bullet is trimmed" — and dropping erases *the record that the element existed at all*, in the one ledger whose entire job is the accounting "every fact-bearing element is extracted or explicitly skipped". Measured on the real mine: seven bullets vanished across m011·m013·m021, and the two m021 elements they covered (the birthday table, the debut-date section) went from *explicitly mapped* to *never mentioned* — so the next map would read them as unprocessed and re-extract the exact dates this mine had just superseded (초아 3/20 vs the live 3/21). The bullet now keeps its element description, loses the now-empty mapping tail, and gains a reason. The reason may **not** name the deleted ids: `validate` rejects a coverage mention of an id the mine no longer holds, so naming them would trade one dangling reference for another — which is the same class as the other finding.

**The mine log's appended line goes through `U()`.** The migrator writes it with the latin1 writer — the byte domain that carries a mine's non-UTF-8 bytes through untouched — and a raw source literal there keeps only its low byte: `→` landed as `0x92`, `—` as `0x14`, **a C0 control character**, in a real mine, shipped in v0.6.0. `write.mjs` has carried the `U()` helper *and this exact warning in its comment* since the bundle `.7` incident put four `0x14` bytes into `schemas/v3` from the identical cause; the migrator simply did not route through it. A concept grep over every file-writing path settled the rest: `reindex` and `retag` already convert at the boundary, `attest` writes UTF-8 with no encoding argument, and the migrator was the only owner that skipped it.

**The check that was missing is now a case, not a CI path.** CI's control-character scan covers repository files; nothing watched what the runtime **writes into a mine**. `acct_upgrade_ledger_lines_are_utf8` runs `ctlscan` over the migrated mine's `changelog.md` and `coverage.md` and asserts the arrow survives as UTF-8; `acct_upgrade_coverage_element_survives_as_skip` pins the element label, the skip reason, the absence of the deleted id, and a validate whose only red is the predicted `CONFLICT-OPEN`. Both were red before the fix, and both mutations (removing `U()`, restoring the drop) kill. 555/555.

## 2026-08-08.24

**v0.6.0 — schema v3: a card that exists is canonical.** The release of the v3 minimal core (bundles `.18`–`.23`, published together per the plan's completion condition: schema · migrator · docs · tests in one tag). Runtime bytes are identical to `.23` — fingerprint `63f4c1a6ae4f` — and this bundle moves only the label, the v0.5.20 precedent.

**Breaking: every existing mine must migrate.** A v2 mine gets one answer from all eleven ordinary commands (`VER-V2-UPGRADE`) until `weavedoc upgrade --apply` runs; a v1 mine routes through the pinned bridge runtime v0.5.21 (commit `0257167`) first. The migrator's backup is a clean git worktree — checked, never operated — and its verify is a conservation equation plus an EXACT validate expectation. See [UPGRADING.md](UPGRADING.md); the rehearsal on a real 274-card mine is in `.21`.

**What changed, in one line each.** Truth cards lost their four state fields (`status`/`conflict_with`/`resolution`/`superseded`, now rejected as `TRUTH-V2-FIELD`) — the value changed? edit the card in place, same id, and the past lives in Git. An undecided disagreement lives in `.weavedoc-state/conflicts.json` (open entries only; resolution IS deletion, no archive, no winner field, no suppression list) and blocks shipping while open. Ids come from a monotonic allocator (`.weavedoc-state/id-sequences.json`) that never re-grants a deleted number, so a numbering hole is normal and an old citation can never come to mean a different fact. Both state files live OUTSIDE `.weavedoc/`, so replacing the runtime bundle wholesale cannot overwrite mine state. Two commands write them (`conflict add|list|remove`, `alloc`), two tripwires guard them (`IDSEQ-BEHIND`, `CONF-*-DANGLING`), and validate fail-closes on a store it cannot read — unreadable state never reads as "no conflicts".

**The division of labour is the point, not the mechanism count.** Meaning is judged by the AI, decisions are the human's, and the machine keeps the ledger and pulls the byte tripwires: there is no path in this release by which a machine picks or recommends a winner — no authority rank, no date order, no recency. That is why the previous plan's locus registry, six-axis transition table, derived calculator, confirmation-map rework and migration debt manifest are all absent: each was the machine judging the shape of language, and language is infinite. The tag discipline in `map` (read the existing tag list · reuse · ask when ambiguous · re-check on edit) replaces them, and `doccheck` checks the sentences are still there.

**Evidence.** 553 regression cases green on Ubuntu, Windows and macOS (all three required); doccheck green; the bundle manifest covers 61 behavior-deciding files. The rehearsal mine migrated 274 cards → 248 kept · 26 deleted · 0 moved, with the human ledgers byte-identical, and its first run FAILED its own verify on 12 dangling coverage mentions — the exact-expectation doing its job, mechanized and pinned as a case.

## 2026-08-08.23

**Unreleased — slice 3: the describers move with the rule, all of them.** The flip (.19) synced the primary describers — FORMATS' truth section, READ rule 2, WORKFLOW §4, README's validate/pull rows — and this bundle closes the rest of the population: the skills a cold session actually executes, and every secondary sentence the concept grep still caught teaching v2.

**map carries the v3 loop and the tag discipline.** Step 4 records a disagreement as a conflicts.json entry through the CLI (three shapes, total: challenger-vs-card · card-vs-card with both claims as self-contained candidates · no-settled-current with `targets: []`), and cards never wear it. Step 5 is the five human rulings and their applies (keep · adopt-in-place · corroborate · split-by-hidden-axis, which is where v2's 병기 went · reject-all), each ending in entry deletion — resolution IS deletion, and re-detection compares fresh. The correction table loses its status vocabulary: withdrawal = delete + `removed:` line (the allocator never re-grants, so no tombstone), retracted sources mean re-ground or remove (`TRUTH-SOURCE-DANGLING`), ids come from `alloc truth` only. And the **§3 tag discipline** lands as four rules (read `tree.md`'s list first · reuse similar tags · ask when ambiguous · re-check on edit) with the boundary stated: the machine narrows by tag and never interprets one; "same fact?" is judged inside the neighbourhood, by the AI. **doccheck check 7** pins all four sentences (acceptance test 19; mutation-verified green→red→green — removing a rule names it).

**The other skills stop teaching dead machinery.** write's conflict guard reads the open lane instead of card statuses; review's A0 and deterministic floor name the store, `CONFLICT-OPEN` and the dangling tripwires; gather routes retraction to re-ground-or-remove and `dated` stops being a resolution axis (context for the human, never an ordering rule — nobody, machine or AI, resolves by date now); init loses the attribution interview question (병기 is the 분리·병합 ruling, per entry — the config key stays legal for migrated mines, unread); gaps counts over cards that exist and treats open-lane values as pending, not missing; verify's delta speaks added/edited/removed; reviewers' T5 gets v3-native consumer failures (a basis that left the mine; a contested card cited as settled because only the open lane shows the dispute).

**Leftovers the grep caught beyond the skills:** WORKFLOW §5's `decision_kind` guard (now `provenance: adopted` carries that trace) and §6's validate/census/pull rows re-derived from the running v3; FORMATS' `authority` and config `attribution` marked legacy-inert with the reason (no ruling is ever by role rank; the keys stay legal so migrated mines validate), `corrects` re-pointed at re-grounding, the changelog example rewritten to v3 kinds, the attest-tombstone sentence dropped; METHODOLOGY §5.2/5.3 rewritten to the three-line division (AI detects · human rules · machine keeps the ledger; the split IS the record); README's dead `N tombstone` legend bullet deleted and attest's refusal scoped to retracted materials; `REQTAG-EMPTY`'s message and cmd-status's dangling v2 comment fragment cleaned. Suite unchanged at 553/553 — no contract moved; the describers caught up to it.

## 2026-08-08.22

**Unreleased — the migrator learns the document mode FORMATS already declared.** An external probe (2026-08-13) found the .21 migrator reading only the single-file document spellings (`plan.md`/`draft.md`/`review.md`/`final.md`) in the two scans that walk documents — while FORMATS declares a second, multi-file mode (`draft/`·`final/` chapter trees). Both consumers of that assumption were live defects, one of each blocking class: the **high-water scan** never saw a `t250` citation sitting in `documents/d1/draft/01.md`, so the allocator seeded at 2 and a later grant would reissue t250 under a different fact — the data-destruction class, deferred until the collision; and the **cited-leaving preflight** let a chapter citing a to-be-deleted card pass silently — 오통과 on the stop whose whole job is refusing dangling citations BEFORE the first write.

The fix is one enumerator, not two patches: `docFiles()` lists every document surface (the four single files plus a recursive walk of both chapter trees) and BOTH consumers iterate it — the port-lessons class where a rule taught to one consumer leaves its twin defenseless is closed by construction, because there is no longer a second copy of the assumption to drift. Two cases pin the probe's exact shapes (a chapter file lifting the high-water mark to 251; a chapter citation of a leaving card blocked and named `d1/draft/01.md: t002`), and the mutation that removes the tree walk reddens both.

## 2026-08-08.21

**Unreleased — slice 2: the v2→v3 migrator, and the real mine walked through it.** backup → transform → verify, nothing cleverer: the backup is a CLEAN git worktree (checked read-only, never operated — recovery is `git restore . && rm -rf .weavedoc-state`, printed as words), and there is no transaction manifest or recovery state machine, because the plan discarded that class and git already is one.

**The transform is total over the v2 status axis.** ok cards keep their file and lose exactly the four v2 lines (byte-exact strip, no reserialization); discarded/retracted cards are deleted and their MACHINE-ledger rows go with them — the verify sidecar rows and, learned from the rehearsal below, their coverage.md mentions (scrubbed per-line: a bullet whose every truth id left is dropped, a multi-id bullet is trimmed); conflict cards move losslessly into conflicts.json (surviving `ok` partners as targets, all-conflict components as `targets: []` — migration MOVES an undecided disagreement and never resolves one, so post-apply validate is red by that entry alone, by design). `superseded` is a winner's field and never a deletion class. Three stops land BEFORE the first write: `unsupported` cards (silent canonical promotion), authorized 병기 (`resolution.type: attribute` — "both are right" always names a hidden axis; write it into the claims), and documents citing cards about to leave (a dangling citation is the exact corruption the id discipline exists to prevent). `decided_by: machine` picks are reported, never blocked. The allocator seeds from a pre-deletion high-water scan over every mine-owned surface — a document citing t073 with no such card still lifts the counter past 73.

**The verify is the warranty:** one conservation equation (v2 cards = kept + deleted + moved, zero loss, zero duplication) and one EXACT validate expectation (only the predicted CONFLICT-OPEN, or clean when nothing moved) — anything else fails the migration and prints the restore words. Preflight predicts the two ways that expectation could surprise (orphaned required_tags, cited leaving cards) so apply never discovers them late.

**The rehearsal on the real mine (an Echo copy, runtime bundle replaced the deployment way with config preserved): 274 cards → keep 248, delete 26, move 0** — and the first run FAILED its own verify with 12 dangling coverage mentions, which is the exact-expectation doing its job; the coverage scrub above is that finding, mechanized and pinned in the suite. Second run: conservation holds, validate fully green, census/pull/status all answer, the human ledgers byte-identical, allocator next t278/m33/c1. Nine new cases (end-to-end with byte-level strip assertions · dirty/no-git refusals · all three preflight stops · ok-partner targets · read-only --check · the verify naming an unexpected problem), eleven targeted mutations, ten killed — the survivor (removing the conservation equation) re-counts the transform's own loop, unreachable by any legal input, and is documented in the case rather than hunted with an artificial one.

**Unreleased — the state files get their write surfaces, and the tripwires close.** Slice 1's bundle B2: two commands and two cross-checks, all of them ledger machinery — the division of labour holds by construction, because there is no surface here that could pick a winner.

**`weavedoc conflict list | add <entry.json> | remove <cNNN>`.** Detection arrives already made (the AI's judgment); the ruling never happens here — `remove` records that a ruling was applied elsewhere, by deleting the entry. `add` takes the payload as a JSON file (claims are project-language prose, and prose-through-argv is a per-shell quoting lottery this repo already refuses to play), validates it with the same parser `validate` trusts, and grants the id itself from the allocator — a caller can neither pick nor reuse a number, and a payload carrying `id` is refused outright. Allocator first, store second: a crash between the two burns one number (harmless — monotonicity is the contract, density never was) where the reverse order could seat an entry whose id would be granted again.

**`weavedoc alloc <conflict|material|truth>`** grants the next id and prints it — the only minting path. Both commands ride the single-writer admission gate and the v3 version gate like every other mutating surface.

**Two validate cross-checks, judged after the walks because they need the mine's id population:** `IDSEQ-BEHIND` (the allocator's next counter at or below an observed id — an allocator left behind by an out-of-band write, named before the collision instead of after it) and `CONF-TARGET-DANGLING`/`CONF-SOURCE-DANGLING` (a store entry pointing at a card or material the mine no longer holds — the reference the resolve flow would otherwise trip over).

Seven new cases pin the surfaces (monotonic grants across a deletion, the closed namespace, the add/remove round-trip in which a NEW disagreement gets a NEW number, caller-supplied ids refused, the store contract enforced at the door with nothing written, and both tripwires). The first sweep caught the suite's own shape: ten fixtures hand-mint `t002`/`m002` and the new tripwire flagged every one — which is the tripwire working, so the fixtures now recompute the allocator from the tree (`mint`, one helper, never a per-case constant) instead of the tripwire learning to look away.

**Unreleased — the flip: this runtime is v3-only, and a card that exists is canonical.** Slice 1's main bundle (B1), under the approved plan's three-line division of labour: meaning is judged by the AI, decisions are the human's, the machine keeps the ledger and pulls the tripwire.

**The version gate is decisive, everywhere.** Eleven ordinary commands refuse a non-v3 mine with ONE answer — which migration path (`VER-V2-UPGRADE` → this runtime's coming migrator; `VER-V1-BRIDGE` → the pinned v0.5.21 bridge, commit 0257167) — and no verdict about anything else. That severity is load-bearing: a v2 card satisfies every v3 required key while its whole state machinery stays invisible to v3 checks, so a v2 mine minus this gate would validate CLEAN. The v1 dual-reader (seal leniency, the JSON `schema_v1_mine` field, the dual-reader notice) retired with the gate, and the v1→v2 migrator with it — `upgrade` is a refusing stub until slice 2 lands the v2→v3 migrator, with the slice-2 design summarized in its header where the next session will look.

**Truth cards lost their four state fields.** `status`/`conflict_with`/`resolution`/`superseded` are gone from the schema, and because the optional-key list is descriptive, `TRUTH-V2-FIELD` rejects them explicitly — state growing back onto cards is discarded machinery returning. Every card seals (no tombstone exemptions), every card's tags cover, and the consumers dropped their status branches whole: pull's five-way rendering, census's tally and its changelog-explained numbering holes (the mine log is never a judgment input), scope's tombstone class, reindex/impact's status suffixes, attest's truth-side refusal.

**The two state files are wired, read-only.** `validate` fail-closes on a missing (`STATE-MISSING`) or unparseable (`STATE-MALFORMED`, the model's finer codes riding in the message) state file — unreadable state never reads as empty — and blocks shipping while any conflict entry is open (`CONFLICT-OPEN`). `status --open`'s conflicts lane reads the store instead of card fields: targets, each candidate claim with its source, and a malformed store surfaces as "UNKNOWN, not zero". Which caught this bundle's own defect in the first run: the lane read the store latin1 and templated it out as mojibake — the fourth hit of the two-encoder class, fixed by reading the machine's own UTF-8 JSON as UTF-8 and emitting through the text-domain helper.

**The suite was re-based, not patched.** The pristine fixture is a v3 mine from birth wearing `review_legacy` — the one legitimate digest-less review next to a final, exactly what a migrated mine looks like — so 250+ mutation cases run free while the gate stays honest; `mk_v2` became `mk_sealed` (strip the marker, seal for real). Sixty dead-contract cases were deleted (enumerated in the commit message), the living-contract/dead-fixture cases were re-fixtured, ten new cases pin the flip's contracts (the gate both ways, the stub's three answers, both state-file failures, `CONFLICT-OPEN` round-trip including the two different zeros, `TRUTH-V2-FIELD`), and the dormant artifact-role loader narrowed to v3-only (232→212 properties) — its v2 adapter would otherwise have been a second v2 reader in a runtime that just removed its first.

**The describers moved with the rule** (the .15–.17 lesson, applied before a reviewer had to): FORMATS' truth section now states the card contract and a new `.weavedoc-state/` section owns the two files' contracts; the diagnostic table dropped 14 dead codes and gained 6; READ.md's rule 2 became "a card that exists is canonical"; WORKFLOW §4 is the four-step detect(AI)→record(machine)→rule(human)→apply(AI) loop; README's validate/pull rows match the runtime that ships.

## 2026-08-08.18

**Unreleased — slice 1 of schema v3 opens: the two state-file models, unwired.** The v3 plan was approved 2026-08-13; this is bundle A of slice 1, in the same shape every Phase-1 model landed in (raw-source, quote-marker): the model plus its properties file, nothing importing it yet.

**`id-sequences.mjs`** is the typed monotonic allocator (`.weavedoc-state/id-sequences.json`, namespaces `conflict|material|truth`). Canonical-current deletes cards, and max+1 scanning reuses the highest deleted number — after which an old `<!-- t:t042 -->` cites a different fact. Fail-closed both ways: a malformed file never reads as "start from 1", and counters are refused at the TEXT above 15 digits, because `9007199254740993` leaves `JSON.parse` already rounded and `isSafeInteger` then approves the rounded value (the canonId lesson, applied before the door instead of after it).

**`conflict-store.mjs`** is the temporary conflict store (`.weavedoc-state/conflicts.json`): open entries only, resolution is deletion, `targets: []` is the legal *undecided* state — and the parser refuses an `archive`/`accepted` key outright, because history growing back as an "extra" key is how discarded machinery returns. Key vocabularies are closed at every level (a typo'd candidate key silently dropped is a claim the user can no longer adopt), id spellings are exact (`c001`, never `c1` — the m1↔m001 incident), and serialization is canonical: sorted by numeric id, fixed key order, absent optionals omitted, one byte spelling per store state.

Both landed red-first (the properties files failed on `Cannot find module` before the models existed), 279 property cases across 18 groups, twelve targeted mutations all killed — after the mutation harness itself was fixed: its first run restored via `git checkout` on files git had never seen, so every mutation stacked silently and every verdict was noise. Restore is `cp`/`mv` now, with a `cmp` guard that a sed actually bit.

**Unreleased — a rule's describers are owners too.** Third cold-review round, two findings, both the class `.15` already named and then re-committed: the rule's *operating* owners were synced (engine + both counting SKILLs) while the documents that *describe* the contract were not counted. `verify.md`'s frontmatter contract in FORMATS and the shipped `review.md` template still said the count resets only on a failing/blocking round — a cold session resuming a loop from those words alone would count a bar-cross-downgraded round as clean and end the loop one round early, which is exactly the false-pass `.16` closed. Both now state the third reset condition. The evidence this time is a census, not a grep of the phrase being edited: every `consecutive_passes` mention in the tree (schema, schemas/v3, FORMATS, template, both SKILLs, engine, harness fixture, changelog history) was enumerated, and these two were the only remaining owners of the reset wording.

## 2026-08-08.16

**Unreleased — a downgrade's test is the next round, and the loop must not end before it.** One follow-up to `.15`, raised by the second cold review round and closed by the user's own sentence: "다음 라운드가 없으면 '불거질 수 있다'는 거짓이지."

`.15` kept ticket-downgraded findings re-raisable — the accepted safety valve was "the next fresh cold panel may re-raise it with the ticket". But that promise presumed a next round exists: a downgrade that crosses the blocking bar could land in a round that counts as clean, satisfy `repeat`, and end the loop with no fresh panel ever testing it (at `verify.strength: 1`, a consequence-less real critical could ship that way). Now a **bar-crossing ticket-downgrade leaves the round not clean** — the convergence count resets, so the next fresh cold panel always runs. Nothing goes to the human and the grade is not re-argued: the panel either re-raises the finding with its ticket, or a grade that survived two independent cold reads stands. The two-strikes rule, guaranteed instead of hoped for. The engine and both counting owners (verify §6, review convergence) state it in the same words.

## 2026-08-08.15

**Unreleased — a grade is argued by ticket, and the defender always sits.** Skill text only, no runtime bytes: review-grading discipline in the shipped skills, from a GroveSpec-alignment pass, cold-reviewed externally and corrected once by the user.

**The defender runs at `standard`, not just `full`.** The engine heading said "`full`; optional `standard`" while review SKILL B.3 said "run triage" with no condition — two documents, two answers, and which one a round obeyed depended on where it entered. Both now say the same thing: mandatory at `standard` and `full`; at `light` only the producer rule (the session that produced the conversions never self-triages) forces one.

**Each grade names its entry ticket.** critical: the wrong statement + its consequence. should-fix: the exact spot + the concrete misreading it produces. nice-to-have: the better version in one line. A finding missing its ticket files one grade lower — a *formal* call the defender may finalize; *semantic* downgrades still go to the Human queue. The prior text already let a consequence-less finding be dropped outright, so the ladder narrows that hole rather than opening one. And a ticket-downgrade is never condensed into do-not-raise: the next round's fresh cold panel may re-raise the finding *with* its ticket, and one that keeps failing to produce it has found its true grade (user-ruled 2026-08-12, against routing machine downgrades to the human — grading is the AI's job; the queue is for decisions).

**One grade vocabulary, one owner.** verify SKILL carried its own severity definitions and they disagreed with the engine's — the engine's own T2 example, an omission graded should-fix, did not fit the engine's own "two writers diverge" wording. The three grades live once in reviewers.md now; verify points at them, and WORKFLOW.md's summary line names the cold defender and its floor.

## 2026-08-08.14

**Unreleased — exact identity, and the file fails as one thing.** Four P1s in `2026-08-08.13`, all found by independent review, all in the same contract class as the round before.

**Identity was compared in a type that rounds.** NTFS inodes are 64-bit and `Number` holds 53 exact bits — on the machine that found this, `Number.isSafeInteger(stat.ino)` is already false, and two *different* directories compared equal after rounding, which made every pre/post identity check capable of missing a swap. Every stat in the raw model is `{ bigint: true }` now, and a byte length is lifted before it meets a size.

**The trusted root is a capability, not a path re-judged per call.** `.13` checked the final component, so a junction *above* the trusted root re-aimed everything under it while `materials/` stayed an innocent directory. `openTrustedRoot` pins the physical identity (canonical path + BigInt dev/ino) once; every later read verifies against the pin, so re-aiming any ancestor fails the comparison. A stable alias an operator set up deliberately resolves once at creation and stays consistent — the boundary is "same physical directory throughout", which is the property the seal actually needs, and that limit is stated rather than implied.

**`canonId` rounded ids.** `parseInt` above 2^53: `m9007199254740993` canonicalised to a *different* material and a quote sealed against the wrong file's bytes — measured. Canonicalisation is string-exact at any length now. This touches the one helper v2 production also uses; the v2 suite is unaffected because no real mine holds an id above 2^53, and exactness is strictly wider.

**A list container still split, and one unsupported quotation now fails the file.** `- > alpha` + `  > beta` were two refusals, and a bare `  beta` under a list quote vanished from every population. The container region stays open now so the block is one refused span with nothing dropped — and rather than growing a container model, a file holding *any* unsupported quotation is structural-invalid: no quote in it seals, because a population the grammar cannot segment is not a population to certify against.

Also: `parseQuoteMarkers` refuses a supra-latin1 Unicode string at the door instead of answering it wrongly; a `location` of zero-width characters is no longer a legible attribution; and the previous entry said "four smaller ones" while listing three — the fourth was the docs alignment it forgot to count.

Twelve mutations, all killed. One — the invisible-location rule — survived its first pass because the U+200B case had been verified by hand and never turned into an assertion, which is the exact failure the last three rounds keep re-teaching. It is a fixture now.

## 2026-08-08.13

**Unreleased — a quotation is one region, and the trusted root is checked too.** Two P1s in `2026-08-08.12`, both found by independent review, plus four smaller ones.

**One quotation was still being split into two answers.** The span model was total, but the *regions* were built line by line: `> alpha` was admitted and sealed while the `  > forged` beneath it became a neighbouring refusal. A consumer reading the sealed spans got the quotation with its forged line removed — the same defect as "refused yet sealed", wearing an adjacent span instead of one field. And the test that was supposed to catch it checked byte ranges for overlap, which two adjacent spans trivially pass.

Regions are built first now. A region is the maximal run of lines a reader sees as one quotation, and it is admitted only when *every* line is the machine shape; one indented `>`, one list-nested `>` or one lazy line refuses the whole region. A quotation is not partly checkable.

**An aliased trusted root bounded nothing.** Only the material directory was examined, so a junction standing in for `materials/` passed containment trivially — both sides resolved to the same external path, `relative()` returned `''`, and outside bytes sealed as ordinary evidence. The trusted root is now checked for the same alias it is supposed to prevent.

**Four smaller ones.** `m1` and `m001` are one material to every other reader in this runtime, so comparing the marker's spelling literally let `m1` inside `m001` become a second provider *and* slip past the self-reference refusal — ids are canonicalised before comparison. `\s` was still Unicode in the marker grammar, which cut a filename legitimately containing a UTF-8 non-breaking space; the classes are ASCII on both sides now. And `mode=not-checkable location="   "` passed as cold debt: the attribution a reviewer relies on has to be legible, not merely present.

Nine mutations, all killed — two only after the fixtures were sharpened. The marker's ASCII class needed an input that actually tells the two spellings apart (a filename containing NBSP, where Unicode `\s` rejects a legal name), and the trusted-root guard's two branches turned out to be internally redundant, so it is exercised by removing the block rather than one line.

## 2026-08-08.12

**Unreleased — the quote layer becomes one total result.** Six defects in `2026-08-08.11`, all found by independent review. The previous round moved the regexes into the shared file; this one makes the answer total.

**Moving a regex is not owning the structure.** `blockQuoteNodes` still judged one line at a time, so `- item` with a two-space `> alpha` became a *top-level* quote while the same thing at four spaces vanished with no rejection at all — one shape admitted wrongly, its neighbour lost entirely. In the other direction a heading or a list marker after a quote was called a lazy continuation, when both are ordinary block boundaries. The grammar is stated now: `>` at column zero, anything after it is content, and the shapes this runtime will not judge — indented, list-nested, lazy — are refused by name. Requiring a space after `>` had itself opened a fresh exit (`>alpha` was neither quote nor rejection), so it does not.

**A refused structure could still be sealed.** `quotes[]` reported `sealed: true` on a block the same scan had rejected in its diagnostics list — two answers about one span, and a graph reading `quotes[]` would have inherited the wrong one. There is now one span per region with a single terminal state (`sealed`, `mismatch`, `empty`, `unmarked`, `malformed-marker`, `unsupported-structure`, `source-unavailable`, `unresolved`, `binary-cold-debt`), spans do not overlap, and `quotes` is a view of that population rather than a second one. Every span carries its byte range, including unmarked and refused ones, so a `quote-attribution-required` payload needs no second scan.

**A non-breaking space was stripped as quote syntax.** `\s` in a JS regex is Unicode whitespace; in the byte domain U+00A0 is the single byte 0xA0, which is content. `>\xA0alpha` sealed against a source reading `alpha` — a false positive in the one comparison that exists to catch forgeries. Markdown's syntax classes are ASCII and are now written out.

**`self` and a material's own id were two providers.** Keying the snapshot cache on the marker's spelling read one directory twice. The key is the canonical material id, and naming your own id is refused so one provider has one address.

**The raw root could be swapped after the read.** Child files were re-examined; the directory was not. Rename the material aside, put a fresh one with identical filenames back, and every child re-lists identically while the snapshot describes files no longer at that path. The root's identity is captured at open and re-verified at the end.

**And the tests were shape checks.** `/^[0-9a-f]{64}$/` passes for any hex, so swapping the entry digest for the tree digest, replacing the converted digest with a constant, or shifting a range by one byte all went unnoticed. Everything a dependency graph will consume is recomputed from the bytes on disk now, and the ranges are sliced back out of the file and compared. Six mutations survived the first pass of this round — every one of them a rule I had verified by hand and never turned into an assertion.

## 2026-08-08.11

**Unreleased — the quote scanner stops re-interpreting Markdown.** Six defects in `2026-08-08.10`, all found by independent review, and they were one defect wearing six shapes.

**"One Markdown reader" was not true when I wrote it.** The module took lexical context from the shared scanner and then decided *structure* with its own regexes — `/^\s{0,3}>/` against raw lines, `<!-- wd:quote` against raw text. Everything else followed from that. A quote inside an HTML comment counted as live. A quote behind an unterminated fence vanished with no diagnostic, so a material could leave the checked population by opening a fence and never closing it. `- > alpha` was invisible to every population. A lazy continuation (`> a` then bare prose) sealed only the first line while a reader sees one quotation. `prose <!-- wd:quote … --> prose` declared a seal from inside a sentence, and a marker nested in an outer comment read as live. Blockquotes and standalone comments are typed nodes from `markdown-scan` now, and the two forms this grammar will not judge — lazy continuations and list-nested quotes — are **refused by name** rather than half-supported.

**An empty quote sealed against anything.** `includes('')` is true of every string, so a bare `>` was the strongest possible false positive and it passed in silence. A normalised span that is empty is now `QUOTE-SPAN-EMPTY`.

**The first consumer broke the snapshot contract it was built on.** `readRawSources()` ran per marker, so two quotes naming one provider could be judged against two generations of its bytes inside a single result — the second answer the raw model exists to prevent. One snapshot per provider per scan now, and the result carries the addresses a dependency graph and a confirmation projection will need: marker and quote byte ranges, entry digest, provider tree digest, converted digest, content classification, and the snapshot object itself.

**Korean `file=` could not resolve and `location=` came back as mojibake.** `converted.md` is read as latin1 because the comparison must be bytes; attribute *values* are human text and are now decoded strictly from their byte slice, with invalid UTF-8 a typed error rather than a best-effort string. The grammar fixtures were passing JS Unicode strings straight to the parser, so they never crossed that boundary at all — they go through the byte domain now.

**`not-checkable` was a weaker promise than the plan's.** It required only a `location`; the plan requires an exact `file=` too, because an unverifiable claim is the one place a reader has nothing but the address. And `looksBinary` tested NUL alone while calling the result "binary", so `01 02 03 41 42` was text and a verbatim quote of `AB` sealed against it. The classifier is stated now: NUL, any other C0 control, or DEL. Bytes ≥ 0x80 are deliberately *not* a tell — a CP949 material is ordinary legacy text, and treating undecodable-as-UTF-8 as binary would make the byte-domain seal moot.

**A hardlink could arrive after the read.** `raw-source-model` checked the link count before taking the bytes, so a file could be renamed aside and a hardlink dropped back under the same name mid-read: the descriptor still described a singly-linked file and the set published as complete. The name is re-examined after the read and bound to the same inode.

Also: `wsnorm` was described as reused from the truth seal and was in fact a copy. It is one exported function in `core.mjs` now, which both consumers import. Fifteen mutations, all killed — four survived the first pass because the fixtures did not actually target the rules they claimed to (a `not-checkable` case that always passed `file=`, a binary fixture that always contained a NUL, a snapshot check that compared digests rather than object identity, and a marker fixture whose prose on *both* sides was rejected by a different rule).

## 2026-08-08.10

**Unreleased — the v3 quote marker: grammar, scanner, and the resolver that stops at a raw source.** Read-only and unwired; it is deliberately **not** connected to the v2 gate. Written red-first against a module that did not exist, which is what the plan asks for.

This is the hop the mine did not have. The truth seal already proves a truth's body is in its material's `converted.md`; this proves the marked spans of `converted.md` are in the raw source. Between them a claim has no unchecked stretch — and a conversion is exactly where a sentence can quietly become a better sentence.

**The absence of a marker is the diagnostic.** An unmarked blockquote is the escape hatch: delete the marker and the claim leaves the checked set while still reading as a quotation. So the population rule is enforced from the other side — every live blockquote without a `wd:quote` marker is named, and a marker with no quote block after it is named too, because it seals nothing.

**Everything unrecognised in a marker is an error.** An unknown attribute, a duplicate, an empty value or unparsed residue all fail closed. A typo'd attribute that is silently dropped leaves the writer believing they constrained a claim that nothing did — the declared-but-unread class this format keeps closing. `source=tNNN` gets its own diagnosis rather than "unknown source": a truth proving a material that proves the truth is circular laundering, and the writer should be told which mistake they made.

**The comparison is bytes, in the truth seal's exact spelling.** Whitespace normalisation is reused rather than re-derived, because two spellings of "same text" would be two answers about one seal. A CP949 fixture whose quote differs from its source by two bytes fails; decoding first maps both onto U+FFFD and calls them equal, which is the forgery the truth seal was hardened against one hop later.

**Binary is decided by content and never reads as passed.** A `.md` full of NULs is binary and a `.bin` full of text is not — naming it by extension would let a rename change a verdict. A verbatim claim against a binary source is refused; `mode=not-checkable` is allowed *only* where the resolver judged the source binary, requires a `location` for the human attribution it stands on, reports `sealed: false`, and opens cold-verification debt. It cannot be used to excuse a text mismatch, which is the downgrade path the plan names outright.

**One Markdown reader.** Fence and comment precedence come from the shared scanner, so a fenced *example* of a marker is documentation rather than a claim. A regex over raw text would have counted it.

Thirteen mutations, all killed. One needed a sharper assertion first: deleting the scanner's own source-state gate left the quote unsealed anyway, because the resolver refuses a non-`complete` model too — but the two refusals are different facts for a reader, so the test now pins the code rather than the absence of a seal.

## 2026-08-08.9

**Unreleased — the raw-source model, rebuilt around a state and a snapshot.** Still read-only and unwired. Four defects in `2026-08-08.8`, all found by independent review, and the last of them is about my own claim rather than the code.

**The resolver answered from an incomplete set.** It read `readable` and `entries` and never looked at `rejected`, so a material with one regular source beside a rejected sibling — no tree digest, nothing sealed — still resolved that source as a valid address. The mirror was wrong too: a set of nothing but rejections reported `RAW-SOURCE-ABSENT`, which is a different fact. The cure is not another condition: the model now publishes ONE state — `complete`, `empty`, `invalid`, `unreadable`, `unstable` — where only the first two carry a manifest and only `complete` resolves an address. A discriminated state cannot be half-read; three fields a caller has to reassemble can, and were.

**An alias was evidence.** Only children were checked, never the material root, so a junction standing in for the material directory sealed an external directory's `source.md` as ordinary evidence — measured. A hardlinked `converted.md` passed as a source for the same reason: it is a regular file. Both are refused now, through one verified root capability (`openMaterialRoot`) so no consumer re-derives the boundary, with containment by canonical path and `relative()` rather than a string prefix — `/a/b` is not inside `/a/bc`. The trusted root is a required argument: a boundary that can be omitted is one that will be.

**It was not a snapshot.** `readdir`, then `lstat`, then a separate read: `size` came from one instant and `digest` from another, so a file rewritten in between produced an entry whose own two fields disagreed, and a set that changed mid-walk was published as complete. Identity and bytes now come from one open file description — fstat, read, fstat — and the directory is re-listed; anything that moved yields `unstable` rather than a digest. The model also keeps the bytes it hashed and hands out copies, because the quote scanner otherwise has to open the file again, which is the second answer this module exists to prevent.

**"All 52 mutation-killed" was false.** The mutations were structural; the digest itself was never attacked. Swapping SHA-256 for SHA-1, returning a padded file size instead of a content hash, and hashing a UTF-8 round-trip instead of the bytes all passed 52 of 52 — the byte-edit fixture also changed the length, so a size-shaped digest satisfied it. There are known SHA-256 vectors now, a same-length edit, invalid UTF-8, an independently recomputed tree digest, and 64-lowercase-hex shape assertions. All four survivors die.

The read race is injected through a fault seam, the way `consecrate` and `upgrade` take their write primitives: a race is the one condition a fixture cannot produce by waiting, and an unexercised stability check has never run. One clause of that check — the short-read guard — is not separately killable and says so at the code.

**And the fallback hid a defect, exactly as the previous entry worried it might.** Binding identity and bytes to one descriptor was right, but asking that descriptor whether it was a symlink is dead code: `open` FOLLOWS a link, so `fstat` describes the target and always answers false. A symlink to a regular file was therefore accepted as a source — the very thing `2026-08-08.8` refused. The local Windows sweep was green because the host cannot create a file symlink and the fixture's directory fallback stood in; all three CI legs failed on the same line. `lstat` decides the type first now, and the descriptor is bound to it by inode so the name cannot be re-pointed in between. The fixture links to a DIRECTORY instead: a junction needs no privilege on Windows and the type argument is ignored on POSIX, so the symlink branch runs on every host and the fallback is gone. The lesson is not about symlinks — a platform fallback that keeps a suite green is a place where a defect can live, and this one did.

## 2026-08-08.8

**Unreleased — the shared raw-source model.** Read-only and unwired, like everything else in Phase 1. Nothing in the runtime imports it yet.

Everything downstream that has to say "the source bytes changed" — conflict envelopes, support projections, confirmation projections, the source→converted seal — will read this one model instead of walking the material directory again. A second walk is a second answer about which bytes were verified, and that answer is the warranty.

**The manifest is an address list, not a bag of hashes.** Sorted `name NUL sha256 LF`, the shape [`verify.mjs`](.weavedoc/bin/lib/verify.mjs) already uses for a directory artifact, hashed whole. Sorting is bytewise so it cannot depend on locale or on UTF-16 surrogate order. That shape is what makes a RENAME detectable: identical bytes, different address, and a digest over contents alone cannot see it — asserted explicitly rather than assumed to fall out of add/delete/edit, together with a deleted-back-to-original check that an order- or history-dependent manifest would fail.

**A non-regular `source.*` makes the manifest unknown, not partial.** Symlinks are refused via `lstat` — `stat` reports the target's type, so a link to a regular file would pass as one, and a source that can be re-aimed without changing a byte inside the mine is not evidence. When any entry is rejected there is no tree digest at all: a digest over the files that happened to be regular is a complete-looking answer about an incomplete set. An unlistable material is likewise not an empty one, so a seal cannot be computed over "no sources" and reported as verified.

**Written addresses are refused before normalisation.** `..`, absolute and drive-qualified forms are rejected as written; normalising first and comparing after is how an escape becomes a prefix match on a sibling name. With several sources an address is required — choosing one silently attributes a quote to a file the writer never named, which is the attribution this seal exists to make checkable.

**One platform limit, recorded rather than papered over.** Creating a symlink needs a privilege Windows does not always grant, so the fixture falls back to a directory for the same rejection rule and the property output ends with `nonregular=symlink` or `nonregular=directory`. The assertion demands exactly the kind that was created, and the fallback is Windows-only — on POSIX a failure raises. Measured here: the `lstat`→`stat` mutation survives the Windows fallback, and the refusal fires when the fallback is forced. The POSIX side is *inferred* from those two facts plus green Linux and macOS legs; the mutant itself was not run there.

## 2026-08-08.7

**Unreleased — bundle hygiene on the frozen contract.** No behaviour change; `artifact-contracts` is unchanged and stays frozen.

**Four C0 control bytes were shipped inside `schemas/v3`.** A comment rewrite in `2026-08-08.6` wrote U+2014 through a latin1 writer, which keeps the low byte: 0x2014 becomes 0x14. They sat in comments, so the parser never saw them and every check stayed green — the control-character scan covered runtime modules only. The bytes are proper UTF-8 em-dashes now, and the scan covers `.weavedoc/schema` and `.weavedoc/schemas/*` in CI *and* in the local sweep, because a bundled contract edited here should go red here rather than one push later. This is the two-encoder trap this repository has recorded twice before, in a file that IS the format.

**Two statements that were true of v2 and not yet of v3.** `schemas/v3` opened by saying the checker defers to it, and the role block said every consumer asks the shared loader. Nothing reads the file yet; both now say so and name Phase 2 as when it changes. And the plan's §12.7 status said both "no item is complete" and "#5 is complete" in one line — it is per-item now: #5 done, #1–4 contract-layer prerequisite only, #6–9 not started, §12.7 as a whole outstanding.

## 2026-08-08.6

**Unreleased — closing the correction slice, including a rule I broke while writing the probe that enforces it.**

**The cache-key probe edited the live repository.** It appended to `$REPO/.weavedoc/schemas/v3`, took the key, and copied the file back. A SIGKILL in that window leaves the tree dirty, a concurrent edit is clobbered by the restore, the restoring copy was not checked, and A→B→A is no net change so the final seal cannot see any of it. The case sitting six lines away already says a test must not modify the tree it grades and uses an isolated copy for exactly that reason. The probe is one line in that copy now, and the live-tree case is deleted.

**The vocabulary fix went into the sound comparison.** The v2↔production check was already `size + one-way inclusion`, which is set equality; the hole was the v3↔v2 check, which compared sizes alone. Swapping one kind for another at the same count passed 216 of 216. Both now call one `sameSet()` — two spellings of one question is how the first fix landed in the wrong place.

**The positional matrix was half a matrix.** Interior-empty was untested on both contracts and the trailing-delimiter policy was asserted only on `verify.sections`, which is not a uniform policy, it is one example. Both contracts now carry leading-empty, interior-empty, interior-empty-with-a-compensating-member, and trailing.

**`contractFileFor` answered for inherited property names.** A plain object used as a membership test replies to `toString`, so the resolver built a path out of a function's source text. Own-property and integer checks make the API as total as it claims.

Also: `schemas/v3` still carried v2 comment blocks describing keys this bundle removed, which would have pointed a Phase 2 implementer back at the deleted path.

## 2026-08-08.5

**Unreleased — the contract path resolver gave a different answer per host.** `2026-08-08.4` fixed the Windows path bug with `node:path`, which is platform-dependent *by design*: on POSIX a backslash is an ordinary character, so `D:mine.weavedocschema` has no directory component there at all. The Windows leg of CI passed and Linux and macOS went red on the property count — the fixture asserted Windows spellings that only hold on Windows. A resolver for a bundled contract must not answer differently by host, so it now cuts at the last separator of either kind and emits forward slashes, with no import and one answer everywhere. Measured on all three legs rather than on the one that agreed.

## 2026-08-08.4

**Unreleased — the Phase 1 contract loader, corrected by review before anything is built on it.** Still read-only and unwired. Five defects, all in code shipped one bundle earlier, all found by an independent review of `2026-08-08.3` rather than by its own tests.

**A dirty contract could reuse a stale PASS.** The regression cache key hashed `.weavedoc/schema` by name and the versioned contracts beside it not at all, so editing `schemas/v3` moved nothing the cache could see: `--resume` replayed the previous PASS while a fresh key ran and failed. That is the same false-green v0.5.14/.15 closed for `bin/`, rebuilt one directory over — and it means the previous bundle's "KEY seal held" was true of the old files and vacuous for the new one. The key now walks the whole `schemas/` tree, and a probe edits the live contract, takes the key, restores it, and fails if the two keys match.

**The contract file was not bound to the version that asked for it.** `loadArtifactContracts(2, v3SchemaMap)` returned a fully-formed valid contract. A dispatcher that resolved the wrong path would have produced correct-looking roles for a document nobody asked for. The file's own `schema.version` is now checked against the request, and a mismatch exposes no role at all.

**Every Windows install would have read the wrong file.** `contractFileFor` stripped the trailing path component with a forward-slash regex, which finds nothing in `D:\mine\.weavedoc\schema` and glued `schemas/v3` onto the whole path. It is `node:path` now, normalised back to the forward slashes the rest of this runtime compares against, and asserted on both platform spellings. Version→file and version→adapter are explicit tables rather than a comparison against the floor: deriving "is this v2" from the floor means the day the floor rises, v3 mines quietly route through the v2 adapter.

**One token still had three answers.** `humanqueue.section`, `verify.section.human_queue` and `review.section.human_queue` were independent, and changing one left them split while the contract reported valid — the exact defect this module exists to end, reintroduced by the module itself. The heading is owned by the artifacts that declare it; the third opinion is gone, along with every v2 recognition key that `schemas/v3` was still carrying beside the role that replaces it (`gaps.enum.kind` stays: it assigns no role by position).

**Unroutable roles were accepted silently.** `verify.section.notes` and friends validated cleanly — a token the schema recognises that no consumer can route, which is the v2 known limit rebuilt one release after removing it. The role namespace is now closed by a roster per reserved prefix, in v3 only: in a v2 schema such a key names nothing and stays an unknown key, which this format has always treated as a named warning rather than a failure.

**Two mutations are unkillable by construction, and are named rather than hidden.** At the current floor the adapter table and a floor comparison are the same behaviour, so no input distinguishes them — the tables are pinned structurally instead, so collapsing them goes red. The byte-domain `encode` hook is a no-op because every fixed v2 token is ASCII; it guards the two-encoder class that bit v0.5.6 and v0.5.10 and only starts paying when a fixed token is not ASCII. Both are recorded at the code so the next mutation pass does not hunt for a fixture that cannot exist.

Also: the gaps-vocabulary equivalence compared sizes and one-way membership, so a vocabulary swapped word for word at the same count passed — both directions now. Acceptance §12.7: only #5 is complete at the contract layer. Cases 1–4 ask that status, validate and the writers judge through the SAME typed object, and no production consumer imports it yet — what exists is the prerequisite, not the equivalence. Recorded that way in the plan rather than counted as met.

## 2026-08-08.3

**Unreleased — schema v3 Phase 1 begins: a token's role is declared in one place, for two versions at once.** Read-only and unwired. No production consumer reads the new model yet, the mine's own contract is untouched, and the v2 suite grades the same runtime it did before; switching consumers is Phase 2's completion condition.

**The known limit gets a mechanism.** [`PARSER-MODEL.md`](.weavedoc/PARSER-MODEL.md) §5 records that the schema decided which words a reader *recognises* while what each word *meant* stayed hardcoded in the consumers — `open` waits, `ruled` is closed, the queue is the literal `Human queue`. `artifact-contracts.mjs` turns that into declared roles: `humanqueue.state.waiting`, `verify.section.units`, `review.section.violations` and the rest name their tokens once, and a consumer selects a role instead of splitting an enum or matching English. The bundled `schemas/v3` carries those keys; v2 keeps the single `.weavedoc/schema` it always had, because a second copy of one contract is a second answer waiting to drift.

**The v2 adapter's job is to agree, not to improve.** The properties assert equivalence with what production already computes — `verified-units.mjs`'s positional boundaries and marker, `gaps-register.mjs`'s open/accepted names and kind set — so the Phase 2 switch can be a deletion rather than a behaviour change. Where the three v2 shapes genuinely differ they are translated as they are, not harmonised: gaps and verify sections are positional lists, review's sections are a membership set whose gate is the fixed English name, and the queue/question words are fixed vocabulary that must still be present in the enum that declares them. A mine whose enum dropped `ruled` has no closed state, and the adapter says so rather than answering from a constant.

**One schema domain rule, stated by the caller.** `verifiedUnitsContract` takes the utf8 map and re-encodes; `gapRegisterContract` takes the byte map and does not. Both are correct today and having two conventions is a trap for the next edit — the class that made `status` and validate disagree about a non-ASCII state word in v0.5.6. The loader transcodes nothing, requires an explicit `domain`, and stamps it on the answer so a consumer can assert the tokens match the bytes it is about to compare.

**Version negotiation is total and picks no winner.** `project.md` and `config.yaml` are two records of one fact: missing, non-integer, disagreeing or above the runtime maximum all fail closed as `VERSION-MISMATCH` with no side adopted as authority, and a failed negotiation never returns a version. Below the floor is a *different* event with its own code and the pinned v1 bridge runtime (`v0.5.21`, `0257167`) named in it — telling a v1 user to upgrade the runtime would send them the wrong way. Runtime maximum is the runtime's own constant, never the mine's `schema.version`.

**Fail-closed as a unit.** An invalid, missing, duplicated or empty role leaves its artifact exposing *no* roles rather than the subset that parsed, and never shifts a later member into an earlier role. The positional property now uses a list with a compensating extra member as well as a short one: without the extra member the count check rejects the input anyway, so a reader that drops empties before assigning positions still looks correct. That combination was found by mutation, not by inspection.

**The fingerprint follows what ships.** `version`'s digest walks the versioned contracts beside the schema. From v3 the bundle carries more than one artifact contract, and a file deciding how a mine is read must not differ between two installs reporting the same fingerprint. An install predating the directory contributes nothing instead of losing its fingerprint. The bundle manifest gains the same path, fail-closed on its absence.

## 2026-08-08.2

**Unreleased — the comment-swallow contract says what it enforces, and the diagnostics added in `2026-08-08.1` are now executed by cases.** No parser behaviour changes: this bundle moves words and adds fixtures, so a mine that passed under `2026-08-08.1` passes here.

**One rule, three surfaces, one wording.** `consecrate` and `status --open` described the `REVIEW-COMMENT-SWALLOWS` suffix as "live prose". The judgment has always been the closer's shape — a deliberate archive ends its line with `-->`, horizontal blanks trimmed — so **any** further source text on that line is a suffix, an adjacent `<!-- … -->` included. `validate`'s message already said this ("its closing `-->` is followed by … on the same line"); the other two now match it, and [`.weavedoc/PARSER-MODEL.md`](.weavedoc/PARSER-MODEL.md) §6 states the trimming rule that separates a trailing space from a suffix. A contract three consumers read must not be written down twice.

**Four diagnostics gain the cases that execute them.** `2026-08-08.1` added `REVIEW-UNTERMINATED-FENCE`, `REVIEW-UNTERMINATED-FRONTMATTER` and `HQ-UNTERMINATED-COMMENT` as blocking checks and shipped them with no black-box case; the single-line comment-swallow form — the behaviour change that release declared — had none either, because every existing swallow case writes the multi-line shape. Each is pinned now from both sides, blocking and passing. This is the repository's recorded first defect class: a check that runs zero times and reports green. The `hqf === vmd` guard that routes `review.md` from `HQ-UNTERMINATED-FENCE` to `REVIEW-UNTERMINATED-FENCE` is a handoff no case counted, and now one does.

## 2026-08-08.1

**Unreleased — Markdown parsing and ledger state are now one model, not an accumulation of case handlers.** This is the architectural follow-through to the v0.6 parser candidate: the runtime no longer deletes comments, then reparses the joined text for fences and headings. A single byte-domain scanner assigns frontmatter, HTML comments, code fences, headings and source offsets in one precedence pass. The old `sections.mjs` and `review.mjs` parser families were deleted.

**Typed ledger state.** Human queue, questions and gaps now share one structural pass and keep syntax, materialisation, body state, slot state and hierarchy as independent axes. `missing`, `unclosed`, `blank`, `placeholder`, `known`, `unknown` and structurally `unreachable` are explicit states rather than overloaded empty strings. Each ledger supplies only its policy: Human queue uses literal-lead nesting and loose-list blanks; questions and gaps open entries at column zero; gaps stops fail-closed on unreadable grammar. Review remains shape-free but shares the lexer. Verified units and coverage have dedicated typed adapters over the same heading nodes.

**Readers and writers converge on the same nodes.** `validate`, `status --open`, `gaps`, `scope`, `census`, `consecrate`, `attest` and `upgrade` consume these models. When one physical file has multiple policies, they share one command-local document snapshot: review fidelity and its Human queue cannot observe two generations during one command. Writers splice original source offsets instead of rendering a masked projection, then reparse their candidate and prove that a mirror or verdict became live. Upgrade detects bracketed review kinds in every outside-gate context but auto-edits only an exact canonical first-token legacy record; frontmatter, fenced code, Markdown links/references, citations, inline code, near-spellings and later prose mentions require a human ruling. Present-but-unreadable migration inputs are unknown and refuse migration, never empty input.

**Combination coverage replaces example accumulation.** A pure Node 18-compatible property program exhausts the declared context × EOL × fence × slot × body × continuation × lead matrix (1,844 assertions), while black-box cases pin comment/fence precedence, section boundaries, malformed-state visibility, source-byte preservation and writer postconditions. Missing and unclosed terminal HQ states are crossed with every representable body/continuation shape; structurally unreachable ownership states are named rather than faked.

**Two behaviour changes, declared.** Historical behaviour is retained where it is contractual; these two are not, and are named here rather than discovered later.

- **`\r\r\n` is one line ending plus one content CR** ([`.weavedoc/PARSER-MODEL.md`](.weavedoc/PARSER-MODEL.md) §3), retiring the old two-pass CR strip that existed to match MSYS gawk on a runtime that no longer exists. A heading, a code-fence closer or an empty-ledger idiom written that way is no longer that token. In `gaps.md` this blocks (`section-count`), in `truths/verify.md` it blocks (`VERIFY-SECTION`), and in `review.md` the fidelity gate still blocks because the kind is then outside the zone. **Known issue:** a `review.md` Human-queue heading written `\r\r\n` is the one place that stays silent — the section is not found, its entries are missing from `status` and from the ownership check, and `review.sections` existence is deliberately not enforced. Not a normal-path input, so it is recorded rather than patched. Note also that `core.isFence` still keeps `\r` in its class, so the frontmatter fence — and only it — tolerates the second CR.
- **A single-line `<!-- … -->` holding a violation kind, followed by any further source text on the same line, is now a `REVIEW-COMMENT-SWALLOWS` incident.** The rule was always "a deliberate archive ends its line with `-->`"; the old reader spliced same-line comments out before the tripwire could see them, so only the multi-line form was ever tested. Both forms are judged now. The suffix is source text, not prose — trailing blanks are trimmed and end the line, while an adjacent `<!-- … -->` is a suffix like any other. This can newly block a `review.md` that passed before; the repair is the one the diagnostic already names — put the closing `-->` on its own line, or write the kind without brackets.

**Role contracts fail as a unit.** `gaps.sections` is exactly two distinct non-empty positional roles and `gaps.enum.kind` is a non-empty distinct vocabulary; `verify.sections` is exactly three distinct non-empty positional roles with one verdict marker. Dropping the first value, appending a role or duplicating a vocabulary member disables the whole affected model in every consumer instead of shifting later values into a different meaning. Both contracts split with `core.pipes()` — the runtime's one spelling of a pipe list — so a trailing delimiter, which adds no member anywhere else, cannot disable a register or the whole verification lane. Diagnostics exposed after policy-set union are sorted back into source order. Fence handling is named by its real transition (`suspend` or `stop`), and an unclosed bracket is tag syntax—not body text that can hide the only real continuation.

**One domain per comparison.** `status`'s Human-queue counters read `humanqueue.enum.state`/`.ownership` from the byte-domain schema map in validate's exact spelling, with no private default vocabulary. Reading them from the utf8 map made the listing and validate disagree about what a non-ASCII state word even is — recognised on one surface, unrecognised on the other. `status` also stops dropping a recognised state it has no policy for: only `ruled` is closed, and anything else surfaces as untagged instead of leaving the listing.

**Known limit, stated rather than implied.** The schema decides which words are recognised; what they MEAN is still hardcoded in the consumers (`open`/`ruled`, the three ownership words, `open`/`proposed` as waiting questions, the literal `Human queue` heading). FORMATS declares section headers and enum values to be fixed English, so the schema is where that fixed vocabulary is written down — not a rename knob. Renaming a value leaves its entries recognised but unrouted: ownership is not enforced on them, and a renamed `verify.sections` Human-queue position is not where the queue is read from. Recorded in [`.weavedoc/PARSER-MODEL.md`](.weavedoc/PARSER-MODEL.md) §5; making the roles themselves a typed contract is a separate change.

## 2026-08-07.10

**v0.5.21 — 장부는 펜스와 빈 줄을 사람처럼 읽어야 한다.** 독립 콜드 리뷰가 P1 세 묶음을 실측했다. 셋 다 **정상 입력**에서 나온다.

**① fenced Human queue 오인 (P1, 세 방향).** 이 장부는 HTML 주석만 벗기고 **코드펜스 판정을 안 썼다**(gaps.md는 v0.5.4부터 `defence`로 읽는다). 실측 세 건: fenced 예시의 `- [open] [user-only] …`가 **실제 대기 결정으로 계수**됐고, ownership 없는 fenced 예시는 **`HQ-UNTAGGED`로 rc 1** — 멀쩡한 파일을 막았으며, 진짜 `## Human queue`를 지우고 **fenced 제목만 남겨도 필수 절 검사가 통과**했다(광산에 큐가 아예 없는데 green). 이제 `hqRead()` 하나가 주석+펜스를 함께 벗기고 **walk와 필수-절 검사가 같은 텍스트를 읽는다**. 그 리더의 대가도 명명했다 — **미종결 펜스**는 뒤를 전부 지우므로 validate가 `HQ-UNTERMINATED-FENCE`로 막고 `status --open`이 경고한다(gaps·미종결 `<!--`와 같은 취급).

**② 빈 줄 하나에 실제 결정이 사라졌다 (P1).** walk가 빈 줄에서 `parentLead`·held stub·fold를 **전부 초기화**했다. 그런데 loose list — 항목, 빈 줄, 들여쓴 본문 — 은 평범한 마크다운이고 평범한 타이핑이다:

```md
- [{state}] [{ownership}]

  실제 결정 내용
```

실측 결과 `human queue: 0` · `status --open`은 "nothing is waiting on you" · validate rc 0. **모든 표면에서 동시에 소실**된다. 거울상은 반대로 **차단**했다 — 빈 줄 뒤의 nested `- [open]`이 형제로 오인돼 detail인 줄에 ownership을 요구했다(rc 1). 구조는 **lead**가 정하고 빈 줄에는 lead가 없다. 항목을 닫는 것은 들여쓰지 않은 줄이다.

**③ 빈 경로 보장이 절반이었다 (P1).** validate가 `materials`·`truths`·`documents`만 검사하고 **`inbox`를 빠뜨렸다** — 실측: 클론에서 `inbox/`만 없애도 `✓ all checks passed`. 그리고 init의 reconfigure 문단은 "가드 **둘**"이라 적혀 있는데 폴더 marker 항목은 "reconfigure에서도 실행"이라 적혀 있었다 — 두 줄이 서로를 반박했다. 넷 다 검사하고, reconfigure 가드를 **셋**으로 정리했다. **회귀도 고쳤다**: 기존 클론 케이스는 marker를 스스로 만들어서 스킬의 `.gitkeep` 지시를 지워도 green이었다 — 이제 케이스는 **네 경로 전수 행렬**을 돌고, `doccheck`이 **validate가 configured로 취급하는 키마다 init 스킬이 그 폴더와 `.gitkeep`을 명시하는지** 연결한다(스킬은 실행할 수 없는 지시문이라 이건 **텍스트 검사**이며, 그렇게 명시했다 — 양방향 변이로 red 확인).

**계약 정합 2건.** ① FORMATS는 kind 없는 불릿을 "malformed, **not a gap**"이라 하는데 status와 validate는 **open 총계에 넣고** 있었다 — v0.5.18에서 내가 총계를 validate에 맞춘 것이 방향을 잘못 잡았다. 이제 **어느 표면도 gap으로 세지 않고**(`1 open, 1 malformed`), 그 줄은 `COMP-MALFORMED`로 계속 막는다. ② 매니페스트의 필수 경로 검사가 **부분 문자열**이라 `weavedoc.mjs`가 없고 `weavedoc.mjs.bak`만 있어도 rc 0이었다 — 행의 **경로 필드를 exact match**한다.

**재현 못 한 지적 1건(정직하게 남긴다).** "`- [{state}] [` 같은 미폐합 두 번째 bracket이 조용히 pure stub으로 사라진다" — 실측하면 **내용이 있으면 사라지지 않는다**: 같은 줄에 내용이 있으면 untagged 항목으로, continuation에 있으면 실재화돼 표면화된다(`- [{state}] [{ownership} 실제내용`·`- [{state 실제내용`·`- [{state}] [` + 다음 줄 내용, 셋 다 확인). 사라지는 것은 **내용이 아예 없는 줄**뿐이고 그건 정상적인 템플릿 노이즈다. 다른 재현체가 있으면 알려주시라.

**미결로 남긴 것 1건(§11 기준 below-bar).** continuation fold는 부모보다 **얕거나 공백↔탭이 호환되지 않아도 접힌다**(실측 확인). 항목/detail 판정은 엄격 접두사인데 fold는 "들여쓰였는가"만 본다 — 비대칭은 사실이다. 다만 지금 동작은 **텍스트를 보여주는 쪽**으로 실패하고, 엄격하게 바꾸면 그 줄을 **표시에서 잃는다**(붙일 상위 항목을 추적하려면 lead 스택이 필요하다). 데이터 파괴도 정상 경로의 오차단/오통과도 아니므로 이번엔 손대지 않고, 스택 설계는 요청이 있으면 별건으로 한다.

**회귀 10건 추가**(9건 red-first): fenced 예시 3방향·미종결 펜스·loose list·빈 줄 뒤 nested·configured 경로 전수 행렬·클론 왕복 4경로·gaps 계약 수치·매니페스트 exact match. 변이 확인: `hqRead`를 `nocomment`로 되돌리면 펜스 3건이, 빈 줄 리셋을 되살리면 loose list가, `inbox`를 목록에서 빼면 경로 행렬이, exact를 prefix로 바꾸면 매니페스트가, 스킬 문구를 지우면 doccheck이 각각 빨개진다.

## 2026-08-07.9

**v0.5.20 — 하네스 한 건 수정, 런타임 무변경.** v0.5.18 태그는 3-OS CI에서 **red**로 끝났다(릴리스 잡 skip, 발행물 없음). 원인은 런타임이 아니라 이번에 추가한 케이스 하나다: `acct_openlist_gaps_arrays_agree`가 `--input-type=module` 없이 `node -e` 안에서 top-level await를 썼고, node 20(컨테이너)·22(로컬)는 모듈 문법을 감지해 실행하지만 **선언된 바닥인 node 18은 SyntaxError**다 — 그리고 **CI만 18로 돈다**. 로컬 518/518 green, 컨테이너 518/518 green, CI 3-OS 전부 red. 케이스를 **CLI 블랙박스로 다시 썼다**(정렬이 어긋나면 malformed 라벨이 옆 줄로 옮겨간다 — 두 `kinds.push` 각각에 대해 변이로 red 확인). **태그는 하나도 옮기지 않았다**: v0.5.18은 red 이력으로 남고, v0.5.19는 릴리스 게이트가 거부한 이력으로 남는다(한 번들에 릴리스 주장은 하나라는 계약 — 같은 절에 주장을 둘 넣은 것이 원인이고, 그 게이트는 옳다). 발행은 v0.5.20이다. **런타임 코드는 `.8`과 동일**하고 fingerprint `c489e6ed4cc8`도 그대로다 — 이 번들이 `.8`과 다른 것은 `VERSION` 한 줄뿐이다. 교훈은 케이스보다 크다 — **로컬도 컨테이너도 선언된 바닥을 채점하지 않는다**. tests/README에 명문화했고, 컨테이너 이미지를 18로 내리는 것은 미결로 남긴다.

## 2026-08-07.8

**v0.5.18 — 구조 판정은 한 곳에서, 그리고 배포는 소비자의 저장소까지다.** (이 번들에서 태그가 둘 나갔고 **둘 다 발행에 실패했다**: `v0.5.18`은 3-OS CI red — 아래 회귀 케이스 하나가 node 18에서만 SyntaxError였다; `v0.5.19`는 스윕 3-OS green이었지만 릴리스 게이트가 **한 번들에 릴리스 주장은 하나**라는 계약으로 거부했다 — 같은 절에 주장 두 줄을 넣은 내 잘못이다. 실제 발행은 번들 `2026-08-07.9`의 `v0.5.20`이며, 런타임 바이트는 이 번들과 `VERSION` 한 줄만 다르다. 태그는 하나도 옮기지 않았다.) 독립 콜드 리뷰와 downstream 재클론이 above-bar 4건을 실측했다.

**① Human queue의 lead 계약이 placeholder에만 적용됐다 (P1).** v0.5.17이 "더 깊은 불릿은 detail"을 placeholder 분기에만 가르쳤고, `- [open]`은 그 앞에 그대로 있었다. 실측:

```md
- [open] [user-only] PARENT
  - [open] CHILD-DETAIL
```

`status`는 대기 결정을 **2건**으로 셌고(FORMATS는 1건이라 한다), `validate`는 항목이 아닌 줄에 소유권 태그를 요구하며 **rc 1**로 막았다 — 멀쩡한 파일에서. 태그를 넣으면 이번엔 **존재하지 않는 대기 결정**이 보고된다. 같은 분열이 같은 lead의 일반 untagged 형제를 침묵 소실시키고, 들여쓴 `[ruled]` 밑의 하위 불릿을 중복 계상했다.

원인은 워커가 둘이었다는 것이다 — `status`의 걸음과 `validate`의 독립 walker. **`hq-ledger.mjs`를 만들어 구조 판정을 한 번만 한다**: 어떤 줄이 항목인지는 의견의 문제가 아니고, 그것으로 무엇을 할지가 정책이라 각자에게 남는다. `status`는 버킷으로 나누고, `validate`는 받은 항목의 태그를 검사한다. 규칙도 일반화했다 — **제어문자만으로 된 lead(컬럼 0 포함)는 언제나 항목**, 그 외에는 위 항목보다 **엄격히 더 깊을 때만** detail. placeholder 전용이던 `HQ_STUB_ENTRY`가 모든 불릿의 규칙이 됐다.

**② Windows downstream 재클론에서 런타임이 깨졌다 (P1).** 이 저장소는 루트 `.gitattributes`로 `.weavedoc/** text eol=lf`를 고정하지만, **배포 계약은 "`.weavedoc` 폴더 복사"**라 그 핀이 경계에서 멈춘다. `core.autocrlf=true`(Windows 기본값)로 fresh clone한 실측: schema에 CR **97개**, 진입점에 **381개**, fingerprint `ea390a9e0fbc` → `d1324e0a09b7`, validate **rc 1 · 372 problems**(FM-MISSING 300 · RESOLUTION-ENUM 61 · PROV-ENUM 8).

분해해서 원인을 특정했다: **CRLF 런타임 + LF 광산 = 372건**, **LF 런타임 + CRLF 광산 = 정상**. 즉 광산 바이트가 아니라 **런타임이 자기 schema를 읽는 것**이 깨진다. `loadSchema`만 CR을 남기고 있었고, 그 근거로 적혀 있던 것은 **bundle 2026-08-05.3에서 삭제된 bash 런타임과의 파리티**였다 — 원본이 사라진 순간이 물려받은 규칙을 다시 정할 때다(장부 CRLF를 §11 2026-08-05에 통일한 것과 같은 판정: **리더는 하나**). 두 반쪽을 함께 고쳤다: **파서가 판정을 되살리고**, **`.weavedoc/.gitattributes`를 번들에 실어 fingerprint를 되살린다**(매니페스트에도 등재).

**③ 빈 configured 디렉터리가 clone에서 사라졌다 (P1).** Git은 파일만 저장하므로 비어 있는 `documents/`는 clone에 없고, validate는 `CFG-PATH-MISSING`으로 정확히 막는다. **없는 디렉터리를 빈 것으로 간주하는 완화는 하지 않았다** — 0회 실행되는 검사와 통과는 구분돼야 한다. `weavedoc-init`이 configured 경로마다 `.gitkeep`을 보장하고(reconfigure 포함), 회귀는 **광산을 커밋 → clone → validate**로 실제로 왕복한다.

**④ pathspec 환경변수로 같은 KEY·다른 manifest (P1).** `git rev-parse --local-env-vars`는 `GIT_LITERAL_PATHSPECS`류를 **세지 않는다**. 실측: 그 넷 중 셋이 걸리면 매니페스트가 46행 `fb6a96eb…` → 36행 `09c403ef…`가 되는데 **하네스 키는 그대로**라, `--resume`이 fresh 실행이면 실패할 PASS를 재생한다. 양쪽을 독립적으로 막았다 — git-env.sh가 그 넷을 지우고(열거지만 git에 열거자가 없으므로 이유를 적어 남긴다), **make-manifest.sh는 애초에 pathspec glob에 의존하지 않는다**(`.claude/skills/weavedoc-*` → 디렉터리 + 루프 필터). `bin/`도 트리 통째로 받는다.

**매니페스트 생성기가 fail-closed가 됐다.** 실측: 저장소 밖 실행·필수 경로 없는 저장소·읽히지 않는 blob — 셋 다 **빈 매니페스트에 rc 0**이었고, 마지막 것은 **빈 입력의 sha256(`e3b0c442…`)을 파일 다이제스트로 기록**했다. 이제 `pipefail` + blob 실패 승격 + 64-hex 검사 + **필수 경로 확인**(개수 임계가 아니라 이름)으로 거부한다.

**gaps.md의 "비었음" 계약을 명문화했다 (사용자 재정).** `- (없음)`/`- (none)`은 **Human queue와 questions.md의 idiom이고 완결성 등록부의 것이 아니다** — 여기서 빈 절은 **불릿 0개**다. 등록부는 fail-closed이고 모든 불릿이 kind를 가진 gap 또는 결정이라는 단순 불변식이 언어별 예외보다 값이 크다. 대신 kind 없는 불릿을 **`malformed register entry`로 표시**한다(`status --open`은 설정과 무관하게, validate는 `required`에서 `COMP-MALFORMED`로). **표시일 뿐 총계에서 빼지 않는다** — 자기 검토에서 첫 철자가 `0 open, 1 malformed`를 찍는데 validate는 같은 스캔으로 `2 open gap(s)`를 막고 있었다: 한 파일 두 숫자, 이 lane이 없애려는 바로 그 계열이다. 이제 `gaps (2, 1 malformed)`이고 그 일치를 케이스가 단언한다. 그리고 이 표시는 **kind 슬롯이 아예 없는 줄**에만 붙는다 — placeholder가 남은 kind 위에 실제 내용이 있는 항목은 FORMATS가 명시적으로 **열린 갭으로 센다**(첫 철자가 그것까지 빼서 기존 케이스 둘이 정당하게 빨개졌다). Echo의 `- (없음)` 삭제가 옳은 처리였다. `scanRegister`가 **항목별 kind 판정**을 돌려주고 집계는 거기서 파생된다 — 판정 하나, 리더 둘.

**회귀 15건 추가**(대부분 red-first): nested `[open]`(태그 유무 양쪽)·들여쓴 `[ruled]`의 부모성·같은 lead untagged 형제·CRLF schema·빈 디렉터리 clone 왕복·pathspec 4종·매니페스트 fail-closed 3축·gaps idiom(Open·Accepted·정상 빈 형태). 변이 확인: `HQ_OPEN`을 lead 비교 앞으로 되돌리면 ①이, `loadSchema`를 되돌리면 CRLF가, `.gitkeep`을 빼면 clone이, 소싱/pipefail/필수경로를 되돌리면 하네스 케이스가 각각 빨개진다.

## 2026-08-07.7

**v0.5.17 — 부모가 누구인지 알아야 detail이다, 그리고 격리는 상속된 git 환경 전부다.** 외부 리뷰가 above-bar 2건을 실측했다. 둘 다 **v0.5.16이 만든 것**이다.

**① Human queue의 형제 항목이 합쳐지거나 사라졌다 (P1).** v0.5.16은 "들여쓴 placeholder가 detail이려면 위에 뭔가 있어야 한다"를 **불리언**으로 구현했다. 불리언은 *무엇의* 하위인지를 말하지 못하므로, 같은 들여쓰기의 **형제**와 진짜 **자식**을 구분할 수 없다. 실측 3건:

- `  - [{state}] [{ownership}]` + 본문 continuation이 **두 벌** 있으면 → 첫 항목이 실재화되며 플래그가 서서 둘째가 "detail"이 됐다: `status` untagged **1건**, `--open`은 두 항목을 **한 줄로 병합**.
- 유효한 `  - [open] [user-only]` 항목 **뒤에** 같은 들여쓰기의 placeholder가 오면 → 내용 있는 항목의 detail은 버려지므로 둘째 항목이 **통째로 사라졌다**(`--open`이 이름조차 안 냈다).
- 반대로, 표면화된 고아 **아래의** 더 깊은 placeholder는 (플래그를 일부러 안 세웠으므로) **독립 항목으로 중복 계상**됐다 — FORMATS의 "더 깊은 들여쓰기는 detail"과 정면 충돌.

이제 `parentLead`가 **부모의 들여쓰기 문자열 자체**를 들고 있고, detail은 *엄격히 더 깊을 때*만이다(부모의 lead로 시작하면서 더 긴 것). 같은 lead는 **형제**, 부모의 확장이 아닌 lead(두 칸 공백 밑의 탭)도 형제로 **표면화**한다 — 애매한 들여쓰기에서 정직한 답은 감추는 쪽이 아니다. 표면화된 placeholder도 이제 **부모가 될 수 있다**(v0.5.16이 금지했던 것): 형제를 삼키지 못하게 막는 것은 부모의 부재가 아니라 lead 비교다. 덤으로 **`## Human queue` 절 경계에서 상태가 리셋된다** — 절 본문들이 아무 구분 없이 이어붙어, 한 라운드의 마지막 항목 밑에 다음 라운드의 첫 항목이 붙으면 그것도 사라졌다. `sectionEach`를 만들고 `sectionAll`을 그것의 join으로 정의했다(워커 하나, 답 하나). `TAG_LEAD`도 core로 올려 두 모듈이 같은 상수를 각자 조립하지 않게 했다.

**② 상속된 git 환경이 여전히 새어 들어왔다 (P1).** v0.5.16은 `GIT_DIR`·`GIT_WORK_TREE`·`GIT_INDEX_FILE` **셋을, 그때 찾은 호출 지점에서만** 지웠다. `git rev-parse --local-env-vars`가 세는 것은 **열다섯 개**고, 나머지 열둘이 계속 샜다. 실측:

- `GIT_OBJECT_DIRECTORY`가 걸린 환경에서 인덱스 케이스를 돌리면, 그 임시 저장소가 **무관한 저장소에 object 79개를 썼다** — 케이스는 **PASS**를 찍으면서. 테스트가 채점하지 않는 트리를 건드리면 안 된다던 바로 그 릴리스에서.
- `GIT_INDEX_FILE`은 `compute_key`에서만 지워졌고 `make-manifest.sh`에는 그대로였다 → **키는 기본 인덱스를, 매니페스트는 대체 인덱스를** 읽었다. 같은 키 · 다른 매니페스트: `--resume`이 fresh 실행이라면 실패했을 PASS를 재생하는 **false-green**.
- `GIT_OBJECT_DIRECTORY`·`GIT_COMMON_DIR`·`GIT_CONFIG_PARAMETERS`는 각각 **캐시 키를 움직였다**.

고친 방식이 요점이다. **호출 지점을 열거하는 대신 원인을 없앴다**: `tests/git-env.sh`가 git이 스스로 말하는 목록을 받아 **소싱한 셸에서 전부 unset**한다. 그러면 이 파일들의 모든 git 호출은 — 앞으로 추가될 것까지 — 별도 접두사 없이 깨끗하고, 파일당 git을 한 번씩 띄우는 매니페스트에 `env` 프로세스가 붙지도 않는다. `regress.sh`·`make-manifest.sh`·`release-notes.sh` 셋이 이 한 파일을 소싱하고, 공허 가드가 정리 실패를 **조용한 통과가 아니라 rc 2**로 만든다. (v0.5.13~16이 캐시 키 입력을 이름으로 세 번 쫓다 결국 집합 자체를 표현해 닫은 것과 같은 교훈이다.)

**회귀 검사.** HQ 6건(형제 실재화·`[open]` 옆 고아·고아 밑 더 깊은 detail·**실재화된 stub 밑의 detail**·절 경계·제어문자 lead) + 하네스 2건(`meta_git_env_ignored_by_key_and_manifest` — 열다섯 개 전부를 오염시켜 키와 매니페스트가 함께 움직이지 않는지; `meta_git_env_writes_stay_inside` — 오염된 환경의 자식 하네스가 victim 저장소에 **아무것도 쓰지 않는지**). 변이 확인: 소싱 줄을 지우면 앞의 것은 `key(…!=…) manifest`로, 뒤의 것은 **"자식이 victim에 object 80개를 썼다"**(케이스는 그때도 PASS를 찍는다)로 정확히 빨개진다. 제어문자 케이스는 **수정 전후 모두 통과하는 과잉차단 방지 가드**다 — 그 계약(제어문자 lead는 부모가 있어도 항목이다)이 여태 아무 케이스로도 고정돼 있지 않았다(변이로 red 확인). 실재화된 stub 케이스는 **부모의 들여쓰기를 stub이 아니라 continuation에서 읽으면** 한 항목이 둘로 갈리는 것을 잡는다 — 형제 케이스로는 안 보이는 축이다. 그리고 소싱 자체가 실패하면(파일 부재) 세 스크립트 모두 **조용히 진행하지 않고 rc 2로 거부**한다: `.`의 실패는 `set -e` 없이는 치명적이지 않아, 가드가 없으면 격리가 사라진 채로 끝까지 돈다.

**문구 3건.** ① `IMPROVEMENT_PLAN.md`가 아직 v0.5.15를 현행으로 표시 ② KEY 주석이 "bin/ 트리가 `$WD_ENTRY` 해시를 subsume한다"고 단언 — v0.5.15가 **그 문장만 믿고** 줄을 지웠다가 v0.5.16이 되돌린 자리인데 문장은 그대로였다 ③ nested placeholder 행렬 주석이 "EVERY lead … FF/CR"을 주장하지만 실제로는 space·tab뿐이고, 제어문자는 애초에 **반대 답**(항목)이다.

## 2026-08-07.6

**v0.5.16 — 테스트가 자기가 채점하는 트리를 건드리지 않는다.** 외부 리뷰가 above-bar 3건 + 하네스 결함 1건을 실측했고, 넷 다 v0.5.15가 만든 것이다.

**콜드 리뷰(커밋 전)가 critical 2건을 더 잡았다 — 둘 다 이 패치가 만든 것.** ① **`git init`이 상속된 `GIT_DIR`을 존중한다**: 인덱스 케이스가 만든 임시 저장소가 GIT_DIR이 걸린 환경(훅·`rebase --exec`·`bisect run`·`submodule foreach` — 즉 "커밋 전에 스윕 돌리기"의 평범한 배선)에서는 **실제 저장소의 인덱스를 초기화하고 스크래치 트리를 스테이징**했다(실측: 스테이징돼 있던 파일이 사라지고 케이스는 PASS). `env -u GIT_DIR -u GIT_WORK_TREE -u GIT_INDEX_FILE`로 감쌌다 — `compute_key`의 git 호출도 같이(안 그러면 **엉뚱한 저장소로 키를 계산**한다). 프로브를 라이브 트리 밖으로 옮긴 그 릴리스에서, 한 케이스 옆에 같은 클래스를 새로 만든 것이다. ② **`parent`가 불리언이라 두 번째 고아부터 사라졌다**: 첫 고아를 표면화하며 `parent`를 세워 형제들이 "placeholder의 detail"이 됐다 — 세 줄 중 하나만 나왔다. **표면화된 placeholder는 부모가 아니다**(실제 항목만 detail을 가질 수 있다). 덤으로 `- [ruled]`가 부모로 안 잡히던 것도(컬럼0 리셋이 방금 세운 플래그를 지웠다) 한 곳에서 결정하도록 합쳤다.

**should-fix 6건.** ① `--one`의 워커 거부가 **케이스를 실행한 뒤** 나와서, 거부 전에 부모의 공유 캐시에 PASS를 써 넣었다 → 아무것도 하기 전으로 옮겼고 커버리지도 붙였다(그 분기는 in-repo 호출자가 없어 지워도 스윕이 green이었다) ② 새 키 케이스들이 `TMPDIR`을 안 넘겨 공유 임시 디렉터리에 빈 `wd-reg-*`를 10개 남겼고, CI의 §7.3 실행-케이스 artifact가 **빈 목록**을 발행할 수 있었다 ③ 두 probe의 공허 가드가 **첫 키만** 검사했다 ④ 프로브 주석이 "호출자가 지운다"고 했지만 격리 복사본으로 옮기며 그 `rm`은 사라졌다 ⑤ tests/README의 KEY 목록에 `.weavedoc/VERSION`이 빠지고 `tests/**`를 과장했으며 순서가 코드와 달랐다 → `compute_key` 순서 그대로 ⑥ `.claude/skills` 설명의 뒷문장("표면을 넓힌다")이 여전히 거짓이었다.

**① 프로브가 실제 저장소 파일을 파괴했다.** `--one`의 씰을 실행시키려고 만든 프로브 케이스가 **live `$REPO`**에 `.weavedoc/bin/lib/.seal-probe.mjs`를 쓰고 호출자가 지웠다 — 그 경로에 **원래 파일이 있으면 삭제된다**(실측: 기존 파일 SHA `2571…` → DELETED). 게다가 A→B→A 형태라 씰은 못 보고, 병렬 스윕 중 다른 워커가 B 상태를 읽을 수 있었다. **테스트는 자기가 채점하는 트리를 변형해선 안 된다** — 이제 `$W` 아래 격리 복사본에서 돈다.

**② `$WD_ENTRY` 바이트가 다시 키에서 빠졌다.** v0.5.15가 "bin/ 트리가 덮으니 중복"이라며 그 줄을 지웠는데, `WD_BIN`은 **임의의 project-relative 경로**를 받는다 — `.weavedoc/alt-entry.mjs`는 bin/ 아래가 아니다. 실측: 편집해도 키가 그대로(`45b0…` → `45b0…`)고 `--resume`이 옛 PASS를 재생한다. 한 줄 복원.

**③ 부모 없는 들여쓰기 placeholder가 조용히 사라졌다.** v0.5.15가 "들여쓴 placeholder = detail"로 정리했는데, **위에 아무것도 없으면** detail이 될 대상이 없다 — `  - [{state}] [{ownership}] REAL-DECISION` 하나만 있는 절이 "nothing is waiting on you"를 찍었고 validate도 green이었다(placeholder state는 enum 밖이라 건너뛴다). 이제 `parent` 상태로 갈린다: 부모 아래면 detail, 고아면 표면화. 정규식만 되돌리면 중첩 오계수가 다시 열리므로 **상태로** 풀었다.

**④ `--one`이 FAIL을 찍고 rc 0으로 끝날 수 있었다.** 결과 파일 **전체**에서 `TAB+PASS`를 찾아, 케이스 출력에 인용된 다른 실행의 `PASS`가 잡혔다(씰 케이스들이 그런 출력을 낸다). 집계는 이미 `head -1`을 쓴다 — 같은 규칙을 이 출구에도. 아울러 `--one`이 워커 환경에서 씰을 **조용히 건너뛰던 것**도 `--seal-check`과 같은 이유로 거부한다.

**P2 — 새 장치들이 또 커버리지 없이 들어와 있었다.** 재귀 `bin/`·`tests/` 해시와 인덱스 해시를 이전 구현으로 되돌려도 **493/493**이었다. `meta_key_covers_every_live_input`(bin 최상위·bin 중첩·tests 중첩·bin 밖 `$WD_ENTRY` 네 축을 격리 복사본에서 실제로 움직여 본다)과 `meta_key_covers_the_git_index`(임시 git 저장소에서 **스테이징만** 된 변경이 키를 움직이는지)를 넣었다 — 변이로 각각 정확히 빨개지는 것 확인. 그리고 nested placeholder 케이스가 space만 보고 있어 **tab arm**을 추가했다.

**문구 2건.** "`.claude/skills`를 KEY에서 뺐다"는 부정확하다 — **경로 목록(`key_paths`)에서만** 뺐고 내용 해시는 그대로다. tests/README의 KEY 설명도 `진입점 + bin/lib + schema` 시절 그대로여서 현재 구성으로 갱신했다.

## 2026-08-07.5

**v0.5.15 — 키가 디렉터리를 통째로 본다, 그리고 새 장치들이 실제로 시험된다.** 콜드 리뷰가 above-bar 0으로 판정하면서 잡은 것들. 절반이 v0.5.14가 만든 것이다.

**키가 아직 내용에 눈감은 자리 — `.weavedoc/bin` 최상위.** 키는 `bin/weavedoc.mjs`와 `bin/lib`를 **이름으로** 해시했는데, 불변식 케이스들이 감시하는 집합은 "bin/ 아래의 모든 `.mjs`"다. 그래서 `bin/extra.mjs` 같은 파일은 **경로만** 키에 있고 내용은 없었다 — 실측: 만들면 키가 움직이지만 **편집하면 안 움직이고**, `--resume`이 옛 PASS를 재생하며 fresh 실행은 실패한다. v0.5.14가 `$WD_ENTRY` 하나를 이름으로 덧붙여 막았던 것과 **같은 클래스, 한 파일 옆**이었다. 이제 `find "$REPO/.weavedoc/bin" -type f`로 **트리 전체**를 해시하고(그 결과 `$WD_ENTRY` 줄은 불필요해져 삭제), `tests/`도 같은 이유로 재귀 해시한다(`baseline/`은 prune — 거기서 케이스가 읽는 건 매니페스트 두 개뿐이라 이름으로 해시한다).

**`.claude/skills`를 `key_paths`(경로 목록)에서만 뺐다 — 넣은 근거가 재현되지 않는다. 내용 해시는 그대로 남아 있다.** v0.5.14는 "같은 바이트로 rename하면 매니페스트는 움직이는데 키는 그대로"라고 적었지만, `make-manifest.sh`는 **인덱스**를 읽으므로 워킹트리 rename은 매니페스트를 움직이지 않고, **스테이징된** rename은 (v0.5.14가 넣은) 인덱스 해시로 이미 키를 움직인다. (다만 "표면을 넓힌다"는 그때 적은 이유는 과했다 — 내용 해시가 그대로라 임시 파일 하나로 키가 움직이는 것은 변하지 않는다; 경로 목록에서 빠졌을 뿐이다.)

**새 장치 둘이 커버리지 0이었다.** `--one`의 씰 호출을 지워도, 워커 분기의 `--seal-check` 거부를 지워도 **전부 green**이었다 — "텍스트는 행위가 아니다"를 헤드라인으로 내건 릴리스에서. 이제 `meta_key_seal_covers_one_and_worker_branch`가 둘 다 실행한다: `--one`이 실제로 거부하는지(전용 프로브 케이스가 `--one` 실행 중에 keyed 파일을 써서 **결정론적으로** 키를 움직이고, 호출한 케이스가 그 파일을 지운다), 그리고 워커 분기가 **정의되지 않은 함수로 죽는 대신** 이유를 말하며 거부하는지. 프로브는 `sealprobe_`로 이름 지어 **선택자 밖**에 둔다(`^(block|pass|acct|meta|e2e)_`) — 일반 스윕에 잡히면 파일을 남겨 스윕 자신의 씰이 (정당하게) 거부하고 매 실행이 실패한다. 저장소가 `nodeshape_`를 선택자 밖에 두는 것과 같은 이유다.

**`--one`도 워커 분기에서 죽고 있었다.** v0.5.14가 `--one`에 씰을 걸면서 `--seal-check`에만 가드를 달아, 워커 환경에서 `--one`을 부르면 `seal_or_refuse: command not found`로 조용히 무동작이었다(`set -e`가 아니라 rc 127이 버려진다). 같은 가드를 걸었다.

**주석 3건 — 또 같은 클래스.** ① stub 분기 위 주석이 **방금 제거한 패턴**(`HQ_STUB_OPENER`)을 계속 옹호하고 있었다 ② 분기의 근거로 "게이트가 그 선을 긋는다"고 적었는데 **거짓**이다 — `checkHqTags`는 공백·탭을 `\v`와 **똑같이** 벗긴다(실측: 세 형태 모두 rc 1 + 같은 진단). 진짜 근거는 각 형태의 오랜 계약이므로 그것만 남겼다 ③ 그 결과 죽은 `HQ_STUB_OPENER` 상수와 그것을 쓰던 **공허한 가드**(`!STUB && OPEN` — 둘 다 같은 선행을 먹고 `- [open]`은 결코 `- [{`일 수 없다)를 함께 지웠다.

**문서.** ① `.4`가 v0.5.11 절을 "전체 복원"이라 적고 **원문 네 구절을 빠뜨렸다** — 콜드 리뷰가 낱말 단위로 대조해 잡았고, 넷 다 복원했다 ② 새 각주가 `##` 제목 앞 빈 줄을 먹어 파일에서 유일하게 어긋난 제목이 됐다 ③ 하네스 안에 남아 있던 두 번째 낡은 수치("`validate` 한 번 ~40s" — 실측 ~1s, Node 이전 값) ④ `--one`이 이제 rc 2로 끝날 수 있다는 것과 그 비용(키를 한 번 더 계산해 +44%)을 README와 머리말에 적었다.

## 2026-08-07.4

**v0.5.14 — 씰이 실제로 인덱스를 본다.** v0.5.13이 "git 인덱스를 키에 넣었다"고 적었지만 **넣지 않았다**: `git ls-files -s`를 공용 `{ … } | awk '{print $1}'` **안**에 두어, awk가 첫 필드만 남기는 바람에 blob SHA와 경로가 버려지고 **파일 모드만** 키에 들어갔다. 외부 리뷰가 정상 개발 동작으로 재현했다 — 파일을 고치고 스윕을 시작한 뒤 중간에 `git add` → **491/491 rc 0**, `--resume`은 0건 실행으로 그 PASS를 재사용, fresh salt는 manifest drift로 FAIL. 이제 `git ls-files -s -z | sha256sum`을 **awk 밖에서** 통째로 해시한다(실측: 스테이징 하나로 키가 `4c40…`→`df49…`로 움직이고 되돌리면 복귀).

**같은 P1의 나머지 둘.** ① 키는 항상 기본 `weavedoc.mjs`를 해시해서 **실제로 시험 중인 `$WD_ENTRY`의 바이트가 빠져 있었다**(대체 러너를 쓰면 그 파일을 고쳐도 `--resume`이 옛 PASS를 준다) → `sha256sum "$REPO/$WD_ENTRY"` 추가 ② `key_paths`에 `.claude/skills`가 없어 **같은 바이트로 rename하면** 키는 그대로인데 매니페스트는 달라졌다 → 목록에 추가.

**P2 — "캐시 삭제를 테스트한다"는 주장이 거짓이었다.** 케이스가 `$W/.sealres`를 만들고 정작 **자식이 쓰는 캐시**(`$TMPDIR/wd-reg-<key>/res`)는 보지 않았고, 세어둔 개수는 쓰이지도 않았다 — 실제 `rm -rf`를 `:`로 바꾼 변이가 **통과**했다. 이제 자식의 진짜 캐시에 sentinel을 심고 소멸을 단언한다(그 변이에서 정확히 빨개지는 것 확인). 아울러 공개 진입점 `--one`도 케이스 결과를 출력한 **뒤** 씰을 건다.

**컨테이너 스윕이 잡은 것 — 이 케이스는 `--one`으로는 절대 실패하지 않았다.** 새 케이스가 자식을 부를 때 `WD_REG_RES`를 지우지 않아, **--batch 워커 안에서 돌면** 그 값이 상속돼 자식이 "워커" 분기로 가고 거기엔 `compute_key`가 없다 — 씰이 돌지 못해 케이스가 실패했다. 자식 호출에서 두 변수를 비우고, `--seal-check` 자체도 워커 분기에서 호출되면 **이유를 말하고 거부**하게 했다. 교훈: 하네스 케이스는 `--one`이 아니라 **전체 스윕의 실제 팬아웃**에서 확인해야 한다.

**Below-bar — v0.5.13이 과교정했다.** stub 분기를 `HQ_STUB_OPENER`(TAG_SEP 전체)로 넓히면서 **일반 공백/탭 들여쓰기까지** 삼켜, 실제 항목 아래의 placeholder 하위 불릿이 **별도 대기 항목**으로 보고됐다(v0.5.12: 1건 → v0.5.13: 2건). 공백/탭 들여쓰기는 continuation(detail), **제어문자 선행만** 게이트가 항목으로 받는 형태이므로 둘을 갈랐다(`HQ_STUB_ENTRY`). 비대칭은 의도다 — 들여쓴 `- [open]`은 예전부터 계수되고, 들여쓴 placeholder는 예전부터 detail이다.

**문서.** ① `.3`이 CHANGELOG의 제어문자를 이스케이프 텍스트로 바꿨지만 **그 제어문자가 만들었던 줄바꿈은 그대로 남아** v0.5.11 절의 문단 여섯 곳이 문장 중간에서 끊겨 있었다 — 절 전체를 복원했다 ② 리터럴 SOH 2개(하필 *그 함정을 설명하는 문장* 안에 있었다) → `\x01` ③ `tests/regress.sh` 머리말이 아직 `notes/regress.sh` 실행법과 옛 타이밍을 적고 있었다.

## 2026-08-07.3

**v0.5.13 — 스윕이 자기 기준을 봉인한다.** 외부 리뷰가 v0.5.12에서 **P1 false-green**을 실측했다: 워커가 부모의 캐시 KEY를 물려받는데(v0.5.12), 그 KEY는 **첫 케이스 전에 찍은 스냅샷**이고 그 뒤로 아무도 다시 보지 않았다. 그런데 케이스가 전부 픽스처만 읽는 게 아니다 — golden·doccheck·소스 형태 검사·장애 주입은 실행 중인 `$REPO`를 **다시 읽는다**. 그래서 스윕 도중 소스가 바뀌면 결과가 두 소스 상태에 걸쳐 흩어지고, 요약은 **한 번도 존재한 적 없는 트리에 대해 하나의 판정**을 찍는다.

**실측**(재현 그대로): 스윕 시작 18초 뒤 keyed 런타임 파일을 편집 → 스윕은 그대로 green을 찍고, 곧바로 같은 트리에 fresh key로 돌린 `acct_golden_outputs_current`는 **DRIFT로 실패**한다. 같은 트리, 두 답. 이 저장소가 가장 오래 이름 붙여 온 클래스(**검사가 green을 찍으며 아무것도 재지 않는다**)의 하네스판이다.

**수정: KEY seal.** KEY 계산을 `compute_key()` **하나**로 빼고(두 철자는 두 답이다), 워커가 끝난 뒤 **집계 전에 다시 계산**한다. 다르면 총계를 **보고하지 않고** rc 2로 거부하며, 결과 캐시를 **지운다** — 섞인 결과가 멀쩡한 KEY 아래 남으면 그게 바로 `--resume`이 "이미 통과했다"며 돌려줄 물건이기 때문이다. 검증: 위 재현을 새 하네스로 돌려 **rc=2 · "the tree changed while the suite was running — key … at start, … now" · 캐시 폐기** 확인. *행위 증명은 레이스라 수동 실측으로 하고(케이스가 $REPO를 편집하면 그게 곧 이 결함이다), 대신 `meta_key_seal_is_one_function_called_twice`가 **구조**를 고정한다 — 정의 1회·호출 2회(시작+씰)·거부 메시지 1회.*

**릴리스 잡 멱등화.** 태그가 이 잡에 두 번 닿을 수 있다 — push run과 같은 태그의 workflow_dispatch, 정확히 2026-08-06 Actions 장애가 강제했던 조합 — 그런데 `gh release create`가 두 번째에서 실패해서, **3-OS 게이트를 전부 통과한 run이 이미 발행된 릴리스 때문에 빨갛게** 끝났다. 이제 릴리스가 있으면 **manifest digest를 대조해** 같으면 성공, 다르면 거부한다(발행은 게이트가 아니지만, 다른 트리가 발행된 태그를 입는 것은 통과시킬 수 없다).

**Below-bar 1건 — 같은 클래스의 한 겹 아래.** v0.5.11이 항목 **판정**을 TAG_SEP로 넓히면서 접기 판정(`emptyRemainder`·`stubLine`)의 선행 strip은 `[ ` + B + `t]`로 남겨, 제어문자로 들여쓴 `- [open] [user-only]`가 계수·validate는 통과하고 **목록에서만 본문을 잃었다**. 선행 strip도 TAG_SEP로 통일.

**콜드 리뷰(커밋 전) 발견 — critical 2건 모두 이 패치의 것이었다.** ① **씰이 자기가 이름 붙인 클래스를 다 막지 못했다**: 케이스가 라이브로 읽는 `tests/baseline/bundle.manifest`(+`.sha256`)와 `.weavedoc/READ.md`·`.claude/skills/*`가 KEY에 없었고, `make-manifest.sh`는 **git 인덱스**(`git cat-file blob :path`)를 읽는데 인덱스 상태도 키에 없었다 — 실측: 스윕 중 매니페스트에 한 줄 추가하면 케이스는 실패하는데 **거부는 일어나지 않았다**. 넷 다 키에 넣었다(인덱스는 `git ls-files -s`). ② **구조 케이스가 텍스트만 고정했다**: `exit 2`를 `exit 0`으로 바꾸거나 조건을 도달 불가로 만들어도 **green**이었다 — 텍스트는 행위가 아니다. 씰을 `seal_or_refuse()`로 빼고 `--seal-check <key>`를 열어 **거부 자체를 케이스가 실행**한다(메시지·rc 2·캐시 삭제 전부 단언). ③ `--resume`에서 실행할 케이스가 0이면 씰을 건너뛰던 가드(`[ -n "$TODO" ]`) 제거 — 그 창에서도 픽스처를 만들고 검증한다. ④ **선행 제어문자 placeholder stub은 더 나쁘게 사라졌다**: `[open]` 분기는 TAG_SEP로 제외하는데 stub 분기는 컬럼0 앵커라 **아무도 처리하지 않아** 항목이 통째로 없어지고 "nothing is waiting on you"까지 찍혔다 — stub 분기도 `HQ_STUB_OPENER`로. ⑤ 릴리스 잡의 `gh release download`가 `bash -e` 아래 무방비라 자산이 없거나 이름이 다르면 다시 "게이트 green, 잡 red"가 됐다 — 가드 + 빈 파일 검사 추가, 그리고 주석이 주장하던 범위를 **매니페스트가 실제로 덮는 것**으로 좁혔다(번들 바이트가 같으면 다른 커밋도 통과한다는 사실을 명시).

**문서 4건.** ① **CHANGELOG에 실제 제어문자 19개**(VT 10·FF 4·TAB 5)가 들어가 문단이 깨지고 `git diff --check`가 실패했다 — 원인은 제 heredoc이 `""` 안의 이중 백슬래시를 줄여 Python이 이스케이프를 **해석**한 것이고, 같은 이유로 첫 수정 시도도 VT를 VT로 치환하는 no-op이었다(`chr(92)`로 우회). ② IMPROVEMENT_PLAN 현행 표기 ③ tests/README·ci.yml의 Windows "~35분" → **실측 2m28s**(v0.5.12 전 5m18s) ④ 셋 다 `doccheck`가 보지 않는 문장이라 잡히지 않았다.

## 2026-08-07.2

**v0.5.12 — Windows 스윕 30분+ → 7분. 느린 건 런타임이 아니라 하네스였다.** 사용자 지적: "속도 때문에 Node를 도입했는데 여전히 MSYS fork를 쓰면 어떻게 하느냐." 맞는 말이고, 실측이 그것을 그대로 보여줬다 — 런타임(Node)은 죄가 없고 **케이스마다 띄우는 프로세스 수**가 전부였다.

**분해(487케이스, -j6, Windows).** 케이스당 **5.2초**였고 그중 케이스 자체의 일은 1.7초뿐이었다.

| 항목 | 케이스당 | 성격 |
|---|---|---|
| 캐시 KEY 재계산 | ~2.5s | git·find·xargs·sha256sum×6·node/uname/bash/awk/sed `--version` 등 **~25개 프로세스** |
| bash 재기동 + 이 스크립트(5,000줄) 재파싱 | ~0.9s | 케이스마다 새 bash |
| 픽스처 복사(50개 파일) | 0.71s | 격리 모델의 값 |
| CLI 1회 실행 | 0.83s | black-box 계약의 값 |

MSYS는 프로세스 생성을 전역 직렬화하므로 spawn 하나가 ~0.4s다(빈 `bash -c true` 10회 = 4.3s, `node … version` 10회 = 4.0s — **빈 셸이 Node보다 비싸다**). 앞의 두 줄은 케이스와 무관한 준비 작업인데 487번 반복됐다.

**수정 둘.** ① 워커가 KEY를 **물려받는다**(`WD_REG_RES`/`WD_REG_KEY`) — 부모가 이미 계산했고 같은 프로세스 트리라 다를 수 없다. 사람이 `--one`을 직접 돌리면 종전대로 계산한다. ② `--batch`: 드라이버가 `xargs -n 8`로 **워커 하나에 8케이스**를 준다 — bash 기동이 487회 → 61회. 결과 파일·`--resume`·집계·리포트는 그대로다(바뀐 건 프로세스 수뿐). 어서션 3종(613곳)의 `printf | grep -qF`도 셸 내장 `case` 매칭으로 바꿨다 — 프로세스는 줄었지만 **실측 효과는 2초로 거의 없었다. 기대와 다른 결과라 그대로 적는다.**

**결과**: Windows 네이티브 **436s(7분 16초)**, 케이스당 **1.76s** — 남은 것은 픽스처 복사 + CLI 실행뿐이라 하네스 쪽 여지는 사실상 끝났다. 컨테이너는 **30초**로 여전히 14배 빠르므로 태그 전 검증 규칙(컨테이너 1회)은 그대로다.

**기각한 대안도 실측으로 남긴다.** `robocopy`는 `cp -r`보다 **느렸다**(828ms vs 639ms/복사). **`-j`를 12로 올려도 이득이 없었다**(436→416s) — MSYS 전역 직렬화 때문이고, 그 조건에서 잠금 타이밍 케이스 2건이 흔들린다. **변경 전 하네스로 워크트리를 만들어 같은 `-j12`를 돌려 같은 케이스가 같은 이유로 흔들리는 것을 확인**했으므로(그쪽은 3건) 배치가 만든 문제가 아니다 — 기본값 `-j6`을 유지한다.

**검증**: Windows 487/487 · 컨테이너 487/487 · `--one`·필터·`--resume` 정상. 배치 워커가 케이스 사이에 상태를 흘리지 않는다는 것도 따로 확인했다(문제의 두 케이스를 한 워커에 함께 넣어 통과).

## 2026-08-07.1

**v0.5.11 — 태그 사이의 공백을 한 번만 철자한다.** 외부 리뷰가 v0.5.10을 유효 판정(above-bar 0)하면서 **같은 계열 below-bar 3건**을 실측했다. 셋 다 뿌리가 하나다: "항목의 두 태그 사이 공백"이 **세 군데에서 다르게** 적혀 있었다 — validate는 `[ \t\n\v\f\r]`, status의 소유권 버킷은 `[ \t\v\f]`, 접기를 결정하는 `HQ_TAG`는 `[ \t]`. 쌍마다 어딘가에서 어긋났다.

- **`\v` 구분자 + continuation → 본문이 목록에서 사라진다.** HQ_TAG가 `\v`를 모르니 "태그뿐인 줄"로 안 읽혀 접기가 안 걸리고, `status --open`이 태그 줄만 찍고 결정 본문을 버렸다(실측).
- **행 내부 `\r` → status가 validate에 대해 거짓말한다.** `- [open]<CR>[user-only] …`를 status는 "missing an ownership tag **(validate rejects these)**"로 세고 validate는 rc 0으로 통과시켰다. 코드 주석의 "`\r`은 splitLines를 통과하지 못한다"도 **행 끝에만 참**이고 행 내부에는 거짓이었다 — 이 릴리스 줄기가 계속 잡아 온 그 문장.
- 수정: `core.mjs`에 **`TAG_SEP` 하나**를 두고 validate·버킷·HQ_TAG가 전부 그것을 쓴다. `\n`은 줄 안에 있을 수 없지만 클래스에 남긴다 — 이 상수가 validate 규칙의 *사본*이 아니라 **그 규칙 자체**여야 하기 때문.

**세 번째: placeholder continuation을 내용으로 오인한다.** `- [<status>]` 아래 `  <where> — <what>` — 출하 템플릿의 **자기 둘째 줄**이 held stub을 실재화시켜, 템플릿뿐인 장부가 "1 unrecognized"(questions)·"1 untagged"(HQ)로 보고됐다. 안전 방향이지만 **거짓 대기**다. gaps는 처음부터 옳은 질문을 했다(템플릿 토큰을 걷어내고 뭐가 남는가). 이제 `hasContent`를 세 장부가 공유하고, hold는 placeholder-only continuation을 **넘겨서 살아남아** 아래의 진짜 줄이 여전히 실재화한다(gaps와 같은 동작).

**"세 장부가 같은 기계"라는 v0.5.10의 설명은 그때 사실이 아니었다** — 실재화 조건이 달랐다. 이제 **실재화 판정은** 셋이 같고(콜드 리뷰가 continuation 텍스트 18종을 세 장부에 전수 대조: HEAD 9/18 갈림 → 0/18), 그 차이를 케이스로 고정했다. **여전히 같지 않은 것도 적어 둔다**: 빈 장부 관용구 `- (없음)`을 Q·HQ는 관용구로 넘기고 register는 항목으로 세며, 문법이 못 읽는 줄은 gaps만 경고한다 — 장부별로 정당한 차이지만 "같은 기계"는 **실재화 축에 한정된 말**이다.

**콜드 리뷰(커밋 전) 발견 6건 — 절반이 이 패치가 만든 것.** ① **TAG_SEP가 태그 *사이*만 닫고 불릿 *앞*은 두 철자로 남아 있었다**: `\v`로 들여쓴 `- [open]`이 validate에겐 항목이고 status 두 표면 모두에겐 안 보였다(rc 1 옆에 "nothing is waiting on you") — 같은 클래스, 한 자리 앞. 선행 공백도 TAG_SEP로 통일(단 untagged 규칙은 컬럼0 유지: 거기서 들여쓴 불릿은 하위 detail이다) ② **내가 이번에 폐기한 문장이 내가 편집한 줄 바로 위에 그대로 있었다** — 버킷 주석의 "`[ \t\v\f]` … `\n\r`은 splitLines를 통과 못 한다" ③ "single walk" 잔존이 1곳이 아니라 3곳이었다(2곳 더 정정) ④ 타이밍 문구도 사본이 하나 더 있었다(`tests/in-container.sh`) ⑤ 번들 라벨 날짜와 발행일 불일치(→ `2026-08-07.1`) ⑥ CHANGELOG의 계수·범위 과장 2건. **동작 변화 1건 명시**: `- [{state}]\v[{ownership}]` 단독은 이제 표시되지 않는다(공백 구분 쌍둥이와 동일 — 순수 stub은 소음, 초기 장부가 green으로 유지된다).

**문서 드리프트 4건.** ① IMPROVEMENT_PLAN 현행 표기(v0.5.9 → v0.5.11) ② `isNoise` 설명 주석이 현행 코드(`stubEntry` + hold)와 불일치 ③ "single walk" 잔존 1곳 → single classifier ④ **tests/README의 "컨테이너 20초 미만"** — 실측 32·33초(486케이스 -j6, 2026-08-07). 케이스가 430대이던 시절의 값이 그대로 남아 있었다; 케이스가 늘면 갱신하라는 문장을 함께 넣었다(`tests/in-container.sh`).

신규 4케이스(matrix 2칸 + 구분자 축 1 + 선행 공백 축 1; red-first 3 + 양방향 가드 1 — 가드는 "hold가 placeholder continuation을 넘겨 살아남는가"를 잡고, 수정이 hold를 실재화 불가로 만드는 식으로 "달성"되는 것을 막는다).

*(이 절은 `2026-08-07.4`에서 복구되고 `.5`에서 완성됐다 — `.3`이 제어문자를 이스케이프 텍스트로 바꿨지만 그 문자가 만들었던 **줄바꿈**은 남아 문단 여섯 곳이 문장 중간에서 끊겨 있었고, `.4`의 복구는 그 위에 원문 네 구절을 조용히 빠뜨린 채 "전체 복원"이라 적었다 — 콜드 리뷰가 원문과 낱말 단위로 대조해 잡았다.)*

## 2026-08-06.13

**v0.5.10 — 두 축의 조합이 빠져 있었다.** 외부 리뷰가 v0.5.9에서 above-bar 2건을 실측했다. 공통 뿌리: placeholder와 continuation을 **각각은** 시험했지만 그 **조합**을 시험하지 않았다.

**P1-1 — placeholder 불릿 + continuation이 통째로 사라진다(questions·Human queue).** `- [<status>]` / 들여쓴 실제 질문 → "nothing is waiting"(실측; HQ의 `- [{state}] [{ownership}]` + continuation도, **인라인** `- [{state}] [{ownership}] 실내용`도 동일). 원인: gaps는 scanRegister의 **hold-and-realize**(순수 stub을 쥐고 있다가 continuation이 실재화)를 처음부터 갖고 있었는데, 쌍둥이 장부 둘은 stub을 **즉시 버려** continuation이 붙을 자리가 없었다 — 그리고 HQ의 untagged 필터에는 v0.5.5의 **폐기된 prefix 규칙이 아직 살아 있었다**(remainder가 실내용이어도 통째 드롭). 수정: `stubLine(line, tag)`을 일반화(각 장부의 태그 프리픽스는 자기 문법 — HQ는 state+ownership 두 슬롯)하고 세 장부가 같은 기계를 돈다. 실재화된 stub은 unrecognized/untagged로 표면화된다(인라인 쌍둥이와 같은 버킷).

**P1-2 — 본문 없는 `[open]` 항목이 ownership 계약을 우회한다(validate).** `- [open]` + continuation 본문 → validate 통과, 같은 항목을 plain `status`는 "missing an ownership tag **(validate rejects these)**"로 셌다 — 한 항목, 한 명령은 validate가 거부한다고 말하고, validate는 통과시켰다. 원인은 checkHqTags의 **주석 없는** `what === '' → continue`. ownership 요구는 [open] **상태**에 대한 것이지 본문이 어느 줄에 있는지와 무관하므로 스킵을 제거했다(본문이 빈 줄이면 진단에 항목 줄 자체를 보여준다). Echo 실광산 재검증: 통과(전 항목 ownership 보유).

**Below-bar 일괄.** ① cmd-gaps가 `scanRegister.badline`을 버려 Accepted 절의 산문 뒤 항목이 경고 없이 계수에서 빠지던 것 → 경고 추가 ② `meta_manifest_baseline_current`가 이름과 달리 **manifest 본문을 읽지 않던 것**(fresh digest vs .sha256만 비교 — 본문 변조 + .sha256 방치가 통과) → 3-way로 보강(본문↔fresh cmp + .sha256=hash(본문)), 본문 변조 변이로 kill 확인 ③ README·WORKFLOW의 "single walk" 잔존 2곳 → "single classifier"(하나인 것은 판정이다) ④ FORMATS questions.md 절에 continuation·빈 장부 관용구 명문화 ⑤ **.12 절의 "미결 전수 = 1+3+4" 주장 정정**: 그 수는 *직전 리뷰가 거론한 항목*의 분류였고, 저장소 전체 미결(§11 잔여 — attest Verified units 정규식, gaps 전처리 단 공유, truth_digest CRLF 등)은 별도로 남아 있다 — "전수"는 과장이었다.

**테스트.** placeholder/정상 태그 × inline/continuation 행렬 신규 6케이스 — **행렬이 이때 완결됐다는 주장은 과했다: `2026-08-07.1`에서 두 칸이 더 나왔다**(red-first 5 + full-template 침묵 가드 1 — 가드는 양방향 통과가 정답임을 주석에 선언). 세 장부 대칭이 이제 케이스로 고정된다.

**콜드 리뷰(커밋 전)가 이 패치 자신의 critical 1건을 잡았다 — 접기와 계약의 경계.** `- [open]` + continuation에 **ownership 태그가 다음 줄에** 오는 형태에서, status는 접힌 표시 줄로 분류해 "machine can just do 1"이라 하고 validate는 물리 항목 줄을 판정해 거부했다 — 한 항목, 두 답, 이 릴리스가 잡던 클래스가 P1-2 수정 **때문에** 새 조합으로 열린 것. 계약대로 태그는 **항목 줄**의 것이므로(FORMATS: two fixed tags, then prose — defender가 쓰면서 단다), 버킷 분류는 접히지 않은 원본 줄(`raw`)로 옮기고 접기는 표시 전용으로 남겼다. FORMATS에 "fold는 display, 판정은 entry line"을 명문화. 함께: ② 태그 사이 구분자 latitude를 validate와 정렬(`[ \t\v\f]` — \v 구분 항목이 "validate rejects these"로 세어지며 validate는 통과하던 병적 형태) ③ **새로 넣은 badline 경고가 두-인코더 함정을 또 밟았다** — latin1 섹션명을 UTF-8 템플릿에 보간해 지역화 스키마에서 mojibake(cmd-gaps + status --open 쌍둥이 모두 바이트 방출로) ④ 미닫힘 placeholder 브래킷의 untagged 표면화와 template-state+실ownership의 침묵 유지를 케이스로 고정. 신규 4케이스(red-first 3 + 핀 1).

**Known issues(이 릴리스가 새로 남기는 것만).** ① stub + 빈 줄 + continuation의 고아 continuation은 gaps에서만 명명되고(badline 경고) HQ·questions에서는 조용히 버려진다 — 빈 줄이 hold를 죽이는 규칙 자체는 세 장부 동일하나, "못 읽는 것은 명명한다"가 두 장부에 미적용(기존 클래스, 이번 변경 무관). ② \v 들여쓰기 등 더 깊은 공백 병리는 §11 기준 밖.

## 2026-08-06.12

**v0.5.9 — 미결 목록을 실측한다.** "또 안 한 거 있어?"라는 물음에 저장소의 미결을 전수로 세어 본 결과, 세 종류가 나왔다: **정말 안 한 것 1건 · 이미 해소됐는데 목록에 미결로 남아 있던 것 3건 · 근거 있게 미룬 것 4건**. 앞의 둘을 여기서 닫는다.

**정말 안 한 것 — gaps CLI가 미종결 펜스에 침묵한다.** `defence()`가 주는 `.open` 플래그를 버리고 `.text`만 써서, 닫히지 않은 코드펜스 뒤의 등록부가 계수에서 조용히 빠졌다. v0.5.4가 known-issue로 적었고, **v0.5.8이 바로 그 줄을 고치면서 그대로 지나쳤다** — 쌍둥이 리더(`status --open`)는 v0.5.6부터 경고해 왔으므로, 이 명령만 "리더가 못 보는 것은 명명한다" 규칙 밖에 있었다. 이제 경고를 찍는다(non-blocking은 조용할 이유가 아니라 **찍을** 이유다). red-first 확인.

**이미 닫혔는데 미결로 보이던 것 3건.** ① .8의 known-issue ①(--open의 utf8 도메인 인쇄)은 **.9에서 해소**됐는데 그 절이 해소를 기록하지 않았다 ② §11 v0.6 후보 ②(`status`↔`validate`의 Human queue 깊이 3~6 갈림)는 **깊이 3·4·5·6 전부 두 명령이 같은 수를 낸다**(실측) — v0.5.4의 `sectionAll` 깊이≤6 통일 때 함께 닫혔고 목록만 낡았다 ③ 후보 ④(공유 gaps parser)는 **등록부 리더가 v0.5.6~v0.5.8에서 통일**됐다(validate·`status --open`·`weavedoc gaps` 전부 `scanRegister`) — 남은 것은 그 앞단의 전처리(nocomment·defence를 각자 부름)이므로 항목을 그 범위로 좁혔다. **미결 목록도 장부이고, 장부는 정확해야 한다** — 닫힌 항목이 남아 있으면 다음 사람이 이미 한 일을 다시 재고, 그건 이 저장소가 census에 대해 이미 배운 것이다.

**근거 있게 미루는 4건**(이번에도 재서 적는다): 광산 mutation lock 완전판(§11의 승격 조건 4개 중 아무것도 아직 사실이 아니다) · ShellCheck 스타일 레벨(§9 백로그, §11이 태그 게이트가 아니라고 결정) · plain `status`의 읽기 실패 침묵(출력 계약 변경이라 별도 결정이 필요) · questions.md의 들여쓴 `- [open]`(FORMATS의 컬럼0 항목 문법이 우선).

## 2026-08-06.11

**v0.5.8 — 세 번째 답을 지운다.** v0.5.7이 known-issue로 남긴 `weavedoc gaps`의 accepted 집계를 닫는다. 그 항목을 남긴 근거는 **"cmd-gaps를 바이트 도메인으로 옮겨야 해서 범위 밖"**이었는데, 사용자의 반문("그것도 해야 하는 거 아냐?")을 받고 세어 보니 **그 파일이 gaps.md를 읽는 곳은 한 곳**이고 결과는 개수에만 쓰여 출력은 도메인 무관이었다. 실제 수정은 5줄이다 — **비용을 재지 않고 추정했고, 그 추정이 미루는 근거가 됐다**(v0.5.7이 같은 릴리스에서 "눈앞의 표면만 고친다"고 지적받은 직후다).

**결함.** accepted 집계만 v0.5.4 review #9가 **폐기한 placeholder prefix 규칙**을 계속 돌고 있었다 — `- [<kind>] 실제로 수용된 결정 …`처럼 kind 슬롯에 템플릿이 남았지만 본문이 채워진 항목을 **0으로 셌다**(실측: 항목 2개 중 1개). 같은 폐기 규칙이 v0.5.5에서는 차단 대상 갭을 "nothing is waiting"으로 만들었고, 여기서는 반대로 **과소 계수**로 나타났다. validate가 차단하므로 안전 방향이라 살아남았지만, 한 파일에 대한 세 번째 답이었다.

**수정.** 이제 `scanRegister`를 호출한다 — validate·`status --open`과 같은 함수. 로컬 계수기는 **고치지 않고 지웠다**: 그건 리뷰마다 validate 규칙으로 한 항목씩 수렴해 왔고(v0.5.4 컬럼0, review #11 펜스) 마지막 한 항목이 남아 있던 것이라, 같은 수렴을 또 한 번 하는 대신 호출로 대체하는 게 이 클래스의 유일한 종료 조건이다. 스키마는 **텍스트와 같은 도메인**(latin1)에서 읽는다 — 비ASCII 절 이름을 utf8 맵에서 읽는 것이 v0.5.6이 자기가 고치던 결함을 재도입한 경로이므로, 그 짝을 여기서도 지킨다(과잉수정 방지 가드 케이스 포함 — red-first 불가능한 종류라 주석에 명시).

신규 케이스 2(1 red-first + 1 가드), **변이 kill 확인**(옛 prefix 규칙으로 되돌리면 정확히 빨개진다). 이로써 gaps.md 등록부의 리더는 **하나**다: validate · `status --open` · `weavedoc gaps` 전부 `scanRegister`.

## 2026-08-06.10

**v0.5.7 — 항목이 제 내용을 갖고 나온다, 그리고 문구가 코드를 따라잡는다.** v0.5.6 발행은 유효 판정을 받았고(외부 리뷰: above-bar 0), 그 리뷰가 남긴 below-bar 목록을 한 번에 정리한다.

**동작 결함 1건 — continuation이 잘렸다(세 장부 전부).** 갭의 **내용이 continuation 줄에만 있는** 정상 형태에서 목록이 불릿만 보여줬다:

```
- [declared]
  penalty cap의 근거가 필요함
```
→ `gaps (1):` / `  - [declared]`. 개수는 맞으니 오통과는 아니지만, **파일을 열어야 뭔지 안다** — 이 명령이 없애려던 바로 그 상태다. `entries.push(gl)`이 불릿만 담고 placeholder-realize 분기만 두 줄을 합치고 있었다. 개수만 보던 단언으로는 볼 수 없어 **내용 단언** 케이스를 넣었다.

**그 첫 수정은 두 번 틀렸고, 콜드 리뷰가 둘 다 잡았다.** ① **너무 넓었다** — 모든 continuation을 접어서, 이미 내용이 있는 항목이 하위 불릿을 삼키고 `- [enumeration] … - [declared] …`처럼 항목 토큰 둘을 단 한 줄이 됐다. 이제 **항목 줄이 태그뿐일 때만** 접는다(`emptyRemainder`) — 내용이 있는 항목의 하위 불릿은 부연으로 계속 버려진다(Human queue의 기존 규칙과 같은 방향). ② **gaps만 고쳤다** — 같은 결함이 `questions.md`와 `## Human queue`에 그대로 살아 있는데 헤드라인은 저장소 전역처럼 읽혔다. 이 저장소가 반복해서 지적받은 "눈앞의 표면 하나만 고친다"이므로, **세 장부가 같은 판정(`emptyRemainder`)을 공유**하도록 통일했다.

**빈 장부 관용구가 실제 항목을 삼켰다.** `NONE_IDIOM`이 행 끝을 고정하지 않아 `- (none) 실제로는 질문임`이 "빈 장부"로 읽혔다. `[ \t\r]*$` 앵커(`\r`은 splitLines가 CRLF의 CR을 남기기 때문) + 반대 방향 과잉수정 방지 케이스(관용구 단독 줄은 두 철자 모두 계속 빈 장부 — red-first가 불가능한 종류라 주석에 그렇게 적었다).

**문구 정정 5건 — 전부 "코드가 아니라 주장이 틀린" 종류.** ① v0.5.6이 "Human queue를 정말로 한 번만 순회"라 했는데 실측상 분류만 1회고 진단·주석 검사가 다시 읽는다 → **"단일 분류기"**로 좁혔다(측정 안 한 주장은 이 저장소의 명명된 클래스다) ② .9 절의 "신규 케이스 10"은 실제 11(451→462) ③ tests/README의 manifest 45 → 46 ④ WORKFLOW의 `scope` 설명이 digest sidecar 이전의 2분법 계약이었다 → README와 같은 5등급으로 ⑤ IMPROVEMENT_PLAN 갱신일. 아울러 .9의 known-issue 목록이 **저장소 전체 미결**로 읽히지 않도록 "이 릴리스가 새로 남기는 것만"이라고 범위를 적었다.

**재현 지침을 케이스에 심었다 — 그리고 그 문장부터 틀렸다.** 외부 리뷰가 "red-first·mutation-kill 이력은 최종 트리에 기계 증거가 없어 독립 확인 불가"라고 정확히 지적했고, 그래서 신규 케이스 주석에 **무엇을 되돌리면 이 케이스가 빨개지는지**를 적었다(`Revert … → this goes red`). 그런데 **첫 판은 4개 중 2개에만 있었고 그 둘의 문자열은 코드에 존재하지 않았다**(`cont()`라는 함수는 없고, 앵커는 `[ \t\r]*$`인데 `[ \t]*$`라 적었다) — 검증 불가 주장을 없애자는 문단이 그 자체로 검증 불가 주장이었다(콜드 리뷰). 이제 **모든 신규 케이스**가 실제 코드 문자열을 가리킨다. `_still_empty`만 예외이고, 그건 과잉수정 방지 가드라 **양방향 통과가 정답**임을 주석에 선언했다.

**Known issues(이 릴리스가 새로 남기는 것만).** ① ~~`weavedoc gaps`의 accepted 집계가 폐기된 prefix 규칙을 돈다~~ — **.11(v0.5.8)에서 해소.** 여기 적은 미룸 사유("cmd-gaps를 바이트 도메인으로 옮겨야 한다")는 **재보지 않은 추정이었고 실제로는 5줄**이었다. ② 접힌 줄에 하위 불릿이 들어가는 드문 형태에선 한 줄에 `- [kind]` 토큰이 둘 보일 수 있다(내용 없는 항목 아래 불릿). ③ .9의 known-issue 3건은 그대로 유효하다.

**매니페스트 baseline을 이제 누가 본다.** `tests/baseline/bundle.manifest`는 릴리스의 신원 기록인데 **아무 케이스도 읽지 않았다** — CI는 두 번 생성이 서로 같은지만 보고, 그건 1년 묵은 baseline에도 참이다. 직전 두 릴리스가 손으로 갱신했고 이번엔 하마터면 빠질 뻔했다(콜드 리뷰). `meta_manifest_baseline_current`가 커밋된 트리의 매니페스트와 기록된 digest를 비교한다(공허 가드 포함) — golden 스냅샷이 받았던 것과 같은 처방.

## 2026-08-06.9

**v0.5.6 — 한 등록부, 한 판정. v0.5.5의 above-bar 오통과를 닫는다.** 외부 리뷰가 `status --open`에서 정상 경로 오통과를 실측했다: `- [<kind>] album — six-vs-five`가 든 gaps.md를 validate는 `[COMP-OPEN-GAPS] 1 open gap`으로 **차단**하는데 목록은 "nothing is waiting"이라 답했다(양쪽 실측). §11 기준 (b)이고, 하필 .8의 헤드라인 기능이다.

**원인은 제가 한 주장의 반대였다.** .8 커밋 메시지는 "새 파서를 만들지 않고 기존 리더를 재사용했다"고 적었지만, 재사용한 것은 `weavedoc gaps`의 **집계용 prefix 필터**(`- [{`·`- [<`로 시작하면 버림)였고 그것은 validate가 v0.5.4 review #9에서 **버린** 규칙이다(FORMATS: 슬롯 전체가 placeholder일 때만 stub, 나머지가 결정한다). 즉 다섯 번째 리더를 만들었고 그게 폐기된 규칙이었다 — 이 저장소가 이름 붙인 "한 파일 여러 답"의 재발. **테스트가 그 결함을 잠갔다**는 것도 함께 적는다: `acct_openlist_gaps_open_only`가 순수 stub만 넣어 틀린 동작을 고정했다.

**수정: 판정을 실제로 하나로.** validate 안에 있던 `scanRegister`를 `bin/lib/gaps-register.mjs`로 **이동**(재작성 아님 — 정규식·분기 순서·sentinel·`strip()` 바이트 클래스 전부 동일, 추가는 `entries` 반환뿐)하고 validate와 `status --open`이 **같은 함수를 호출**한다. 질문 장부의 stub 판정도 같은 모듈의 `stubEntry`로 통일했다 — `isNoise`의 known limit(`<…>` 토큰이 든 산문을 placeholder로 읽음)은 게이트에선 안전한 방향이지만 목록에선 **침묵**이 되어, `<미정>`을 언급한 진짜 질문이 사라졌다. 회귀 잠금장치로 **개수 동치 케이스**를 넣었다: 한 gaps.md에 여섯 형태(정상·filled placeholder·순수 stub·realize된 continuation·하위 불릿·accepted)를 넣고 validate의 개수와 목록의 개수를 **서로** 비교한다(빈 문자열 공허 가드 포함) — 어느 쪽으로 갈라져도 빨개진다.

**같은 클래스 2건 + follow-up 6건.** ① 상태 태그 없는 질문·`[<status>]`+실내용 질문이 조용히 사라지던 것(같은 prefix 오류) → 표면화 ② 충돌 줄에 각 측 **source** 추가(스킬 규칙이 요구하는 "양쪽과 출처") ③ `questions.enum.status`를 validate의 SCH_KEYS에 등재(키를 지워도 통과하던 선언-미독 클래스) ④ Human queue를 **정말로 한 번만** 순회(‘one walk’ 주장이 두 컬렉터의 재독을 덮고 있었다 — 측정 안 한 문구) ⑤ 읽기 실패를 미종결 주석으로 오진하던 것 분리 + 읽기 불가 truth 명명 ⑥ METHODOLOGY의 다섯 범주 누락·IMPROVEMENT_PLAN 현행 표기·§9↔§11 화해 문장(§9 본문에 없어 따로 읽으면 모순이었다)·릴리스 증거의 Node 버전(release job의 v22가 아니라 게이트가 돈 18을 찍도록 setup-node 고정).

**콜드 리뷰가 잡은 재도입 1건(critical) — 같은 결함이 도메인 문으로 다시 들어왔다.** 목록 리더를 바이트 도메인으로 옮기면서 섹션 이름은 **utf8 스키마 맵**에서 읽어, `gaps.sections: 미해결|수용` 같은 비ASCII 설정에서 제목이 매치되지 않아 다시 "nothing is waiting"이 나왔다(실측; ASCII 개명은 정상). 한국어 우선 제품에서 정상 경로다. 스키마를 latin1로도 읽어 파일과 도메인을 맞췄고(`gaps.enum.kind`·`questions.enum.status` 동일), **비ASCII 섹션명 arm을 개수 동치 케이스에 추가**했다. 같은 리뷰의 should-fix 3건도 수정: 경로 라벨을 항목 바이트와 함께 latin1로 인코딩해 `산출물/`이 경로가 아닌 바이트로 깨지던 것(라벨=텍스트·항목=바이트 분리), 등록부 문법 오류 뒤가 조용히 잘리던 것(경고 추가), 질문 stub 판정 무커버리지(케이스 추가). 신규 케이스 **11**(451→462) — 전부 red-first 또는 **변이 kill**로 확인(도메인 되돌림·인코더 합침·경고 제거·isNoise 복귀 각각에서 정확히 빨개진다). *(.10 정정: 이 절은 처음에 10이라 적었다.)*

**바이트 도메인 전환의 함정 하나는 기존 케이스가 잡았다.** `- (없음)` 빈 큐 관용구가 UTF-8 리터럴 정규식이라 latin1 바이트와 매치되지 않아, 빈 큐가 "태그 없는 항목 1건"으로 보고됐다(`acct_status_empty_queue_idiom`이 red). `U()`로 바이트 철자를 쓴다 — 무의미-방지 가드가 값을 한 것.

**Known issues(이 릴리스가 새로 남기는 것만 — 저장소 전체 미결은 §11 v0.6 후보와 이전 절들에 있다).** ① 읽기 불가 `verify.md`에 대해 plain `status`는 여전히 `human queue: 0`(`--open`은 경고) — status의 출력 계약 변경이라 이번 범위 밖. ② questions.md의 들여쓴 `- [open]`은 컬럼0 항목 문법에 따라 목록에 오르지 않는다(.8에서 이어짐). ③ 중복된 `# Open` 아래에서는 validate가 차단만 하고 세지 않아 목록이 더 많이 보인다(과다 보고, 안전 방향).

## 2026-08-06.8

**v0.5.5 — 핸드오프 규칙과 그 기계적 소스.** 실사용 지적에서 출발한 마이너 릴리스: 확인할 항목이나 충돌이 남았는데 마지막 어시스턴트 메시지가 "파일을 확인하세요"로 끝났다 (2026-08-06 사용자 룰링: "파일을 안 열어봐도 어떤 부분이 문제인지 메시지로 명시"). 두 부분이다.

**규칙: Surface, don't point.** run이 사용자 대기 항목 — 미해결 충돌 · 열린 질문 · Human-queue 항목 · 충실성 위반 · 열린 갭 — 을 남기고 끝나면, 마지막 메시지에 **항목 자체**를 명시한다: 항목당 한 줄(무엇인지 · 이슈 한 줄 · 필요한 결정), 많으면 상세만 압축하고 목록은 절대 줄이지 않는다. 파일 경로는 내용 **뒤의 참조**지 대체가 아니다 — verify의 "정확합니까?" 금지의 핸드오프 판. 8개 run 스킬 전부(init 제외 — 인터뷰가 원래 메시지 안에서 이뤄진다) + METHODOLOGY §7 + WORKFLOW §5에 명문화했고, review의 "Human queue가 곧 사용자가 읽는 것" 문장은 파일-포인터를 정당화할 여지가 있어 "파일은 기록, 메시지가 보고"로 정정했다.

**기계: `status --open`.** 다섯 카테고리의 열린 항목 전문을 한 줄씩 찍는 읽기 전용 모드 — 스킬의 마지막 보고는 이 출력을 답변 언어로 렌더링하지, 기억으로 재작성하지 않는다(census 규율의 핸드오프 적용). 리더는 전부 기존 판정의 재사용이다: Human queue는 status 카운터와 **한 워크 두 렌더링**(같은 컬렉터에서 카운트와 목록이 나와 어긋날 수 없다 — 기존 `status` 출력은 바이트 동일 확인), 충실성 위반은 게이트의 fidBody+isNoise 그대로(sections/kinds 파생은 consecrate 철자를 재사용 — 세 번째 철자를 만들지 않는다), questions/gaps는 gaps CLI의 nocomment+defence 그대로. 리더가 못 보는 것은 침묵 대신 명명한다: 미종결 `<!--`·펜스는 경고 줄이 되고, 경고가 서 있는 동안 nothing-waiting 문장은 보류된다(리더가 정직하게 할 수 없는 주장). questions.md는 validate가 읽지 않는 유일한 장부라 enum 밖 상태(`[Open]`)를 unrecognized로 **목록에 올린다**(hq untagged 규칙의 적용) — enum은 schema `questions.enum.status`에서 읽는다(선언되고 안 읽히던 키). 신규 케이스 14(red-first 13/14 관측 — 14번째 unrecognized-state 케이스는 리뷰 수정과 동시 작성이라 red 관측이 없어, 컬렉터를 죽인 **변이로 물어** 확인: nothing-waiting 오출력에서 정확히 빨개진다) + 전체 437→451 green. golden에 status-open.txt 추가, refresh-golden/골든 케이스에 모드 항목 편입.

**콜드 diff 리뷰(사후) 발견 4건 수정.** ① redirect된 광산에서 위반 라벨이 hq 라벨과 다른 철자를 찍던 것 — rel() 통일 + 죽은 warnComment 제거(모든 review.md는 hqFiles에 이미 있다), ② sections/kinds 파생을 consecrate 철자로(validate=latin1·CLI=utf8 갈림은 기존 known-issue 그대로 — 셋이 아니라 둘), ③ questions enum 하드코딩 3곳 → schema 파생, ④ 빈 `conflict_with`의 대롱거리는 화살표 → `(unrecorded)`. 테스트 보강 2건: 2번째 HQ 섹션 케이스에 **미끼 항목**(런투EOF 리더와 구분), 하위 불릿 케이스 주석 정정(들여쓴 `- [open]`은 카운터 관용대로 목록에 오른다).

**Known issues.** ① ~~--open의 줄들이 utf8 도메인으로 인쇄된다~~ — **.9(v0.5.6)에서 해소**(전 카테고리 latin1 읽기 + Buffer 출력). 당시 이 줄이 해소를 기록하지 않아 미결로 남아 보였다(2026-08-06 전수 점검). ② questions.md의 들여쓴 `- [open]`은 컬럼0 규칙(FORMATS 항목 문법)에 따라 목록에 오르지 않는다 — hq 카운터의 들여쓰기 관용과 장부 간 비대칭이지만, 항목 문법이 우선이고 unrecognized 장치는 컬럼0 줄만 다룬다.

## 2026-08-06.7

**v0.5.4 — 11차 리뷰 후속이자, 리뷰-수정 루프의 종료 라운드.** 이 번들과 함께 **릴리스 기준이 §11에 결정으로 박혔다**: 태그를 막는 결함은 (a) 데이터 파괴 (b) 정상 사용 경로의 오차단/오통과 두 종류뿐이고, 그 밖의 발견은 known-issue로 기록해 다음 릴리스로 간다. 11라운드의 궤적(데이터 파괴 → 동시성 → 정합성 → 병적 입력)이 근거다 — 리뷰는 빈손으로 돌아오지 않으므로, "리뷰 클린 = 태그"는 종료 조건이 없는 루프였다. red-first 4/4(전부 942ccdc 기준).

**펜스 판정 하나를 gaps의 네 리더 전부가 공유한다.** 10차의 수정은 펜스 인식을 **미아 검사 하나에만** 붙였다 — 그래서 코드펜스 안의 가짜 등록부가 validate를 통과했고(제목 계수기·등록부 스캐너는 펜스를 몰라 펜스 속 줄을 세었고, 2칸 들여쓴 closing fence는 가짜 항목의 연속줄로도 읽혔다), 역방향으로 정상 등록부 옆의 펜스 예시가 중복-제목 오차단을 받았다. 이 갈림은 제가 세 번째로 만든 "한 파일 여러 답"이다. 이제 `defence()`가 sections.mjs에 **한 번** 있고 — 10차 상태기의 이동이지 신설이 아니다 — validate의 제목 계수·등록부 스캔·미아 검사와 gaps CLI가 전부 그 결과 텍스트를 읽는다. **opener 줄은 남긴다**: 등록부 절 안에서 열린 펜스는 문법이 못 읽는 줄로 **계속 차단**돼야 하기 때문(fail-closed 유지). 미종결 펜스는 미종결 `<!--`와 같은 차단.

**opener 규칙이 CommonMark대로 좁혀졌다.** backtick opener의 info string에는 backtick이 올 수 없다 — `` ```foo`bar ``는 펜스가 아닌데 펜스로 읽혀, 실제로 보이는 미아 항목이 존재하지 않는 펜스 안으로 숨었다(rc 0 실측; .6의 "fail-closed 확인" 주석은 미종결 변형에만 참이었다 — 해당 문장 정정).

**동일 모드 중복도 usage 오류.** "one mode per invocation"이라 말하고 `--apply --apply`를 허용했다 — 규칙이 문장을 따른다.

**문서 정정 3건.** §11의 9차 행이 "명령 이전·읽기 이전 취득"이라 적어 10차 행과 자기모순이던 것, regress.sh 주석 3건(존재하지 않는 순서 서술 + 이제 다른 커밋을 가리키게 된 "vs v0.5.4" 표기 → SHA로), CHANGELOG .6의 과장 문장.

**Known issues(마지막 콜드 리뷰의 below-bar 발견 — 기준 미달이라 기록만 하고 태그와 함께 나간다).** ① ~~gaps CLI가 defence의 미종결-펜스 플래그를 버린다~~ — **.12(v0.5.9)에서 해소**(v0.5.8은 바로 그 줄을 고치면서 이 항목을 지나쳤다). 원문: completeness off에서 미종결 펜스 뒤 내용이 계수에서 조용히 빠짐(required면 validate가 차단; CLI의 기존 미종결-`<!--` 방향과 동일). ② 등록부 불릿 아래 1~3칸 들여쓴 펜스 예시는 이제 연속줄로 통과한다(942ccdc는 차단) — 펜스-내용은-텍스트 원칙의 적용이고 숨을 수 있는 건 없지만, 등록부 안에서 유일하게 더 관대해진 지점. ③ 주석-펜스 중첩은 nocomment-우선 — **"전 인터리빙 fail-closed"라던 애초 기록은 한 구석에서 틀렸다**(12차 리뷰 실측, 태그 후): 주석 제거가 원문에 없던 opener를 **합성**할 수 있어(`<!-- x -->\`\`\``이 0열 `\`\`\``이 됨) 그 뒤의 실제 미아가 rc 0으로 숨는다. 병적 입력·정상 경로 무영향이라 기준 미달 — v0.6 공유 gaps parser의 재현체로 §11에 기록. ④ validate는 latin1·CLI는 utf8로 읽는 선행 갈림(ASCII 펜스·절 이름엔 무영향). ⑤ shellcheck 스타일-레벨 잔여(§9 릴리스 조건으로 이미 이연). ⑥ held-lock과 복수-모드 오류가 겹치면 잠금 거부(rc 1)가 usage(rc 2)에 선행한다 — 어느 쪽이든 무쓰기 거부(B+ 라운드 콜드 리뷰가 by-design으로 기록).

## 2026-08-06.6

**v0.5.4 — 10차 리뷰(태그 보류) 후속: 재현 결함 2건 · 계약 불일치 2건 · 커버리지 1건.** 전부 실측 재현 → 수정 → red-first 3/3(펜스·단일-모드는 5999989 기준, 키 가드는 **함수 변이** 기준 — HEAD엔 함수가 없어 그 부재 자체가 결함 기록이다).

- **resume 키가 정말로 경로를 담는다.** .5의 "경로 편입"은 `basename`을 해시한 반쪽이었다 — golden/version.txt를 golden/z/로 옮겨도 키가 같아, 케이스가 읽는 고정 경로가 낡았는데 `--resume`이 **아무것도 안 돌리고 430 "passed"를 재생**했다(실측). 이제 저장소-상대 **전체 경로**가 통째로 들어가고, 목록을 만드는 `key_paths`는 **함수 하나**라 키 계산과 가드 케이스가 같은 바이트를 돈다(사본 케이스는 그 자체가 drift). 함수는 KEY 계산보다 **앞**에 정의된다 — 뒤면 호출이 `2>/dev/null` 속으로 사라져 키가 다시 경로-맹이 된다(공허 가드 추가). 가드 케이스는 변이로 문다는 것까지 확인: basename 판으로 되돌리면 "left the key's path half unchanged"로 빨개진다.
- **펜스 판정이 마크다운 규칙의, 이 검사에 필요한 부분을 따른다.** (이 문장에 딸렸던 "info string 속 backtick은 fail-closed" 주석은 **미종결 변형에만 참**이었다 — 닫힌 변형이 fail-open임을 11차가 실측했고, .7이 opener 규칙 자체를 CommonMark대로 고쳐 그 구석을 닫았다.) .5의 토글은 문자·길이·들여쓰기를 안 봐서 **양방향으로** 틀렸다: 4칸 들여쓴 ```은 마크다운에서 펜스가 아닌데 펜스로 읽어 **뒤의 진짜 항목을 삼켰고**(fail-open, rc 0 실측), 4-backtick 펜스를 안의 3-backtick이 닫아 **예시 내용을 오차단**했다. opener의 문자·개수·들여쓰기(≤3)를 기억하고, 같은 문자·그 이상 개수·뒤에 공백뿐일 때만 닫힌다. **미종결 펜스는 차단** — 뒤가 전부 이 검사에 안 보이므로, 미종결 `<!--`와 같은 판정.
- **upgrade 모드는 하나만.** last-wins는 dispatcher의 게이트가 공유할 수 없는 **숨은 규칙**이었다 — 게이트는 "`--apply`가 어디든 있으면"을 보고 명령은 마지막 플래그를 써서, `upgrade --apply --check`가 실제로는 read-only인데 잠금에 거부됐다. 모호한 철자는 usage 오류다(rc 2) — 두 파서가 한 argv에 다른 답을 할 수 없게.
- **"openMine이 무엇을 읽기도 전에 잠근다"는 거짓이었다.** 실제 순서: root 해소용 openMine 한 번 → 잠금 → 각 명령이 잠금 뒤 제 광산을 새로 연다(loadConfig·loadSchema는 호출마다 읽는다 — 확인). 데이터 경합은 없었지만 문장이 코드와 달랐다 — dispatcher 주석과 아래 .5 절 서술을 실제 순서로 정정.
- held-lock 케이스가 **writer 6종 전부**를 돈다 — consecrate·retag가 빠져 있어, 앞으로 잠금-전 읽기가 생기기 가장 쉬운 두 명령을 아무 케이스도 안 보고 있었다.

## 2026-08-06.5

**v0.5.4 — 9차 외부 리뷰 후속: 단일 writer를 계약으로 선언하고 기계로 강제한다.** (미발행 상태의 `.4`를 확장해 **이 번들로 태그한다** — `.4`는 태그된 적이 없다.) 이번 라운드의 지적은 제가 **클래스를 잘못 그었다**는 것이었고, 맞습니다. .4에서 닫은 것은 *"잠금을 쥐는 두 명령 안에서 어떤 판단이 안쪽인가"*였고, *"어떤 명령이 잠금을 쥐는가"*는 열려 있었습니다. red-first 5/5(+판정 불가 2건은 그렇다고 적음).

**철회하는 주장 둘.** ① .4의 "잠금 경계를 **클래스로** 닫았다"는 거짓이었다 — 위와 같이 좁힙니다. ② 9차 회신에서 제가 잃는 것을 "재실행 가능한 파생 상태"라 부른 것은 **증거를 파생물로 분류한 오류**입니다. seal은 "이 바이트가 이 맥락에서 검토됐다"는 증거고 `seal-review` 재실행은 재검토가 아니며, 장부 행은 라운드·기준·다이제스트의 감사 이력이라 `attest` 재실행은 재검증이 아닙니다. 아울러 "잠금의 존재가 결함을 만들었다"도 부정확했습니다 — `retag↔retag`와 `upgrade↔seal-review`는 **잠금 이전부터 있던 데이터 경합**이고, 잠금이 만든 것은 결함이 아니라 잘못된 기대였습니다.

**계약: 광산 하나에 변형 명령 하나.** 모든 쓰기 명령은 자기가 건드릴 파일의 스냅샷을 읽고 통째로 되씁니다. 그래서 두 writer가 한 광산에 붙으면 커밋된 일이 조용히 사라집니다 — 새 seal이 이행의 낡은 버퍼에 덮이고, 성공한 retag가 이웃의 롤백에 지워지고, 검증 행이 착지하는 순간 이미 stale입니다. 이건 지금까지 **선언된 적 없는 전제**였고(WORKFLOW의 "main session에서 실행"은 암시일 뿐 금지가 아니었습니다), 따라서 이번 변경은 문구 정정이 아니라 **지원 범위를 좁히는 제품 결정**입니다. FORMATS·README·WORKFLOW·**전 스킬 9개**에 명시했고, "byte-identical 롤백"과 "자동 격하 없음" 보증이 이 계약 아래서만 성립한다는 것, 그리고 **동시 변형 후의 복구는 명령 재실행이 아니라 재검토·재검증**이라는 것을 함께 적었습니다.

**기계의 몫: 진입 승인 잠금.** dispatcher가 변형 명령에 대해 `.weavedoc/mine.lock`을 **명령 본체가 광산에 대해 어떤 판단을 내리기도 전에** 잡습니다(10차 리뷰 정정: root 해소를 위한 openMine 한 번은 잠금 **앞**입니다 — 잠금이 광산 루트 아래 살아서 루트 없이는 잠글 수 없고, 그 호출의 스냅샷은 root 외에 쓰이지 않으며 각 명령이 잠금 뒤 제 몫을 새로 엽니다) — 그래서 어느 명령도 판단을 재배치할 필요가 없었고, 내부 reindex·validate 호출은 dispatcher를 다시 지나지 않아 **reentrant 설계도 불필요**했습니다. 둘째 writer는 **대기가 아니라 거부**입니다(동시 실행은 느린 게 아니라 미지원이므로, 기다리게 하면 지원한다는 거짓말이 됩니다). 읽기 전용 명령과 쓰기 명령의 읽기 전용 **모드**(`--check`·`--dry-run`·`--dry`)는 게이트를 지나지 않습니다. 잠금 코드는 새로 만들지 않았습니다 — 기존 lock.mjs의 획득 루프에 대기 시간과 문장만 매개변수로 붙였고, 무회수·소유권 마크 규칙은 그대로입니다. **한계도 적었습니다**: 에이전트가 광산 파일을 직접 편집하거나 공유 드라이브의 두 체크아웃이 붙는 경우는 어떤 CLI 잠금도 못 보므로 문서 계약이 그 몫을 집니다. 그리고 **크래시 반경이 넓어집니다** — 잔재 잠금이 이제 모든 쓰기 명령을 막습니다(무회수 정책의 일관된 귀결이고, 거부문이 경로와 삭제 방법을 명명합니다).

**gaps 문법 3축 추가.** ① kind 슬롯의 placeholder 판정이 **접두사 검사**였다 — `- [{kind} real-content]`처럼 템플릿 토큰과 실내용이 브래킷을 나눠 쓰면 소음으로 읽혔다(본문이 있으면 .4가 이미 막았고, 열려 있던 것은 **본문 없이 슬롯만 있는** 형태다). 슬롯 전체를 strip해 남는 게 있으면 kind로 판정한다. 슬롯이 **통째로 한 placeholder 그룹**인 경우(`- [<kind real-content>]`)는 여전히 스텁 — "placeholder를 채워라"가 값 **전체**를 보는 것과 같은 판정. ② **들여쓰기 축**: 항목은 0열에서 열린다. 부모 없는 들여쓴 불릿이 accepted 결정으로 통과하던 것(rc 0)과 정상 항목 아래 sub-bullet이 새 항목으로 오차단되던 것이 함께 닫혔다. ③ **등록부 밖의 항목**: 제3 절이나 첫 제목 위에 놓인 gap은 아무도 세지 않으면서 기록된 gap처럼 보였다(rc 0) — 이제 명명·차단(제3 절의 **산문**은 자유).

**P2 잔여 둘.** Human queue의 자체 walker에도 제목 깊이 상한 6 적용(.4가 sectionAll에만 넣어 status·validate가 다시 갈렸다). `--resume` 키에 **파일 경로** 편입 — 모든 해시를 `awk '{print $1}'`로 흘려 이름을 버렸기 때문에, 정렬 순서를 보존하는 rename이 키를 그대로 두고 사라진 파일에 대한 과거 성공을 재사용시켰다(실측 확인).

**커밋 전 실행-기반 콜드 리뷰: CRITICAL 0** — 게이트를 빠져나간 writer 없음(29개 명령/플래그 형태 전수), 정상 종료 26경로 전부 잠금 잔재 0, mine→ledger 순서 고정이라 교착 불가, 8프로세스 × 400ms 임계구역에서 **상호 배제 실측**, 드라이버는 여전히 dispatcher를 우회해 장부 잠금만 잡아 기존 경쟁 케이스 6건의 의미가 보존됨. real 6건 중 **내 것 5건 수정**:

- **내가 방금 만든 갈림**: validate가 "항목은 0열"로 옮겨갔는데 `weavedoc gaps`의 계수기는 안 옮겨가, sub-bullet이 CLI에선 accepted 2건·validate에선 연속줄이 됐다. 한 라운드 전에 절 이름으로 닫은 그 갈림을 문법 축에서 다시 연 것 — 계수기도 0열 규칙으로.
- **태그되지 않을 버전 라벨**: FORMATS를 비롯해 코드 주석까지 `v0.5.5`라 적었는데 이 번들은 **v0.5.4**로 태그된다(그 태그는 게이트가 거부한다). 11곳 전량 정정.
- **미아 검사가 거짓 문장을 냈다**: 모든 제목을 새 절로 읽어 `## 하위 제목` 아래 항목을 "등록부 밖"이라 불렀다 — 그 파일은 멀쩡했다(차단은 등록부 문법의 진짜 이유로 남는다). `sectionAll`과 **같은 중첩 모델**로, 코드펜스 안의 예시 불릿도 건너뛴다.
- **약속한 P2 하나를 빠뜨렸다**: §11 750행이 여전히 실패하는 `rmdir` 절차를 지시하고 있었다(메시지와 케이스는 이미 반증한다).
- **"거부지 대기가 아니다"를 아무 케이스도 물지 않았다**: 대기로 바꿔도 스위트가 초록이었다(같은 문장으로 타임아웃하므로). 경과 시간 단언을 넣어 제품 문장이 검사 가능해졌다.
- 그리고 **출하 템플릿이 자기 게이트에 걸렸다**(선행 결함): Accepted 예시 줄의 `scope:`·`recheck:`·`as-of:` 라벨이 중괄호 **밖**이라 strip을 통과해, 갓 초기화한 gaps.md가 `required`에서 차단됐다 — "순수 스텁은 green"이라는 코드 주석이 **손으로 쓴 대역**으로만 검증됐던 탓. 라벨을 중괄호 안으로 넣고, **출하 아티팩트 자체**를 검사하는 케이스를 세웠다.

**남긴 선행 결함 둘(기록, v0.6)**: `status`↔`validate`가 깊이 3~6의 `Human queue`에서 여전히 갈린다(필수-절 리더가 `##`까지만 본다) · `attest`의 `Verified units` 정규식은 상한도 공백 요구도 없어 `#Verified units`에 미러를 쓴다.

## 2026-08-06.4

**v0.5.4 첫 컷 — 8차 외부 리뷰(발행된 v0.5.3 검토) 후속. P1 4건 + P2 5건.** 이번엔 **사례가 아니라 클래스**를 닫는다: 앞선 세 라운드가 같은 세 표면(잠금 경계·gaps 문법·태그 게이트)을 한 칸씩 좁혀왔고, 매번 리뷰가 다음 칸을 가져왔다. 그래서 **새 기계는 하나도 만들지 않았다** — 옮기고, 내가 만든 중복을 지우고, 조건 하나씩 달았다. 검사는 전부 하네스에만 산다. red-first 8/8(전부 v0.5.3 런타임 기준).

**P1-1: `--apply`는 광산을 보기 전에 잠금부터 잡는다.** .3이 재스캔을 잠금 안으로 옮겼지만 **schema-2 조기 종료와 빈-plan 종료는 밖에 남아** 있었다 — 실측: 승자의 **트랜잭션 중간** schema 2를 읽은 두 번째 apply가 잠금을 **0초도 기다리지 않고** "nothing to do" rc 0을 찍었고, 승자는 곧 롤백했다(일어나지 않은 이행에 대한 성공 보고). 이제 preflight가 **함수 하나**이고 호출은 **한 번**이다 — 버전 행렬·이미-이행 종료·장부 void·scan 전부 그 안, `--apply`는 그것을 잠금 아래서 부른다. .3의 이중 철자는 삭제됐다(파일은 606→603줄, +53/−56 — 요점은 줄 수가 아니라 **한 판단에 한 철자**다). `--check`/`--dry-run`은 여전히 락 없이 — 쓰지 않는 명령이 이행 뒤에 줄 설 이유가 없다.

**잠금-우선이 바꾸는 거부는 하나가 아니라 여섯이다(콜드 리뷰가 내 서술이 좁았다고 지적 — 실측표로 정정).** 잠금이 쥐어져 있으면 **이미-이행·잘못된 버전·미래 버전·읽을 수 없는 장부·id 없는 장부** 다섯 가지 모두 이제 "즉답 rc 0/1/2"가 아니라 **경계를 기다린 뒤 잠금 거부(rc 1)**다 — 그게 이 수정의 요지다(잠금 아래서 읽지 않은 것은 판단 근거가 될 수 없다). 여섯째는 **경쟁이 전혀 없는 경우**라 별도로 고쳤다: truths/가 없는 광산에서 mkdir이 ENOENT로 실패해, 사용자가 만든 적 없는 잠금 이야기를 rc 1로 했다(불용 광산에 대한 다른 모든 거부는 rc 2). **디렉터리는 잠금 앞에서 검사한다** — attest가 같은 이유로 이미 두던 예외이고, 잠금의 경로 자체에 대한 것이지 광산 내용에 대한 판단이 아니다.

**P1-2: attest의 다이제스트도 잠금 안에서 뜬다.** id 해소·존재·툼스톤·다이제스트가 **잠금 앞**이라, "이 바이트가 무엇인가"와 "이 행이 그것을 검증했다고 말한다" 사이에 최대 5초의 대기가 있었다 — 실측: 대기 중 보유자가 바꾼 truth가 **없어진 바이트에 대해 verified로 기록**되고(attest rc 0), 행이 착지하는 순간 scope가 stale이라 불렀다. 다이제스트는 **시점에 대한 주장**이라 그것을 지키는 구역 밖에서 뜨면 안 된다. 이제 인자 문법(verdict·round·standard)만 밖에 남는다 — 명령줄에 대한 판단이라 낡을 수 없다.

**클래스 가드 2건(계측 없이 행동으로).** 이미 이행된 광산에서 `--apply`는, 잠금 밖 판단이 하나라도 있으면 **즉답**하고 없으면 **경계를 기다린 뒤 거부**한다. attest도 같다 — 없는 id는 밖에서 해소하면 즉시 실패, 안에서 해소하면 잠금 거부. **경과 시간이 증거**라, 다음에 어떤 판단이 밖으로 나가든 이 두 케이스가 잡는다(오늘의 둘만이 아니라).

**P1-3: kind 브래킷은 닫혀야 한다.** `- [{kind}`·`- [<kind>`가 placeholder 분기에 닿았고, 거기서 strip()이 열린 괄호를 템플릿 단어째 지워 ''를 만들어 **소음으로 읽혔다**(실측 rc 0). 여는 괄호에 짝이 없으면 kind도 placeholder도 산문도 아닌 **malformed**다. 그리고 이 함수의 **진리표 전체**(여는 형태 × 폐합 × 본문 × 연속줄 13칸)를 케이스로 고정했다 — 앞선 세 라운드가 이 표의 한 칸씩이었다.

**P1-4: 최상단 절은 릴리스를 정확히 하나 선언한다.** "앵커된 클레임이 하나라도 맞으면"이라, 진짜 클레임 옆에 과거 태그 줄을 하나 밀어 넣으면 **옛 태그가 되살아났다**(실측: v0.5.3 트리에서 v0.5.1 통과). 이제 클레임을 **전부 추출해 개수 1 + 태그 일치**를 요구한다(둘이면 양쪽 다 거부).

**P2 5건.** ① **잠금 거부 문구가 거짓말을 하고 있었다** — nonce를 넣으면서 크래시 락 안에 owner 파일이 남게 됐는데 안내는 여전히 "remove the lock"(=rmdir)이었고, 실제 크래시 락에서 그 명령은 ENOTEMPTY로 실패한다. 문구를 "경로와 그 내용물을 지우라"로 고치고, **케이스의 픽스처를 실제 크래시 모양(owner 포함)으로** 바꿨다 — 픽스처가 현실보다 순했던 게 이 갈림이 안 보인 이유다. ② dead ledger에서 superseded 줄 억제(무효 선언 옆에서 승자를 "history"라 부르던 것). ③ **제목 깊이 상한을 두 리더가 공유** — `sectionAll`은 `#` 몇 개든 읽고 `countHeadings`는 6에서 멈춰, `####### Accepted`가 validate엔 malformed·gaps CLI엔 accepted 1건이었다(마크다운이 엄격한 쪽 편이라 상한을 sectionAll로 옮겼다). **이 상한은 `sectionAll`의 전 소비자에 닿는다**(콜드 리뷰 실측): 7#짜리 `Verified units`는 scope에서 legacy-unbound→unverified, coverage `legacy` 절은 census에서 면제 소실, upgrade는 그 유닛의 legacy 행을 주조하지 않는다 — 전부 fail-closed. **예외 하나는 축소 방향**이라 적어 둔다: 7#짜리 `Human queue`를 status가 이제 0으로 읽는다(validate가 그 파일을 차단하지는 않는다). 7# 제목을 쓰는 픽스처·템플릿·실광산은 없고(전수 grep 0), 마크다운에서 7#는 제목이 아니다. ④ IMPROVEMENT_PLAN 머리의 낡은 HEAD 참조 정정. ⑤ **릴리스 증거 블록** — tag·bundle·schema·fingerprint·node·manifest sha256을 잡 로그와 **릴리스 노트 양쪽에** 남긴다(만료되는 로그에만 있던 것). 각 필드에 **무의미-방지 가드**를 달았다: `| tee`가 상태를 삼키고 실패한 치환은 빈 값이 되므로, 빈 필드가 하나라도 있으면 발행을 거부한다(콜드 리뷰 — "자기 공허가 성공과 똑같이 보이는 검사"의 그 클래스다).

**남긴 경계 둘(수정 아님, 기록).** `weavedoc gaps`는 placeholder로 여는 불릿을 닫혔든 아니든 accepted 계수에서 뺀다 — validate가 미폐합을 차단하므로 방향은 안전하나, 같은 "한 파일 두 답" 가족의 잔여다. attest는 아무것도 쓰지 않는 거부(없는 id·툼스톤)에서도 잠금을 잡았다 놓는다 — 해소가 잠금 안으로 들어간 결과이고, 그 창에서 죽으면 쓸 의도가 없던 명령의 잠금이 남는다.

## 2026-08-06.3

**v0.5.3 — 7차 외부 리뷰(발행된 v0.5.2 검토) 후속: P1 3건과 저우선 6건.** 태그 v0.5.2는 유지됐고(재현된 어느 것도 데이터를 파괴하지 않는다), 이 번들이 후속이다. 전 항목 실측 재현 → 수정 → red-first 6/6 — 4건은 v0.5.2 HEAD 기준, 실교차 케이스는 첫 컷 3041881 기준("the refused apply left the mine migrated"), 버전-flip 케이스는 콜드 리뷰 수정분이라 draft 기준.

**P1-1: continuation이 placeholder를 실재화하면 kind가 판정받는다.** 소음으로 보류된 `- [{kind}] …` 불릿을 실제 내용의 연속줄이 실재화할 때, 계수만 하고 아무것도 판정하지 않았다(실측: validate rc 0 + gaps CLI "records 0" — .2가 닫은 불릿-자체-본문 형태의 연속줄 판). 브래킷 단어가 소음 플래그와 함께 이동해, 실재화 순간 다른 모든 kind와 같은 어휘 규칙으로 차단된다. 순수 스텁(연속줄까지 소음)은 여전히 green.

**P1-2: `--apply`의 preflight가 잠금 아래서 재실행된다.** 계획 계산이 잠금 앞이라, 동시 apply 둘이 같은 v1 계획을 세우고 진 쪽이 **이행 끝난 광산에 낡은 계획을 재적용**했다(실측: 둘 다 rc 0 "applied 4 item(s)", 백업 2개 — 두 번째는 v2 파일을 담고 v1 복구점을 주장하는 MANIFEST). 잠금 취득 후 캐시를 비우고 **config 스냅샷을 재구성**해(열림-시점 파싱이라 안 비우면 재스캔도 낡은 바이트를 읽는다) 버전 행렬·장부-void·scanUpgrade를 전부 다시 돌린다 — 진 쪽은 "nothing to do" rc 0. 드라이버의 `--slow-write` 시임이 이 경쟁을 결정적 케이스로 만들었고, 장부-void 거부문은 헬퍼 하나로 합쳐 두 철자가 생기지 않게 했다.

**P1-3: 태그 클레임은 최상단 절만 인정된다.** 과거 클레임 줄은 영구히 남으므로 whole-file grep은 **옛 태그를 엉뚱한 HEAD에 재지정해도 통과**시켰다(실측: v0.5.2 트리에서 v0.5.1 술어 통과). 이제 최상단 `## <번들>` 절 안에서 행 시작 `**vX.Y.Z — `만 — 옛 태그의 정당한 재실행은 제 커밋을 체크아웃하고 그 트리의 최상단이 그 버전을 주장하므로 여전히 통과한다.

**커밋 전 실행-기반 콜드 리뷰(이 패치 자체): CRITICAL 0.** nonce 기계의 전 경로(성공 무잔재·kill -9 잔재의 마크된 락 영구 거부·빈/타인 락 불가침·거부자의 보유자-락 불가침·한 프로세스 다회 순환·**마크 쓰기 실패의 후퇴까지 실증** — umask로 mkdir만 성공시키자 EACCES를 명명하며 제 mkdir을 되물림), 동시-apply와 실교차 케이스 Windows 2회 무flake, 게이트 바이트-일치 에뮬레이션(v0.5.30까지 거부·최상단 절의 문장-중간 언급 불인정), oddVerdicts 3단어+CRLF+CP949의 od 바이트가 양 플랫폼 동일, KEY 3파일 1바이트 반응, red-first 문구 전건 바이트-일치. **real 1건은 반영**: 잠금-내 재실행이 "전체 preflight"라는 주장과 달리 **닫힌 버전-행렬을 건너뛰었다** — 대기 중 version: 3으로 바뀐 광산에 스테이징 apply가 돌고 post-validate 롤백이 뒤늦게 잡았다(데이터 무손실이나 "읽을 수 없는 포맷은 건드리지 않는다"가 이미 건드린 뒤). 행렬을 헬퍼로 추출해 잠금 아래서도 돌린다 — rc 2, 거부 문장, 쓰기 0(red: "the migration ran and rolled back instead of refusing up front"). nit로 기록만 한 경계 1: release의 read→unlink 사이 syscall-폭 TOCTOU — 이중 인간-오류 전제가 마이크로초로 압축된 것뿐이라 기계 추가 없이 기록(닫으려면 rename-후-제거).

**저우선 6건.** ① **잠금 소유권 마크** — 살아있는 락을 사람이 지시문을 어기고 지운 뒤 새 writer가 잡으면, 이전 보유자의 release가 **새 보유자의 락을 지웠다**(red 실측: FOREIGN-REMOVED). mkdir 직후 nonce를 써 두고 release는 마크가 일치할 때만 지운다 — **회수 채널이 아니다**: 잔여 락은 마크가 있든 남의 것이든 비어 있든 전원을 거부하고 사람이 지운다. ② 대기의 시계를 `performance.now()`로 — 벽시계 역행이 유한 대기를 늘릴 수 없다. ③ oddVerdicts가 id별 **전체** 단어를 담는다 — 첫 단어만 담아 validate는 행마다 전부, scope는 하나만 보이던 계수 축의 두-리더 갈림('·' 병기). ④ `--resume` KEY에 doccheck가 읽는 문서 3종(README·CHANGELOG·FORMATS.md). ⑤ **"교차 구성 불가" 주석은 거짓이었다** — pristine 픽스처가 canonical id의 v1 광산이라 attest가 그대로 돈다(rc 0 실측; mkv1의 개명된 광산만 보고 일반화한 내 오류). 주석을 정정하고 실교차를 상주 회귀로: 공격 attest가 잠금을 쥔 동안 upgrade는 한 바이트도 안 쓰고 거부, 광산은 v1 유지, 보유자 퇴장 후 같은 apply가 정상 이행. ⑥ §11 첫 컷 행(시효 회수 선택)에 대체 포인터 — 결정 로그로는 각자 참이나 현행-상태로 오독되던 충돌.

## 2026-08-06.2

**v0.5.2 — 6차 외부 리뷰(아래 .1 번들의 커밋 3041881 검토) 후속: 잠금의 P0 2건을 닫는다. 태그는 이 번들에 온다.** 전 항목 실측 재현 → 수정 → red-first 8/8 — pre-fix 런타임이 HEAD 그대로라 각 케이스가 그 결함의 문구로 죽는 것을 컨테이너에서 확인했다("A's committed row did not survive — the live lock was stolen" 등).

**P0-1: 자동 회수 제거 — 잠금은 사람이 지우기 전엔 잠금이다.** 첫 컷의 10초 시효 회수가 **살아있는 보유자에게서 잠금을 훔쳤다**(실측: 13s 보유 × 10.6s 진입 — 이웃 attest rc 0, 이어 원 보유자의 롤백이 이웃의 커밋된 행을 잘랐고, 신규 장부에선 unlink가 rc-0 행째 파일을 지웠으며 post-validate는 rc 0). 어떤 age 임계값도 시체와 SIGSTOP·절전 노트북·느린 디스크를 구분하지 못한다 — 구분하려면 하트비트가 필요하고 이 CLI에는 없다. 그래서 회수 분기 전체가 사라졌다: 잔여 잠금 앞에서 모든 writer는 **유한 대기 후 경로를 명명하며 거부**하고("will NEVER be reclaimed automatically … remove the lock yourself"), 크래시 뒤 수동 rmdir 한 번이 정직한 비용이다. 훔칠 수 없으니 소유권 토큰도 불필요해졌고(.1이 기록한 stat→rmdir TOCTOU 경계도 그 분기와 함께 소멸), 락 이름을 쓴 파일·내용물 있는 디렉터리 — 첫 컷의 무한-스핀 형태들 — 는 이제 그냥 "쥐어진 잠금"이다: mkdir가 양쪽 다 EEXIST(실측)라 같은 유한 거부로 나간다.

**P0-2: 모든 장부 writer가 한 잠금을 쓴다 — lock.mjs.** `upgrade --apply`는 장부에서 계획을 읽고 6단계에서 **통째로 다시 쓰는** writer인데 잠금 프로토콜을 몰랐다. 실측: 나이 0초의 **살아있는** 락을 심어도 rc 0·장부 기록·락 언급 0 — 그 창에서 attest의 created-here 롤백이 upgrade가 방금 주조한 legacy 행째 파일을 unlink하고, upgrade는 이미 성공을 보고한 뒤다(6차 리뷰의 실측과 동일 결말: `upgrade_rc=0 · ledger=MISSING · post-validate rc 0`). 잠금이 attest 전용 함수에서 **공용 모듈**로 나왔고, --apply는 트랜잭션 전체(백업→rename→reindex→장부 주조→검증→커밋/롤백)를 그 잠금 아래서 돈다. attest↔upgrade의 완전 교차 케이스는 일관된 광산 위에서 구성 불가라(v1 광산은 attest가 rc 2로 거부하고, 이행이 끝난 광산엔 upgrade가 쓸 것이 없다) 프로토콜을 쌍별로 고정했다 — upgrade는 쥐어진 락 앞에서 바이트 하나 안 쓰고 거부(트리 해시 동일 단언), attest는 기존 경쟁 케이스들.

**P1.** ① **`gaps.sections`의 값을 validate가 읽는다.** 첫 컷은 키를 로스터에 편입만 했다 — 삭제는 잡되 값은 안 읽는, "닫았다"고 주장한 바로 그 클래스의 잔여(실측: Pending|Waived 스키마에서 `# Open`이 **통과**하고 `# Pending`이 **차단**되는 정확한 역전). 절 이름과 메시지 전부 스키마 유래가 됐고, 값이 두 멤버가 아니면 SCHEMA-UNREADABLE. ② **이중 kind 차단** — 첫 브래킷만 판정해 `- [declared] [reference] …`가 rc 0이었다(실측). 두 번째 브래킷이 **kind 단어일 때만** 차단한다: `- [declared] [계약서 3조] …`의 브래킷 인용문은 본문이다. ③ release 게이트 둘: 정규식이 leading zero를 금지하고(`v01.2.3`이 통과했었다 — SemVer 위반), **태그는 CHANGELOG의 `**vX.Y.Z — ` 클레임 줄에 존재해야 발행된다**(`v9.9.9`가 현 번들을 발행하던 구조; 기존 기록에 대한 단언이라 제2의 진실원이 아니다).

**커밋 전 실행-기반 콜드 리뷰(이 패치 자체): CRITICAL 0 — 두 P0가 전 공격 형태에서 유지.** kill -9 잔재는 나이와 무관하게 영구 거부(수동 rmdir 후 같은 attest가 성공), **거부당한 writer는 보유자의 락을 건드리지 않는다**(거부 직후 락 잔존·보유자 정상 완주 실측), 동시 대기자 둘 다 정결 거부, upgrade는 성공·롤백 양 경로 모두 락 잔존 0에 `--check`/`--dry-run`은 락과 무관(읽기 전용), 스키마로 이름을 바꾼 장부에서도 같은 락, Windows 슬로우-홀더 2회 무flake, KEY는 golden·templates·doccheck.sh의 1바이트 편집에 각각 반응, red-first 표시 문구 8/8 재검증. real 1 + nit 3은 전부 반영:

- **real: placeholder 소음 가지가 kind 검사 전체를 우회했다.** `- [<kind>] [declared] x — r`이 무진단 rc 0(실측) — 소음 판정이 kind 분기보다 먼저 서서, 진짜 본문을 실은 placeholder-kind 불릿이 어휘 검사도 이중-kind 검사도 없이 Accepted의 "결정"이 됐다. 본문이 실재하면 그 불릿은 엔트리다: kind `[<kind>]`가 어휘 위반으로 명명·차단된다. 순수 스텁(본문까지 placeholder)은 그대로 소음이라 초기화 직후의 gaps.md는 여전히 green. .1이 경계로 기록한 remainder-decides의 남은 형태가 이것으로 닫혔고, validate-vs-CLI의 엔트리 계수 갈림도 이 형태가 오류가 되며 함께 소멸했다.
- nit: `gaps.sections: Open|Open`(동일 두 멤버)이 유효한 로스터로 통과 — 열림과 수용을 구분 못 하는 로스터라 한 절짜리 파일이 완전한 등록부로 읽힌다 → **DISTINCT 요구**, SCHEMA-UNREADABLE.
- nit: scope의 headless 문구가 찢긴 주석을 "row(s)"라 불렀다 → "line(s) … torn comment line"로 정직화.

**저우선 6건.** 찢긴 최종 **주석** 줄이 양쪽 리더에서 무언급이던 것(실측 validate rc 0·scope rc 0) → validate가 명명하고 파서는 파일-수준 손상으로 계수(주석은 증거가 될 수 없지만 찢긴 쓰기는 찢긴 쓰기고, 두 리더는 같은 답을 해야 한다); `weavedoc gaps`의 'Accepted' 하드코딩 + h1/h2 한정 → 스키마 절 이름 + any-level(validate 계수기와 같은 관용 — `### Accepted`를 validate만 세고 CLI는 "records 0"이라 찍던 갈림 봉합); scope의 장부 **4회 재파싱 → 인덱스 1회에서 전 뷰 파생**(동시 append가 한 명령 안에 두 세대를 섞을 창 제거; 몸통이 재읽기뿐이던 ledgerRowsBadstruct·ledgerQuarantined 은퇴); `--resume` 키에 **케이스가 소비하는 전부** 편입 — tests/*.sh·*.mjs(doccheck.sh·ctlscan.mjs는 케이스가 실행한다)·golden(케이스가 비교한다)·.weavedoc/templates(pristine이 복사한다); ps-smoke에 실명령 1개(빈 디렉터리 validate가 `CFG-PATH-MISSING`을 명명하며 거부하는지 — 프로세스 기동이 아니라 검사 실행의 증거); IMPROVEMENT_PLAN 상태줄 현행화. manifest 44→45(lock.mjs).

## 2026-08-06.1

**v0.5.2(첫 컷 — 6차 리뷰가 태그 전에 잡아세웠고, 태그는 .2로 갔다) — v0.5.1 외부 리뷰 후속. 동시성 P0 2건과 진단·문법 P1들.** 전 항목 실측 → 수정 → red-first(12/12, 각각 정확히 그 결함의 문구로 — 콜드 리뷰 수정분 2건은 커밋 전 draft 런타임을 기준으로 red).

**커밋 전 실행-기반 콜드 리뷰가 이 패치 자체에서 CRITICAL 1건 + real 1건 + nit 3건을 찾았고, 전부 반영했다** (P0 메커니즘 자체는 전 공격 형태에서 유지 — 겹친 실제 attest 둘 rc 0·행 2개·락 0, kill -9 잔재는 5s 거부 후 시효 회수, 보유 중 validate/scope/census/status 무간섭, Windows 락 케이스 2회 반복 무flake):

- **CRITICAL: 지울 수 없는 시효 락이 attest를 핫루프로 영구 정지시켰다.** 회수 분기의 `continue`가 경계 검사와 sleep을 건너뛰어 — 락 이름을 쓴 파일(ENOTDIR)이나 내용물 있는 디렉터리(ENOTEMPTY)처럼 rmdir이 영영 실패하는 물체 앞에서 100% CPU 무한 스핀(양 플랫폼 timeout 실측 rc 124). "대기는 유한하다"는 자기 주석의 반증이었다. 이제 **모든 반복이 예외 없이 경계 검사와 sleep을 지나고**, 지울 수 없는 시효 락은 경로와 errno를 명명하며 즉시 거부한다("delete it by hand"). 수정 중 실측 하나 더: Windows의 rmdir은 파일에 대해 **파일이 그대로인데 ENOENT를 답한다** — 그래서 회수 성공조차 `continue`하지 않는다(그 형태는 유한 5s 대기로 나간다).
- **real: non-EEXIST mkdir 실패가 남의 이야기를 했다.** truths/가 쓰기 불가면 acquireLock이 즉시 false였고, 호출부는 "다른 attest가 잠금을 쥐고 5s 내에 놓지 않았다"를 인쇄했다 — 존재하지 않는 락, 경과 0초. pre-fix 런타임은 같은 광산에서 진실("cannot create the ledger (EACCES)")을 말했으니 진실성 회귀였다. 거부가 자기 문장을 갖는다.
- nit: **superseded 줄이 superseded 아닌 행에도 발화** — 격리된 id의 최신 오타 행(승자가 없는데 "winner still stands"), headless 행의 빈 id 매달림. 유효한 승자가 있는 id만 history다.
- nit: **SemVer 게이트의 case-glob이 `v0.5.2yolo`·`v1x.2y.3z`를 통과** — 앵커드 정규식으로.
- nit: 아래 P0-2의 pre-fix red 인용이 러너가 표시하지 않는 중간 단언 문구였다(`bad()`는 마지막 실패 단언으로 RESULT를 덮는다) — 표시되는 문구로 정정. red 사실 자체는 콜드 리뷰가 10/10으로 재확인.
- **수정 케이스 작성이 추가로 잡은 P1: 6열 빈-id 행이 headless를 우회해 `''` 승자가 됐다.** headless 검사가 구조-실패 경로에만 있어, 여섯 열이 멀쩡하고 첫 열만 빈 행은 rowOk(f[0]을 아예 보지 않는다)를 지나 **아무의 것도 아닌 "승자"**로 계수되고 빈 id를 매단 채 표시됐다 — 한 화면 위에 적힌 무효화 계약("id 없는 행은 누구의 최신 verdict였을지 모른다")의 위반이고, v0.5.1 출하분에도 있던 구멍(실측: 그 행이 `[LEDGER-VERDICT]:  (typo)`로 인쇄되고 사이드카는 멀쩡히 계수). 이제 **귀속 검사가 구조 검사에 선행한다** — 열이 몇 개 살아남았든 id가 없으면 headless다.

**인정한 경계 2건**(수정 아님, 기록): ① 시효 회수의 stat→rmdir 사이 TOCTOU — 신선한 락을 회수할 수 있는 sub-ms 창. 발동엔 ≥10s 시효 + 회수자 둘 + 그 틈새의 완전한 재획득이 겹쳐야 하고, rmdir엔 정체성 검사가 없으며, 정체성을 넣으면(락 안 토큰 파일) rmdir-회수 자체와 충돌한다. 도달 가능한 인터리빙은 전부 실측 무해(동시 대기자 둘 × 2회: 양쪽 rc 0, 행 보존, 락 잔존 0). ② `- [<kind>]` 리터럴 플레이스홀더 + 실제 본문은 통과 — remainder-decides 판정(v0.3.x)의 소음 가지가 여는 형태로, 이번에 닫은 3종 옆에 남는다.

**P0-1: attest가 잠금 아래 돈다.** v0.5.1의 truncate-back은 **보상 쓰기**였고, 상호 배제 없는 보상 쓰기는 이웃의 성공을 지운다 — 시임으로 결정적으로 재현: A가 행을 붙이고 rc 0을 보고한 그 창에서, 실패한 B의 롤백이 **A의 행을 잘라냈다**(TSV는 멀쩡해서 validate도 몰랐다). 신규 장부에서는 B의 unlink가 **A의 커밋된 행째로 파일을 지웠다**. 이제 생성→꼬리검사→append→복구→미러 전체가 **하나의 임계구역**이다(장부 옆 디렉터리 락 — mkdir는 어디서나 원자적 — · 시효 초과 잠금은 회수 · 대기는 유한하고 초과 시 명시 거부). 경쟁 케이스 2건이 시임의 sleep으로 **결정적으로** 고정됐고(pre-fix red: "A's committed row did not survive"), 시효 회수 케이스는 `touch -d`로 나이를 만든다.

**P0-2: upgrade 백업이 항상 새 디렉터리다.** 날짜+PID 이름을 `mkdirSync(recursive)`가 기존 디렉터리째 받았고, 그 순간 `bkup()`의 "이번 런에 이미 찍음" 중복 제거가 **낡은 파일을 이번 런의 스냅샷으로 오인** — 진짜 스냅샷을 건너뛰고, 롤백이 **낡은 바이트를 복원**하며 "byte-identical"을 인쇄하고, 기존 복구점을 지웠다(PID는 컨테이너에서 재활용된다). `mkdtempSync`는 존재하는 경로를 반환할 수 없다 — 좁히는 게 아니라 클래스를 제거. 드라이버의 `--collide-bak`이 자기 PID 경로에 미끼를 심어 red-first로 증명(pre-fix 표시: "the planted bait dir is gone entirely" — 미끼 디렉터리를 이번 런의 백업으로 소비한 뒤 "검증된" 롤백의 뒷정리가 지워, 유일한 복구점까지 가져간다).

**P1들.** ① upgrade의 5단계 재생성 rc가 트랜잭션에 편입 — 무시하던 것이 이제 롤백을 발동한다(validate는 index의 id 존재만 보고 라벨 신선도는 못 봐서, 낡은 뷰가 "validate clean"으로 커밋됐었다). ② **대체된 unknown verdict를 파서가 담고 scope가 명명** — validate가 차단하는 바로 그 행이 장부를 서술하는 명령에서는 보이지 않았다. winner는 그대로 이긴다(복구된-장부 규칙); 단어가 옆에 적힐 뿐. ③ **gaps 문법 3종 봉합** — `- no-kind`(브래킷 필수), `- []`(sentinel이 ''라 빈 kind가 무-오류로 읽히던 것 → null), `- [declared|reference]`(`inList`의 파이프-부분문자열 트릭 → **정확 일치, 하나씩**). ④ `gaps.sections`·`gaps.enum.kind`가 SCH_KEYS에 편입 — 스키마에서 지워도 아무 일 없던 선언-미독 키. ⑤ release 잡에 **SemVer 형태 게이트**(`vfoo`가 발행되던 구조; 태그→번들 매핑은 규약이 없어 여전히 echo만 — CI grep으로 제2의 진실원을 만들지 않는다).

**저우선 5건도**: 빈 광산에서 조기 반환이 dead-ledger 진단을 삼키던 것(먼저 인쇄), 캐시 키에 faultinject 드라이버 + lib 재귀(find), CI 구문·제어문자 검사 재귀화, tests/README의 manifest 개수 44 정정.

## 2026-08-05.7

**v0.5.1 — v0.5.0 외부 리뷰 후속. P0 2건과 쓰기 내구성 P1들, 그리고 문서·식별자.** 전 항목 수정 전 실측 → 수정 → red-first 케이스 순서. **red-first가 없는 예외는 둘이고 이유가 적혀 있다**: attest 미러 경고와 upgrade MANIFEST 경고는 비특권 사용자가 필요해 스위트(컨테이너 root)에서 발동시킬 수 없다 — 콜드 리뷰가 컨테이너의 `nobody`로 손수 발동을 확인했다.

**커밋 전 실행-기반 콜드 리뷰가 이 패치 자체에서 real 6건을 더 찾았고, 전부 반영했다** (CRITICAL 0 — P0 수정은 전 공격 형태에서 유지):

- **공백-전용 줄에서 두-리더 갈림이 한 술어 아래로 재발** — validate는 lone-TAB을 빈-id 행으로 차단하는데 scope의 skip 술어가 흡수했다. skip은 이제 진짜 빈 줄과 `#`뿐, 공백을 실은 줄은 양쪽에서 같은 방식으로 파싱되고 같은 방식으로 실패한다.
- **raw-vs-canonical id 키잉 갈림** — validate는 관용 철자(`t1`→t001)를 받는데 scope가 raw 바이트로 키를 잡아 그 행이 디스크 유닛과 영영 못 만났다(validate green + 증거 강등), 게다가 유령 줄이 표시만 canonical화해 **파일이 있는 id를 "파일 없음"으로 지목**했다. 파서가 canonical로 키를 잡는다 — id 공간도 하나.
- **attest의 디렉터리-장부 진단이 Windows에서 거짓** — 디렉터리가 size 0으로 stat되어 꼬리-바이트 가드를 건너뛰고, "찢어진 행을 지우라"는 존재하지 않는 상태를 안내했다. 정규 파일 검사를 가드 앞에 두어 양 OS가 한 문장으로 거부한다.
- **upgrade의 스캔이 headless-blind** — scope·validate가 void라 선언한 사이드카에서 세 번째 소비자가 조용히 계획을 계산했다. unreadable과 같이 전 모드 거부.
- **장부가 없던 자리의 "as before"** — 이 실행이 만든 헤더 파일을 남기며 "이전과 같다"고 말했다. 이 실행이 만들었으면 지우고, 그 사실을 말한다.
- **consecrate 던지는-validator 수정의 케이스 부재**(CHANGELOG가 약속한 red-first가 스위트에 없었다) — 드라이버에 `--throw-validate` 모드를 추가하고 케이스로 고정(pre-fix red: "final.md is not byte-identical").

nit 셋도 정리: retag의 줄바꿈 주석을 실측대로 정직화(균일 파일은 보존, **혼합 파일은 첫 줄 기준 정규화** — 보존이 아니라 수리), scope의 m-레인 유령 줄 추가(SHOWN-never-absorbed의 결락), golden은 **커밋 직전 마지막 단계로 재생성**(중간 상태의 fingerprint가 박히는 것을 방지).

**P0: 장부 파서가 이제 정말 하나다.** `.4`가 줄 리더를 합쳤지만 **열 파서**가 남아 있었다 — validate의 `readTabs`는 bash `IFS=$'\t' read`를 재현하는 물건(선행·연속 TAB 붕괴)이고, 그 존재 이유는 bash와 함께 죽었는데 규칙만 살아남았다. 실측: 빈 열 하나 추가 → validate rc 0 / scope 격리(한쪽만 발동), **failed 행 앞 TAB + `status: verified` → 부채가 양쪽에서 소멸(owed=0)** — 행이 id 없는(headless) 행이 되어 scope가 귀속을 못 하고, v0.5.0의 headless 카운터는 **아무도 읽지 않는 죽은 코드**였다. 이제:

- **모든 TAB이 열을 가른다** — validate도 정확 분리(`readTabs` 은퇴), 초과 열·빈 id 전부 명명.
- **id 없는 행은 사이드카 전체를 무효화한다** — 귀속 불가능한 행은 **누구의 최신 verdict였을지 모르므로**, 어떤 행도 이기지 못하고 어떤 폴백도 열리지 않는다. scope가 이유를 인쇄하고 validate가 차단한다.
- **absent ≠ unreadable** (`ledgerRead`가 상태를 구분). `chmod 000` 장부(마지막 verdict failed)가 **"빚 없음"으로 읽히던 것**(rc 0 + 폴백 개방)이 → validate `LEDGER-UNREADABLE` 차단 + scope 명시 + 폴백 전면 금지. 디렉터리가 장부 이름을 쓴 경우도 같은 가지(스위트에서 검증 가능한 철자). `upgrade`는 읽을 수 없는 장부 위에서 **전 모드 거부**(장부가 이미 가진 것을 기준으로 행을 주조하므로).

**쓰기 내구성.** `attest`: 부분 append(ENOSPC류)가 **완성된 앞 행만 발효**시키던 것 → 크기 기록·truncate-back·복원 검증(all-or-nothing이 장애를 넘어 성립). `reindex`: **읽을 수 없는 기존 index는 시작 전에 거부** — 읽기 실패를 "원래 없음"과 합치면 롤백이 "복원" 대신 **삭제**를 하고 "rolled back"이라 보고했다(실측). `retag`: 롤백 중 재색인 실패가 이제 **문장을 바꾼다**("indexes re-synced"를 거짓으로 만들 수 없다). `upgrade`: **`crtd`(의도 등록)가 복사보다 먼저** — 도중에 죽은 복사가 롤백 목록 밖의 반쪽 경로를 남겼다. copy/rm도 주입 시임에 편입. `consecrate`: **던지는 validator = 실패한 validation**(예외가 경계를 통째로 건너뛰던 것). attest 미러·upgrade MANIFEST 쓰기 실패는 **경고로 명명**(조용한 무시 금지).

**retag의 CRLF 빈 줄.** 빈 줄의 CR을 보존하지 않아 CRLF 파일이 **혼합 줄바꿈**으로 나왔다(실측 cr 9→8). 보존하도록 고치고 — 그 과정에서 **기존 `pass_crlf_retag`가 롤백의 보존을 재고 있었음**이 드러났다: 픽스처가 validate를 통과하지 못해 매 실행 롤백됐고, "CR이 살아남았다"는 **원복된 파일**에 대해 참이었다. 픽스처를 유효하게 만들고(coverage 등록) 성공 단언 + CR/LF **개수** 단언으로 강화.

**gaps 스키마 결속.** `gaps.enum.kind`가 선언만 되고 읽히지 않았다(schema 헤더가 경고하는 바로 그 클래스). 오타 kind `[declraed]`가 Open에선 open gap으로 계수(차단은 되나 오진), **Accepted에선 조용히 통과** — 존재하지 않는 kind에 대한, 아무도 내리지 않은 결정. 이제 양쪽 절에서 어휘 위반으로 명명·차단.

**식별자·CI·문서.** manifest에 `.weavedoc/VERSION` 편입(43→44 — 라벨만 다른 두 설치본이 같은 manifest를 갖던 것). 회귀 캐시 키에 **node 버전 + 하네스 자신의 바이트**(dirty 케이스 수정 후 `--resume` 재사용 구멍). fingerprint의 lib 워크 **재귀화**(+하위 디렉터리 케이스). CI에 **PowerShell 스모크** — 문서가 권장하는 Windows 호출 경로를 처음으로 CI가 실행한다. CLI 도움말에 `upgrade` 추가 + **doccheck 검사 #4**(USAGE 줄 ↔ dispatch, red-first 확인). "tag cohesion" 단계 이름 정직화. IMPROVEMENT_PLAN 상태줄(v0.3.6에서 멈춰 있던 것) 현행화. verify 스킬의 근거 예시(.4 이후 거짓이 된 CRLF 갈림) 교체. gaps 스킬의 "not yet wired"(v0.3.3부터 wired) 정정.

## 2026-08-05.6

**성공을 보고하면서 실패하던 자리 셋.** 전부 수정 전에 실측하고, 수정 후 다시 쟀다.

- **`seal-review`가 봉인을 지우고 "sealed"를 찍었다.** frontmatter가 **열리고 닫히지 않으면** 삽입 루프가 닫는 울타리를 못 찾는다 — 지나가면서 기존 seal 줄을 전부 버리고, 새 필드는 넣지 못한 채, **방금 쓰지 못한 다이제스트를 출력하고 rc 0**. 실측: 멀쩡한 seal을 가진 review가 **필드 3개 → 0개**로 나왔다. 봉인은 깨끗한 리뷰와 그것이 검토한 바이트를 묶는 것이라, **지우면서 성공을 보고하는 건 이 명령이 실패할 수 있는 최악의 방향**이다. 이제 거부하고(rc 2) 파일을 손대지 않는다 — 일을 못 할 때 리뷰어의 글은 이 명령이 편집할 것이 아니다. (기존 `---note` 케이스는 *여는* 울타리를, 이건 *닫는* 울타리를 못 박는다.)
- **`reindex`가 반쪽만 교체하고 "폐기했다"고 말했다.** 두 뷰를 **둘 다 스테이징한 뒤 하나씩 rename**하는데, tree.md를 못 바꾸는 상황에서 **첫 rename은 이미 착지**했다 — 스테이징이 막으려던 바로 그 분열(새 index.md 옆에 손대지 않은 tree.md)이 생기고, 메시지는 `the staged copies were discarded`라고 **착지한 쪽에 대해 거짓**을 말했다. **상태를 잘못 보고하는 메시지는 상태보다 나쁘다.** 첫 rename을 되돌릴 수 있게 만들고(옛 index 바이트를 들고 있다가 복원·**검증**), 메시지가 실제로 일어난 쪽을 말한다.
- **`consecrate`가 marker 제거 실패를 삼켰다.** 승격은 성공했는데 in-flight marker가 남으면 **다음 validate가 `CONSEC-INTERRUPTED`로 실패**한다 — 초록 consecrate 옆에 빨간 광산이 있고 둘을 잇는 줄이 없었다(실측: rc 0 · marker 잔존 · 다음 validate rc 1). 이제 이름을 부른다. **rc는 0 그대로** — final은 정말로 검토된 draft이고, 실패로 만들면 이미 끝난 일을 다시 하게 만든다. 남은 건 파일 하나이고, 그 파일 이름을 말해 준다(바로 위 백업 제거 실패가 이미 쓰던 철자와 동일).

케이스 3건, **전부 red-first 확증**. 그중 seal-review 케이스는 "거부했다면서 파일을 편집했는지"를 따로 단언한다 — 거부하면서 쓴 것이 있으면 그건 거부가 아니다.

## 2026-08-05.5

**`attest`가 장부를 다시 쓰지 않고 덧붙인다.** 장부의 계약은 append-only인데 구현은 **전체를 읽어 새 행을 붙이고 통째로 다시 쓰는** 것이었고, 거기서 두 가지가 나왔다(외부 리뷰 P0-1). 잠금을 얹는 대신 **읽기-재작성 자체를 없앴다** — 읽지 않으면 읽기 실패도, 분실 갱신 창도 존재하지 않는다.

- **기존 장부 읽기가 실패하면 이력을 지우고 성공을 보고했다.** 실측(컨테이너, 비특권 사용자, `chmod 000` 장부):

  | | 옛 writer | 새 writer |
  |---|---|---|
  | 종료 코드 | **0** (`attest: verified — R2 …`) | **1** (거부) |
  | 이전 검증 행 | **1 → 0 (삭제됨)** | 1 → 1 (보존) |

  진짜 문제는 폴백 자리에 있었다: `catch { prior = 새 헤더 }`가 **ENOENT(장부 없음)와 읽기 실패를 구분하지 않아**, 못 읽은 파일을 빈 헤더로 갈아치웠다.
- **동시 attest의 분실 갱신** — 둘 다 읽고 둘 다 다시 쓰면 나중 것이 앞선 행을 지운다. **재현하지는 못했다**(단명 프로세스 둘이 임계구역에서 실제로 겹치지 않았다). 코드 형태로부터의 논증이고, append는 그 패턴 자체를 없앤다. 스위트에 경쟁 조건을 넣는 건 flake 생성기라 넣지 않았다 — 케이스 주석에 측정된 것과 아닌 것을 갈라 적어 뒀다.
- **파일 생성은 `'wx'`**(원자적 create-if-absent)라 두 프로세스가 헤더를 둘 다 쓸 수 없고, **미종결 마지막 행 위에는 덧붙이기를 거부한다**(그대로 붙이면 두 행이 하나로 융합된다 — `.4`가 막기 시작한 바로 그 찢어진 행).
- **`standard`에 제어 바이트를 거부한다.** TSV 필드 하나인데 TAB은 열을 늘리고 개행은 행을 쪼갠다. 전에는 **쓸 수 있었고**, 그 행은 아무것도 커버하지 못한 채 사용자가 만든 적 없는 malformed 장부를 validate가 보고했다. 이스케이프가 아니라 **문 앞에서 거부** — 이스케이프하면 아무 리더도 되돌리지 않는 두 번째 형식이 생긴다.

**`# Accepted` 절이 문법 검사를 받지 않고 있었다.** FORMATS는 required 모드에서 레지스터 문법을 fail-closed로 규정하고 "anything else blocks"라고 적는데, 스캐너는 `# Open`만 돌았다 — 불릿도 아니고 필드도 없는 prose가 통과했다(외부 리뷰 P0-4). **판정기 하나를 두 절에 부른다**(두 번째 리더를 만드는 건 이 릴리스가 없애고 있는 드리프트 클래스 그 자체). 경계는 명시했다: 강제하는 것은 **레지스터 문법**(불릿·연속줄)이고, Accepted 항목의 `scope:`/`recheck:`/`as-of:` **필드는 강제하지 않는다** — 그건 문서화됐으나 기계 강제된 적 없는 항목 형식이고, 게이트로 바꾸면 그 규칙 이전에 쓰인 광산을 결정 없이 막게 된다.

케이스 6건 추가(4건 red-first 확증 · 2건은 과잉 차단/과잉 격리 방지 가드라 전후 통과가 정답).

## 2026-08-05.4

**장부를 읽는 자리가 하나가 됐다.** 세 개였고, 같은 바이트를 두고 서로 다르게 답했다 — 실측(2026-08-05):

| 같은 파일 | `scope` | `validate` |
|---|---|---|
| CRLF 장부(= `core.autocrlf` 체크아웃) | 자료 **verified** | 날짜 열이 `2026-07-01\r` → **전 행 차단** |
| 미종결 마지막 행(= attest가 중간에 죽은 흔적) | **읽는다** | **버린다** |
| 정상 행 뒤 malformed 행(같은 id) | 이전 정상 행이 **유효** | 차단 |

**어느 명령에게 물었는지에 따라 달라지는 판정은 판정이 아니다.** `verify.mjs`의 `ledgerLines`/`ledgerIndex` 하나로 합치고, 물려받는 대신 **정했다**(§11 결정):

- **줄 끝 CRLF는 줄바꿈이다.** Windows 작업트리의 정상 상태를 깨뜨릴 이유가 없다. bash 판을 재현하느라 유지하던 규칙이었고, 그 런타임은 이제 없다.
- **내용 있는 미종결 마지막 행은 malformed다** — 건너뛰지 않는다. 조용히 버리면 **반쯤 쓰인 검증 행이 사라져** "아직 거기까지 안 간 장부"와 똑같이 보인다. 위험한 쪽은 그 절반이다.
- **id별 물리적 마지막 행이 승리하고, 그게 읽을 수 없으면 그 id는 격리된다** — 이전 정상 행도, v1 frontmatter 폴백도 열지 않는다. FORMATS의 `LAST row per id wins`를 약화하지 않고 구현한 것이고, "읽을 수 없는 verdict는 증거가 아니다"(2026-08-04)를 **읽을 수 없는 구조**로 넓힌 것이다. 반대 방향은 격리하지 않는다 — malformed 뒤에 정상 행이 오면 그건 **복구된 장부**이고 정상 행이 이긴다(과잉 격리 방지 가드 케이스로 고정).
- **필드 안 제어 바이트는 구조 위반이다.** 다음 리더에게 행을 깨뜨려, 같은 사실이 두 표면에서 다르게 읽히게 만든다.

**케이스 5건, 4건 red-first 확증**(나머지 1건은 과잉 격리 방지 가드라 전후 모두 통과해야 맞다). 그리고 그 과정에서 **같은 결함이 한 층 아래에서 재발한 것을 잡았다**: 공유 파서를 붙였더니 제어 바이트 행을 `scope`는 격리하고 `validate`는 통과시켰다 — validate가 자체 필드 진단을 쓰느라 `rowOk`를 거치지 않기 때문. 파서를 합치는 작업이 없앴어야 할 바로 그 두-리더 갈림이라, validate 쪽에도 규칙을 명시했다.

## 2026-08-05.3

**bash 판을 삭제한다 — 런타임이 하나가 됐다.** `.weavedoc/bin/weavedoc`은 이 재작성을 채점한 파리티 기준으로 한 릴리스를 더 살았고, 그 역할을 마쳤다. 삭제 **직전에** 마지막 대조를 전부 다시 재서 `tests/baseline/parity-final-2026-08-05.md`에 고정했다 — 회귀 356/356 × 양쪽 · 광산 350개 × 읽기 명령 9종 전체 출력 · **쓰기 명령 17개 시나리오 전수(결과 트리 바이트까지)** · 실광산 12개 명령 · 장애 주입 4건. "정말 같았는가"의 답이 기억이 아니라 이력에 있다. 번들 44 → **43개 파일**.

- **저울이 배포물을 채점한다.** `tests/regress.sh`의 기본 러너가 bash 판이었다 — 로컬에서 그냥 돌리면 **제품이 아니라 기준을 채점**하고 있었다(v0.4.0 외부 리뷰 지적). 이제 기본값이 Node다. CI도 레그마다 두 번 돌던 것을 한 번으로 줄였다.
- **고아 방향 검사가 켜졌다.** `meta_diag_code_table`은 "문서에 있는데 코드에 없는 코드"를 bash 레그에서만 봤다 — 이식이 부분적일 땐 옳은 판단이었지만, **bash가 사라지면 아무도 안 보게 된다**(조용히 멈춘 검사 클래스 그 자체). 양방향 전부 Node 소스에 대해 검사한다.
- **`doccheck`가 Node 진입점의 dispatch를 읽는다.** bash의 `case … esac` 대신 JS `switch`의 `case 'name':`을 파싱하고, 진입점 헤더에 명령 로스터 16줄을 실었다(문서가 자기 표면을 스스로 적게 하는 규칙). **무의미-방지 가드**를 붙였다 — 추출이 조용히 0건을 내면 아래 루프가 전부 0회 돌고 "docs and code agree"가 찍힌다. 자기 공허가 성공과 똑같이 보이는 검사는 그걸 거부해야 한다.
- **참조가 사라진 도구는 함께 삭제한다** — `parity.sh`·`parity-corpus.sh`·`parity-write.sh`·`foundation-parity.sh`·`foundation-mine-parity.sh`와 그 Node 짝들. 전부 **두 런타임을 비교하는** 물건이고 비교 대상이 없다. `in-container.sh`의 `regress-bash`·`corpus`·`build-corpus` 모드도 같은 이유로 제거(남은 모드는 `regress`·`sh`). `diff-parity.sh`는 **GNU diff**와 대조하므로 남는다.
- **릴리스 노트의 "새 명령" 목록**도 Node dispatch 차분으로 옮겼다(손으로 쓰지 않는다는 규칙은 그대로 — v0.2.0 태그가 이미 있던 명령 여섯 개를 새 것으로 적은 적이 있다). 실측: v0.4.0 대비 **새 명령 없음** = 명령 표면 불변.
- **fingerprint가 바뀐다**(`b11ee71eb923` → `fd42f0896617`) — 런타임 전체를 덮게 된 `.2`의 변경 때문이고, golden 기록을 갱신했다. **갱신된 golden 중 바뀐 파일은 `version.txt` 하나** — `validate`·`census`·`scope`·`status`·`gaps`의 출력은 바이트 동일이다.

**콜드 리뷰(실행 기반)가 이 삭제 자체에서 CRITICAL 한 건을 잡았다 — 삭제 패치가 만든 것이다.** README 요약 줄을 `.mjs`로 바꾸면서 `doccheck`의 앵커(공백 3칸에 걸려 있었다)가 어긋났고, **검사 #2("문서가 이름 붙인 토큰이 전부 실제 명령인가")가 0회 실행**되며 "docs and code agree"를 찍고 있었다. 이 릴리스가 막으려던 클래스 그 자체다. 앵커를 느슨하게 고치고 **그 추출에도 무의미-방지 가드**를 붙였다(양방향 red-first 확인: 가짜 토큰 → red, 앵커 파손 → red). 같은 리뷰가 함께 정리한 것들:

- `WORKFLOW.md`가 아직 **"bash ≥ 4 + GNU awk/sed 필요"**라고 적고 있었다(실측: `PATH`에 node만 두고 validate 통과). 번들에 실리는 `.weavedoc/schema` 헤더도 삭제된 `bin/weavedoc`을 현재형으로 가리켰다 — **배포물이 배포되지 않는 파일을 지목**하던 셈. `.gitattributes` 근거 주석, `IMPROVEMENT_PLAN` 죽은 링크, 런타임 모듈 7곳의 "지금은 없는 저울" 인용도 과거형으로.
- **CI가 `tests/*.sh` 전부**를 `bash -n`·shellcheck 대상으로 삼는다. `release-notes.sh`는 태그 시점에 `release` 잡이 **실제로 실행**하는데 어느 목록에도 없었다 — 다른 게이트가 전부 green이 된 뒤 발행에서 깨질 자리. 7개 전부 clean 실측.
- **`golden/`을 아무도 읽지 않고 있었다** — 런타임이 `.2`인데 스냅샷은 `.1`인 채로 한 릴리스를 지났고 스위트는 green이었다. `acct_golden_outputs_current`가 다섯 명령의 출력을 바이트로 대조하고(`version.txt`는 라벨 줄만 — fingerprint까지 걸면 lib 수정마다 갱신을 요구하는 마찰만 남는다), 갱신은 `tests/refresh-golden.sh` 한 줄이다. **의도한 출력 변경이 이제 golden 디렉터리의 diff로 드러난다.**

## 2026-08-05.2

**v0.5.0 1단계 — 외부 리뷰가 실측으로 확인해 준 포트 구멍 네 곳을 막는다.** v0.4.0 태그 직후의 외부 리뷰를 쌍둥이 광산 실측(컨테이너, 양 런타임)으로 전수 검증했고, 그 수렴이 §11에 결정 4건으로 기록됐다: **v0.5.0 직행(0.4.1 없음) · 장부 ID 격리 의미론 · CRLF 허용 공통 파서(bash 삭제와 같은 릴리스에서) · retag·upgrade의 (a)+(b)**. 이 라벨은 그중 bash를 건드리지 않고 할 수 있는 몫이다. **성공 경로 출력 바이트는 불변** — 바뀐 것은 장애 경로의 결말과 자기 식별 뿐이다.

- **retag·upgrade가 트랜잭션이 됐다 — 실패 시에도.** 실측(2026-08-05): 읽기 전용 project.md에서 Node retag는 EACCES가 명령 밖으로 새며 **t001만 개명된 반적용 상태 + 백업 잔류**로 죽었다(bash는 post-validate 롤백으로 원상). upgrade는 더 나빴다 — review_legacy 마커는 박혔는데 version은 1인 혼합 상태. 원인은 두 명령이 write.mjs의 **writeAtomic(스테이징+rename, EPERM/EACCES 시 속성 해제 재시도)을 우회한 직접 writeFileSync**. 이제 ① 모든 파일 쓰기는 stage+rename이고 실패는 **예외로 승격**되며(writeAtomic은 false를 반환한다 — 치환만 하면 조용히 넘어간다), ② 명령 전체가 snapshot → 시도 → 실패 시 전체 rollback → **postcondition 검증**(바이트 동등을 확인하고 나서야 "as before"를 말한다) 경계 안에서 돈다. 복구를 확인 못 하면 백업을 보존하고 명시적으로 차단한다.
- **fingerprint가 런타임 전체를 덮는다.** entrypoint+schema만 해시하던 것이 **bin/lib 22개 모듈(이름+바이트)**을 포함한다. bash는 런타임이 파일 하나라 그걸로 충분했지만 Node의 동작은 lib에 있다 — lib만 다른 실제 커밋 쌍(f3b05f2·ef48366)이 같은 fingerprint를 보고했다. 값이 바뀌므로 릴리스 준비에서 golden 갱신.
- **회귀 캐시 키가 두 런타임의 바이트 전부를 해시한다.** entrypoint만 해시하던 키는 **dirty lib 수정 후 `--resume`이 이전 결과를 재사용**할 수 있었다(HEAD는 커밋된 변경만 덮는다). 과잉 무효화는 있어도 과소 무효화는 없는 쪽으로.
- **케이스 7건, 전부 red-first 확증** — 수정 전 런타임(stash)에 대해 7/7이 정확히 예상한 사유로 실패함을 확인하고 넣었다. 장애 주입은 consecrate의 선례대로 **연산 시임**(`tests/retag-faultinject.mjs`·`upgrade-faultinject.mjs`)으로 — PATH 심은 node:fs에 닿지 않는다. 읽기 전용 케이스는 §9의 조건을 **이중 판정**(완전 이전+rc≠0 또는 완전 이후+rc=0)으로 못 박아 플랫폼·런타임에 무관하게 성립한다. 롤백-실패 케이스는 백업 보존과 "rollback INCOMPLETE" 문구를 못 박는다.
- **콜드 diff 리뷰(실행 기반)가 패치를 통과시키며 둘을 보탰다.** ① 단언 강화 — 사후조건은 세 번째 쓰기 표면(plan.md)과 verify.md까지 덮는데 케이스가 두 표면만 보고 있었다. plan.md 단언과 verify.md 바이트-복원 단언(verdict 단어를 벗겨 2단계가 실제로 그 파일을 편집하게 만든 뒤)을 추가. ② **"성공 경로 불변"의 정확한 범위** — LF 광산에서 성립(5개 시나리오 트리 바이트 동일 실측). CRLF **truth** 위의 retag는 이 패치 **이전부터** 갈려 있었다(bash: 봉인 불일치 → 롤백 rc 1 / Node: CR 벗김 → 커밋 rc 0 — 런타임만 HEAD로 되돌려 재실행으로 선재 확인). §11의 CRLF 공통 파서 결정 행에 인스턴스로 명명해 두었다.

## 2026-08-05.1

**런타임이 Node다 — 재작성이 배포물이 된다.** 지금까지 이식은 저장소 안에만 있었다 — 번들 정의(`tests/make-manifest.sh`)가 `bin/weavedoc`(bash)만 담고 있어서, 설치본은 여전히 bash였다. 이번 라벨부터 `bin/weavedoc.mjs`와 `bin/lib/`가 번들에 들어간다(21개 → **44개 파일**, WD-REL-001 범위 변경). `bin/lib`는 **글로브로** 넣는다 — 나중에 추가되는 모듈이 manifest 밖으로 배포될 수 있으면 manifest가 존재할 이유가 없다.

- **필요한 것: Node 18+ 하나.** `node:fs`·`node:path`·`node:crypto`만 쓴다. `package.json`도 `npm install`도 없다. 배포는 그대로 — 폴더 복사.
- **스킬·문서 14군데의 호출**을 `node .weavedoc/bin/weavedoc.mjs`로 바꿨다. 명령을 부르는 스킬 **7개 전부**에 플랫폼 규칙을 상시 규칙으로 넣었다: **Windows는 PowerShell, 그 외는 bash**(Git Bash는 프로세스마다 ~290ms의 Unix 흉내 세금 — 실측 373ms vs 80ms). **`.ps1` 래퍼는 만들지 않는다** — 실행 정책은 `.ps1`에만 적용되고 다운로드된 것은 `RemoteSigned`에서 막히지만, `node script.mjs`는 아예 그 대상이 아니다.
- **런타임이 스스로 인쇄하는 호출 문구**도 바뀐다(v1 광산 안내의 `upgrade --check`). 이건 **출력 계약**이라 349 케이스가 바이트로 비교하므로 **양쪽 런타임을 같은 커밋에서** 바꿨다. `node <경로> …`는 bash에서도 PowerShell에서도 같은 단어라 셸 분기가 필요 없다.
- **CI가 이제 배포되는 런타임(Node)을 기준으로 채점**하고, 같은 스위트를 bash 참조로 한 번 더 돌린다. 세 OS 전부. lint에 `node --check`와 **리터럴 제어문자 검사**가 붙었다 — 그 검사의 첫 초안이 자기 주석 안에 진짜 U+0001을 넣는 바람에, 검사 범위를 워크플로 자신까지 넓혔다.

**태그 런이 두 가지를 더 찾았다 (2026-08-05, 번들 바이트는 그대로 — 검사와 CI만 바뀐다).**

- **Windows에서 `config.paths`에 MSYS 형식 절대경로(`/tmp/…`·`/c/…`)를 적으면 Node 판은 못 읽는다.** MSYS의 `/tmp`는 `C:\tmp`가 아니라 `C:\Users\<사용자>\AppData\Local\Temp`이고(실측), 그 번역은 MSYS 프로그램만 한다 — bash는 자신이 MSYS라 해석했고 네이티브 Node는 `CFG-PATH-MISSING`을 낸다. 정적 규칙으로 옮길 수 없어 **선언된 파리티 예외 5번**으로 남긴다(유효하지 않은 argv 바이트와 같은 경계). **Windows에서 config에 절대경로를 쓸 일이 있으면 `C:/…` 형식으로 적으세요.** 판정·digest·id에는 닿지 않는다. 케이스 `pass_paths_absolute`가 경로를 MSYS 형식으로 만들고 있어서 *절대경로가 먹힌다*가 아니라 **MSYS 경로 번역**을 재고 있었다 — 네이티브 형식으로 고치고, 픽스처 편집이 실제로 반영됐는지 확인하는 가드를 붙였다(편집이 빗나가면 그냥 통과해 버리던 자리).
- **macOS CI 레그는 처음부터 gawk가 아니라 BWK awk를 채점하고 있었다.** `brew install gawk`는 gnubin도 `awk` 링크도 만들지 않아 `awk`는 계속 `/usr/bin/awk`였다. 즉 **지원하지 않는다고 문서에 적어 둔 툴체인을** 이 레그가 검증해 온 셈이고, 도구 자신의 preflight로는 못 잡는다(BWK awk도 `awk --version`에 0으로 답한다). `.7`에서 명세한 진단 순서가 거기서만 어긋나 드러났다. CI에 `awk → gawk`를 놓고, **PATH 위의 awk·sed가 정말 GNU인지 확인하는 단계**를 따로 붙였다 — 조용한 BSD 폴백은 이 레그가 막으라고 있는 바로 그것이다.

**bash 판은 한 릴리스 더 남는다 — 자리를 옮기지 않고.** `.weavedoc/bin/weavedoc`은 이 재작성을 채점한 **파리티 기준**이다. 두 런타임은 349 케이스 스위트, 깨진 광산 349개 명령별 대조, 쓰기 명령의 **디스크 결과 바이트**까지 일치한다. 그 일치를 나중에도 **잴 수 있게** 남긴다 — 그게 남은 유일한 역할이고, 0.4.0 다음 릴리스에서 삭제한다. 계획서 §5는 `legacy/`로 옮기라고 했지만 **옮기지 않았다**: 런타임을 바꾸는 바로 그 릴리스에서 기존 `bash .weavedoc/bin/weavedoc` 호출까지 깨뜨릴 이유가 없다. 파일 머리에 역할과 삭제 예정을 못 박아 뒀다.

---

## 2026-08-04.7

**`.6`의 상대경로 수정은 절반이었다.** 5단계(validate 이식)의 채점 수단을 먼저 세우다 드러났고, 같은 자리에서 이식 결함 3건도 함께 나왔다. **런타임 출력이 바뀌므로 번들 라벨을 올린다.**

- **진단 20종이 여전히 절대경로를 인쇄했다.** `.6`은 truths awk만 고쳤고 셸 쪽(`FM-MISSING`·`MAT-*`·`CAT-*`·`PLAN-*`·`CFG-PATH-*`·`TRUTH-DIR`·`DATE-INVALID`·`PROJ-*`)은 그대로였다. **안 보인 이유가 핵심이다: 통과하는 광산은 진단을 한 줄도 안 찍는다.** "실광산 절대경로 0줄"은 Echo가 깨끗하다는 사실이었지 진단이 상대경로라는 증거가 아니었다. 이번엔 **345개 케이스가 만드는 광산을 전부 수확해** 하나씩 validate를 돌리고 출력에서 광산 루트를 grep해 20종을 확정했다 — `.6`의 "2종이 아니라 4종"이 읽어서 센 결과였던 것과 같은 이유로, 읽지 않고 쟀다.
  수리는 구성 지점 ~30군데가 아니라 `prob`/`warn` **한 곳**(`relmsg`)에서 했다. `.6`이 수리해야 했던 항목이 "`relf`는 메시지인 동시에 frontmatter 키 census의 키"였는데, **완성된 메시지는 아무도 소비하지 않으므로** 이 자리에서는 그 클래스가 발생할 수 없고, 철자가 하나라 나중에 추가되는 진단도 저자가 몰라도 상대경로가 된다. 케이스 `acct_diag_paths_are_relative`는 소스 grep이 아니라 **광산**으로 못 박는다 — 서로 무관한 세 계열(material·catalog·plan)을 동시에 깨뜨려서, 한 계열을 고치는 것으로 나머지에 대해 조용해질 수 없게. 알려진 한계: 광산 **값**이 프로젝트 절대 루트를 담으면 그 값도 짧게 인용된다(메시지 한정, 판정 무관).
- **Node 이식 결함 3건** — 새 채점기 `tests/parity-corpus.sh`가 3단계 명령(census·scope)에서 잡았다. 회귀 스위트는 **부분 문자열**을 확인하므로 문구·개수·동반 줄이 달라도 통과한다. 재작성의 계약은 출력 **바이트**라 그 저울로는 부족하다.
  - `census`가 중복 `status:` 키를 **첫 줄만** 셌다. bash는 전부 센다 — 그래야 "tally 합 ≠ 파일 수"가 산술로 드러난다. 중복 키를 조용히 정합하게 만들어, 이 계수기가 사려는 바로 그 신호를 지웠다.
  - `scope`의 `[LEDGER-VERDICT]` 줄에 없어야 할 **꼬리 공백**.
  - `scope`가 **줄을 한 줄도 못 내는 truth 파일**(0바이트, 또는 truth 파일명을 쓴 디렉터리)을 live로 셌다. bash는 awk 한 번으로 분류하므로 그런 입력은 분류 대상에 들지 않는다. census·validate가 그 파일을 **세면서 미분류로** 두는 것과 짝이 맞아야 한다.

- **`impact`가 마지막 남은 절대경로 출력이었다.** 진단을 상대화하고 나서 **모든 읽기 명령**으로 다시 재니 `impact`가 345개 광산 중 **326개**에서 절대경로를 찍고 있었다 — 세 목록(id grep · title grep · cited_truths 체인)이 `prob`/`warn`을 안 거치고 직접 인쇄하므로 `relmsg`가 닿지 않는다. Windows에서 두 런타임이 같은 파일을 `/d/repo/x`와 `D:/repo/x`로 달리 적어 이 명령 전체가 바이트 대조 불가였다. 케이스 `acct_impact_paths_are_relative`가 **세 목록 전부**를 못 박는다 — 별개 인쇄 지점 셋이라, 하나를 고쳤다고 나머지가 보증되지 않는다.
- **truths 진단의 순서가 gawk 해시에 맡겨져 있었다.** 9개 계열이 `for (k in array)`로 나오는데 gawk는 그 순서를 명세하지 않는다. 실측: **어떤 규모에서도 정렬이 아니다**(키 50·300·2000개 전부). 그래서 필수 필드가 통째로 빠진 truth는 `status source claim tags id` 순으로 인쇄됐다 — gawk가 아닌 무엇도 재현할 수 없는 순서이고, 애초에 이 도구가 하려던 약속도 아니다(**문제의 집합**이 계약이지 해시 순서가 아니다). `PROCINFO["sorted_in"]`으로 **명세**했다. 바꾸기 전 블래스트 반경 실측: 345개 광산 양방향 비교에서 출력이 바뀐 광산 **0개** — 스위트의 무엇도 해시 순서에 기대고 있지 않았고, 그냥 명세가 없었을 뿐이다. 케이스 `acct_diag_order_is_specified`.
- **`reindex --check`가 fail-open이었다** (콜드 리뷰 후 추가 발견). truth 파일명을 쓴 디렉터리가 있을 때 bash는 "2개 중 1개만 record를 냈다"며 **rc 1로 거부**하는데, 포트는 `isFile()` 필터로 그것을 모집단에서 빼버려 개수가 맞아떨어지고 **rc 0으로 성공**했다. 색인이 표현할 수 없는 이름을 잡으라고 있는 계수기가 바로 그 모양에서 열린 것이다.
- **프론트매터 fence 철자가 11벌이었고 전부 좁았다** (콜드 리뷰). bash는 모든 fence 리더에 `^---[[:space:]]*$`를 쓰고 그 awk들에는 `LC_ALL=C`가 박혀 있다 — C 로케일에서 그 클래스는 공백·탭·개행·**수직탭**·**폼피드**·복귀다. 포트는 `[ \t]`뿐이라, fence가 `\v`나 `\f`를 달고 있으면 bash는 블록을 닫고 Node는 **본문 안으로 계속 읽어 들어갔다.** 실측(census): 닫는 fence가 `---\v`이고 본문에 `status: conflict`가 있는 truth가 그 본문 줄을 tally에 넣어, status가 하나뿐인 파일에 "tally 합 ≠ 파일 수" 경보를 **만들어냈다.** `core.mjs`의 `isFence` 하나로 모았다(11군데 → 1군데). red 실증: 좁은 클래스로 되돌리면 `census`와 `reindex --check`가 갈린다.

**신규 도구**: `tests/parity-corpus.sh`(345 케이스가 만드는 광산 전체에 한 명령을 두 런타임으로 돌려 **출력 전체**를 대조. 선언된 예외는 **(광산, 명령) 쌍**으로 잡고 매 실행 인쇄하며, 예외가 더는 갈리지 않으면 "STALE"로 보고한다 — 재확인하지 않는 예외는 근거보다 오래 산다) · `tests/in-container.sh`(Linux 컨테이너 실행기 — 두 런타임을 한 플랫폼에서 채점해 비교에서 플랫폼을 뺀다). `tests/parity.sh`의 **종료 코드 비교가 죽어 있던 것도 고쳤다** — `x=$(cmd | sed)`는 sed의 상태를 담으므로 `brc`/`nrc`가 항상 0이었고, 계약의 절반이 한 번도 대조된 적이 없었다(`impact m999`가 rc 2인데 "rc 0"으로 통과).

회귀 **348/348**(Linux 컨테이너). 신규 케이스 3건 포함. 코퍼스 파리티: 광산 346개 × 이식된 명령 7개 전부 일치(선언된 (광산,명령) 예외 2건 제외).

**`validate`는 바이트 도메인에서 돈다.** 콜드 리뷰가 CRITICAL을 하나 잡았다: **봉인(seal)이 위조된 인용을 통과시켰다.** 파일을 UTF-8로 읽으면 유효하지 않은 바이트가 U+FFFD로 접혀 **서로 다른 두 바이트열이 같다고 비교**되는데, 봉인은 정확히 바이트 비교이고 이 광산의 위조 방지 보증 그 자체다. CP949 자료에서 truth 쪽 한 단어를 바꾼 실측: bash는 `SEAL-QUOTE-MISSING` + `0 sealed · 1 seal FAILED`, 포트는 `1 sealed`에 진단 없음. **아니라고 답해야 할 때 그렇다고 답하는 보증은 없는 보증보다 나쁘다.** 그래서 `validate`의 읽기·비교·메시지를 전부 바이트로 옮겼다(`U`/`M` · `fmvB` · `latin1` 리더 · Buffer 출력). 부수 발견: 비-ASCII 리터럴을 담은 정규식도 바이트로 다시 써야 하고, 그건 **바이트 클래스**다(`LC_ALL=C` sed에서 멀티바이트 멤버는 바이트별로 클래스에 들어간다) — 놓쳤더니 `pass_completeness_*` 2건이 즉시 빨개졌다. 경위는 `REWRITE_PLAN.md` §4d.

**같은 리뷰가 잡은, 포트가 관대했던 두 자리** — 둘 다 양 플랫폼 bash가 **같은 답**을 내므로 선언된 CRLF 예외가 아니다. CRLF `verify-ledger.tsv`(bash `read`는 `\r`을 안 벗겨 모든 행이 `LEDGER-MALFORMED`)와 CRLF `.weavedoc/schema`(`sch_load`는 유지, `cfg_load`는 벗김 — bash 안에 규칙이 둘인데 포트가 하나로 합쳤다). **Windows 기본 `core.autocrlf=true`로 그냥 clone하면 나오는 파일이다.**

**진단 순서도 명세로 만들었다**: `material_ids`/`doc_ids`가 글로브라 출력 순서가 `LC_COLLATE`의 함수였고, en_US.UTF-8에서 **MSYS와 Linux가 서로도 안 맞았다.** `local LC_ALL=C`로 고정했다(§4e).

**이 라벨에는 `validate`의 Node 이식도 함께 들어 있다**(진단 92종). 배포 번들(`bin/weavedoc` + schema + 스킬)은 **바이트 그대로**라 라벨은 올리지 않는다 — Node 런타임은 6단계에서 번들에 들어간다. 실측: 광산 **349개**에 대해 `validate` 출력 전체 + 종료 코드 대조에서 선언된 CRLF 예외 1건 외 전부 일치. 회귀는 bash 채점 348/348, **Node 채점 304/348 — 실패 44건이 전부 `consecrate`·`retag`·`upgrade`(미이식, exit 3) 도달**이고 validate 귀책은 0. 자세한 경위는 `REWRITE_PLAN.md` §5.

---

## 2026-08-04.6

Node 이식이 **현행 bash 판의 결함 두 개**를 드러냈다. 둘 다 red-first 케이스와 함께 bash에서 먼저 고쳤다. **런타임 출력이 바뀌므로 번들 라벨을 올린다** — 같은 날짜 라벨로 다른 `bin/weavedoc`이 돌면 안 된다.

- **`attest`의 `standard` 값이 verify.md 미러에서 망가졌다.** 미러 줄이 `awk -v line=…`로 전달됐는데 **gawk는 `-v` 값의 이스케이프를 확장한다.** `standard`는 사용자가 주는 자유 텍스트라, Windows 경로 `C:\tools\std`가 `C:<TAB>oolsstd`로 박혔고 `a\nb`는 **미러 항목을 두 줄로 쪼개** 항목이 아니게 만들었다. 장부 행은 `printf -v`로 만들어 멀쩡했으므로 **같은 사실의 두 표면이 어긋났고**, stdout도 멀쩡해서 stdout만 보는 검사로는 잡히지 않았다. `retag`은 같은 이유로 이미 ENVIRON을 쓰고 코드에 그 이유가 적혀 있었다 — `attest`만 안 고쳐져 있었다. 케이스: `pass_attest_standard_verbatim_in_mirror`·`pass_attest_standard_newline_stays_one_line`.
- **truths 진단이 절대경로를 인쇄했다.** 나머지 진단은 전부 상대경로를 쓴다 — 설계가 아니라 런타임 내부의 불일치였고, 원인은 truths awk가 `FILENAME`을 그대로 쓴 것. 같은 결함이 머신마다 다른 문장으로 보고됐다. **읽어서 세지 않고 깨진 광산에 validate를 돌려 찾으니 2종이 아니라 4종**이었다(`FM-MISSING`·`SEAL-QUOTE-MISSING`·`FM-DUPLICATE-KEY`·`TRUTH-BODY-FRAGMENT`, 여기에 `SEAL-RETRACTED`·`SEAL-SPLIT-BLOCK`이 자료 경로를 함께 인쇄). 실광산 validate 출력의 절대경로가 **0줄**이 됐다.

회귀 **345/345**(Linux 컨테이너, 31초). 신규 케이스 2건 포함.

---

## 2026-08-04.5

**`mat_digest`가 플랫폼마다 다른 값을 냈다 — 검증 장부를 조용히 무효화하는 결함.** Node 이식 작업이 바닥 규칙을 bash 원본과 대조하다 드러났다.

- **결함**: `mat_digest`는 파일을 awk에 통과시키는데, **MSYS gawk는 `\r`을 벗기고 Linux gawk는 유지한다.** 그래서 **같은 자료가 플랫폼마다 다른 digest**를 냈다 — 실측: Echo `m001`(CRLF 950줄)이 Windows에서 `ebf43fc9…`, Linux에서 `5cf38845…`. digest는 "어떤 바이트가 검증됐는가"의 철자이고 모든 검증 판정이 이 숫자를 탄다. 즉 **git autocrlf 체크아웃 한 번이 검증 부채 전체를 되살린다.** `truth_digest`는 raw 바이트를 해싱하므로 영향 없음 — awk를 지나는 `mat_digest`만의 문제였다.
- **실피해 범위(추정 아님, 실측)**: Echo는 자료 30개 중 10개가 CRLF(m001·m012·m013·m016~m022)이고 digest가 박힌 m-행은 5개(m023~m027)인데 **교집합이 없다** — CRLF 자료가 전부 `legacy-unbound`라 지금은 안 물린다. 다만 저 10개 중 하나를 `attest`하는 건 평범한 검증 작업이고, 그 순간 함정이 발동한다. CI의 3-OS 레그도 CRLF 광산에서는 서로 다른 digest를 계산했다 — **픽스처가 전부 LF라 342개 케이스가 한 번도 못 봤다.**
- **수리**: awk 첫 규칙으로 `sub(/\r$/, "")`. **MSYS 답을 정본으로 삼는다** — 배포된 광산이 거기서 digest됐으므로 명시화해도 **기존 숫자가 하나도 안 바뀐다**(실측: m001·m023~m027 전부 수리 전후 동일). 첫 규칙이어야 하는 이유는 아래 fence·`status:` 매칭이 전부 `$0`를 다시 읽기 때문.
- **케이스**: 해시 상수를 박는 대신 **결과를 진술한다** — "검증된 자료를 다른 줄바꿈으로 다시 써도 stale이 되면 안 된다". Linux에서 red 실증(`1 stale · → stale: m001`), 수리 후 양쪽 green. 픽스처를 만들 때 awk·sed를 쓰지 않고 bash `read`/`printf`를 쓴다 — 그 둘이 바로 CR 처리가 갈리는 도구라, 그걸로 픽스처를 만들면 한쪽에서 아무것도 증명하지 못한다.

**남겨둔 것**: `truth_digest`는 줄바꿈에 민감하다(raw 바이트). 플랫폼 간에는 **일관**되므로 결함은 아니지만, 자료와 truth의 규칙이 서로 다르다는 뜻이다. Echo는 truth 269개 중 70개가 CRLF라 이걸 바꾸면 장부가 대량 무효화되므로 손대지 않았다 — 별도 판단 사항으로 남긴다.

검증: 회귀 **343/343**(Linux 전체 스윕, 신규 1) · MSYS scope 25·ledger 7·attest 2·verify 4·seal 14·consecrate 14 green · 이식 대조기 계속 일치 · doccheck ✓.

## 2026-08-04.4

**bash의 `read`도 로케일을 탄다 — v0.3.6 태그 run의 Linux 레그가 잡아낸 결함.** `2026-08-04.3` 태그에서 Windows·macOS는 통과했고 **Ubuntu만 실패**했다. 실패한 케이스는 이번에 새로 넣은 `pass_locale_scope_census_match` — **자기가 잡으라고 만든 것을 정확히 잡았다.**

- **결함**: 멀티바이트 로케일에서 bash `read`는 **유효하지 않은 멀티바이트 시퀀스를 담은 줄에 대해 아무것도 내놓지 않는다.** `IFS=$'\t' read -r a b` 형태도, `IFS= read -r l` + `${l%%…}` 형태도 마찬가지고, 데이터를 `LC_ALL=C cat`으로 통과시켜도 소용없다 — **읽는 셸의 로케일**이 결정하기 때문이다. scope의 `LROW` 맵이 `ko_KR.UTF-8`에서 **통째로 비었고**, 그래서 같은 광산이 `LC_ALL=C`에서는 digest-bound, ko에서는 전 자료 unverified로 나왔다. 장부의 자유 텍스트 `standard` 열이 바로 그런 바이트가 들어오는 자리다(한국어 콘솔의 CP949).
- **왜 로컬 스윕은 green이었나**: **MSYS는 재현하지 않는다.** 로컬 342/342와 Linux 341/342가 동시에 참이었다. §3의 로케일 정책이 "콘텐츠를 파싱해 판정을 내는 **awk**"만 다루고 **bash 자신의 리더**에는 조항이 없던 것이 원인 — 4차 리뷰의 콜드 리뷰어도 "material 레인은 bash `while read`라 바이트 정확하다"고 판정했고 그건 MSYS에서만 참이었다.
- **수리**: `cmd_scope`에 `local LC_ALL=C` — 명령 전체를 바이트 의미론으로. scope는 순수 판정 계산이고 프로젝트 텍스트를 렌더링하지 않으므로 명령 단위가 정직한 범위다. **최상위 blanket `export LC_ALL=C`는 계속 기각** — 스크립트 상단 v0.3.1 주석대로 retag의 한국어 gsub를 깨뜨린다.
- **탐침 결과(범위 한정)**: 같은 CP949 바이트를 truth frontmatter 값에 넣고 `validate`를 두 로케일에서 돌렸을 때는 **판정·`examined:` 모두 동일** — 노출은 scope의 ledger 경로에 한정된다. 다만 스크립트에는 데이터를 읽는 bash `read` 루프가 20개 넘게 있고, 그 전수 감사는 하지 않았다. **이 클래스가 닫혔다고 주장하지 않는다**(§10 후보).
- **케이스 보강**: 두 로케일 비교를 **stdout만** 대조하도록 바꿨다. stderr에는 gawk의 "invalid multibyte data" 알림과, ko_KR 로케일이 생성되지 않은 머신에서는 bash의 setlocale 경고가 섞인다 — 그대로 두면 *의견 불일치*가 아니라 *로케일 부재*로 케이스가 실패한다. `pass_locale_emoji_claim`이 명문화해 둔 안전 저하 성질(로케일 없으면 C로 떨어져 일치)을 이 케이스도 갖게 됐다.

**스윕 속도 실측(사용자 질문)**: 같은 342케이스가 **MSYS 36분47초 vs Linux 컨테이너 9초(약 245배)**. 로컬 호출 1회의 고정 floor가 MSYS에서 **2,980ms**인데 그중 파싱은 `bash -n` 기준 **~600ms**뿐 — 나머지는 기동 시 fork 비용이다. 즉 스윕이 느린 건 케이스 수나 스크립트 크기가 아니라 **MSYS fork**다. Ubuntu CI의 `regression-linux` job도 전체 suite를 **40초**에 끝낸다(실측, run 30863986184).

검증: 회귀 **342/342 on Linux(9초)** · MSYS scope 25·locale 4·census 11·ledger 7·json 4·verify 4 green · doccheck ✓.

## 2026-08-04.3

**4차 cold review 잔여 — 반나절 위생 패치.** 4차 리뷰가 P0 3건이라 했으나 재판정 결과 **심각도 인플레이션**으로 결론: 손 편집·조건 결합으로만 열리는 틈이고 긴급하지 않다. 다만 수리가 싸고 방치하면 원칙이 장식이 되므로 전부 고쳤다. 이번 라운드부터 **새 작업 규율** 적용 — 커밋 전 자기-적대 체크리스트(계산-소비 순서 · 실패 분기 전수 · 관용×noise 합성 · 로케일/플랫폼 · m/t·validate/scope 대칭), **수정 자체를 공격하는 케이스**, 침습 유닛은 **커밋 전 콜드 서브에이전트 diff 리뷰**.

- **scope 격리 비대칭 (유닛 1)** — `LROW` 맵이 unknown-verdict 격리 **앞에서** 만들어져, truth 레인은 필터된 장부를 쓰는데 material 레인만 격리 전 행을 읽었다. 오타 난 verdict가 자료에서는 digest-bound로 세이고 truth에서는 "아무것도 보증 안 함"으로 세이던 상태. 맵 구축을 필터 뒤로.
  **콜드 diff 리뷰가 이 수정의 부작용을 잡았다**: 격리가 v1 `status: verified` 폴백을 열어, 바이트가 바뀐 자료가 `stale`(빚)에서 `legacy-unbound`(빚 아님)로 **내려갔다** — 오타 하나가 할 일을 줄인 것. **§11 결정(사용자 2026-08-04): 격리 = 증거 없음.** 격리 행은 유닛을 곧장 unverified로 보내고 더 약한 폴백을 열지 않는다. **m·t 두 레인 동일** — truth 레인의 같은 선재 구멍(markdown `## Verified units` 언급이 격리 행을 legacy-unbound로 구제하던 것)도 같은 커밋에서 닫았다. 기각: 폴백 유지(오타가 빚을 줄임) · verdict만 불신하고 digest 유지(격리의 뜻이 둘이 됨).
- **gaps noise가 bullet 단위 (유닛 2)** — 배포된 플레이스홀더 bullet을 그대로 두고 **들여쓴 continuation에 실제 내용을 쓴 항목이 0건으로** 세였다. `required`가 자기가 사려던 바로 그 부채를 통과시킨 것. 판정을 **논리 entry(bullet + continuation 묶음)** 단위로 옮기고, bullet 규칙의 **자기 remainder 스펠링을 그대로 재사용**(둘째 파서 금지). entry당 1건 계상, fail-closed.
- **consecrate validate-실패 분기 (유닛 3)** — abort·mv-실패 분기는 marker를 지우기 전에 postcondition을 검증하는데 이 분기만 안 했다. `rm -rf "$fin"`의 결과를 믿었고, **복원할 원본이 없는 최초 consecration**에서는 final 자리를 한 번도 보지 않고 marker를 지웠다 — 거부된 **미검증** candidate가 final 이름을 달고 아무 흔적 없이 남는다. 세 분기 한 규칙. 고장 주입 케이스(`rm` 셰임)로 red 확인.
- **FM 값 규칙 단일화 + 로케일 잔여 (유닛 4)** — scope의 truth 분류기가 **사설 status 파서**를 들고 있었고 그건 따옴표를 벗기지 않았다: `status: "retracted"`가 validate에는 tombstone, scope에는 **live**. census는 같은 규칙의 세 번째 사본. `FM_KV_AWK`가 `fmkey`/`fmval`을 노출하고 셋 다 그걸 쓴다(`emitkv` 동작 불변).
  로케일 핀(§3 정책: 콘텐츠 파싱 awk는 `LC_ALL=C`, retag 재작성 awk만 문서화된 예외): scope truth awk · `mat_digest`(**digest에 들어갈 바이트를 고르는 awk** — 모든 검증 판정이 이 숫자를 탄다) · census status awk · scope 격리 awk 2개 · 공유 마크다운 리더 5종(`nocomment`·`comment_balanced`·`section_body`·`section_body2`·`section_all` — gaps/review/verify/coverage가 전부 이걸 쓴다).
  **그리고 awk가 아니라 grep 하나**: `strows`가 장부를 무핀 `grep -E '^t[0-9]'`로 잘랐다. 장부의 자유 텍스트 `standard` 열은 유효하지 않은 UTF-8을 담을 수 있고(한국어 콘솔이 CP949로 쓴다), GNU grep은 그런 스트림에 멀티바이트 로케일에서 **`Binary file (standard input) matches` 한 문장**을 돌려준다. scope는 "검증된 truth 0개"로 읽고 markdown 장부에서 부채를 재구성하며 **그 문장에서 유령 id를 만들어냈다**. 픽스처 실측: 같은 광산이 `LC_ALL=C`에서 `1 verified (digest-bound)`, `ko_KR.UTF-8`에서 `0 verified · 1 legacy-unbound`. `vids`(사람이 쓴 `## Verified units` 산문)에 같은 핀.
- **문서·CI 정합 (유닛 5)** — 계획서 상태줄이 "다음: v0.3.4 · macOS census 4건"으로 네 릴리스만큼 스테일 · **§9 완료조건은 macOS best-effort, §11은 required로 자기모순**(승격 커밋이 체크리스트 줄을 빠뜨림) · `tests/README`가 3-OS를 push/PR에서도 도는 것처럼 읽힘(실제는 tag·dispatch 한정) · clean-worktree 스텝에 `if: always()` 없음 — **두 job 모두**. 스윕이 실패한 run이야말로 트리가 더럽혀졌을 가능성이 가장 높은데 바로 그때 검사가 건너뛰어졌다.

검증: `bash -n` 통과 · 회귀 **342/342**(-j3 클린 완주 **36분 47초**, 신규 10 — 전부 red-first 확인, 유닛 1·4는 엔진을 임시 되돌려 red 재확인) · 수정을 공격하는 케이스 4건(폴백 경계 · entry당 중복 계수 · 플레이스홀더 continuation · stale digest) · scope/census가 C와 ko_KR.UTF-8에서 **바이트 동일** 실측 · doccheck ✓.

스윕 실측 갱신: 342케이스 -j3 = **36m47s**(직전 332케이스 31.5분 대비 케이스 10개 증가분). fork 직렬화 지배는 그대로.

## 2026-08-04.2

**P1 2단계 + 로케일 독립 판정 복원(잠복 결함 — 실광산이 곧 밟을 지뢰였음).**

- **로케일 의존 판정 (P0급 잠복)**: gawk 5.0이 UTF-8 로케일에서 이모지(🔴🟡🟢) 든 claim 줄을 오독해, 같은 광산·같은 bin이 **ko_KR.UTF-8에서는 FM-MISSING 5건, LC_ALL=C에서는 전체 통과** — 판정이 셸이 물려받은 로케일에 의존했다. Echo의 최근 truth들이 정확히 이 모양이라 다음 validate가 밟을 상태였다(v0.3.4 포함 기존 전 버전 잠복; 세션 로케일이 바뀌며 드러남). 콘텐츠를 파싱해 판정을 내는 awk 전부에 `LC_ALL=C`(바이트 의미론) 핀 — 패턴은 전부 ASCII고 한국어는 바이트 동등성으로만 흐르므로 정확하며, retag의 재작성 awk만 문서화된 예외로 남긴다. 소규모 재현 확보(케이스 `pass_locale_emoji_claim` — 구식 bin에서 red 실증).
- **P1 2단계**: Echo validate **32s → 13~18s** — coverage용 (id,source) 쌍을 fm 캐시에서 구성(전용 awk의 268파일 재독 제거) · verify 필수 절 검사(8회 bash 전체 순회) → awk 1회 · Human queue 항목 검사(bash 루프 + open 항목당 sed) → awk 1회. 필드 리포트 대비 누적: **155s → 13~18s**.
- **macOS 전체 green**: v0.3.4 태그 run에서 census 4건 포함 331/331 — P1의 index 대조 재작성이 quartet을 부수효과로 해소. §7.2/§11의 되돌림 조건("census 4건 해결 시 required 승격 재상정") 발동 — 승격 여부는 사용자 결정 대기.
- **스윕 병렬 실측**: 332케이스 -j6 ≈33분 vs **-j3 ≈31.5분** — 병렬도가 총시간을 바꾸지 못함 = MSYS fork 전역 직렬화 지배 확증(§10 후보 갱신: 유효 수단은 호출 수·파스 floor 축소 또는 Linux 위임).

검증: `bash -n` 통과 · 회귀 **332/332**(-j3 클린 완주 31.5분, 신규 1) · 세 로케일 판정 동일 실측 · doccheck ✓ · manifest 2회 동일.

## 2026-08-04.1

**필드 리포트(notes/FIELD-2026-08-03) 5건 전부 반영 — P1 단일 패스 접기(실광산 −79%) + 소비자 조회면 결함 D1~D4.** Echo 실전 검증 사이클의 T5 소비자 렌즈가 낸 리포트를 §7 순서 그대로: fixture → P1 → D1+D4 → D3(§11 결정 선행) → D2.

- **P1 — validate 155s→32s(실광산 자료30·truth268, 3회 median · −79.4%), 합성 60-truth 47s→8s(−83%).** 항목 수에 비례하던 spawn을 전부 제거: truth당 basename+canon_id+awk 3-fork → 배치 awk 1회 · 재료당 `$(fm)` ~12회 → fmv(REPLY) · 전 파일 frontmatter 일괄 프리로드(`fm_preload`, 값 규칙은 `FM_KV_AWK` 한 벌 공유) · `$(sch)`×34/`$(cfg2)`×14 → 배열 직접 · index↔파일 대조 파이프라인 → bash 맵. **검사 규칙 무변경** — 같은 광산에서 문제 목록·종료 코드·`examined:` 동일. 측정 중 실물 결함 둘: `pipes()` 이중 정의(echo|tr판이 fork-free판을 몇 달간 덮고 있었음), v0.3.2 ledger digest 검사의 행당 printf|grep(246행×2fork≈15s — 자기 회귀).
- **D1 — index.md/tree.md가 `pull`과 같은 소비자 라벨을 싣는다**: `truth_labels()` 공유 함수 하나(둘째 사본 금지), ` ··` 구분자 뒤 라벨, `pull`은 매칭 전에 라벨 꼬리를 벗김(라벨 산문은 출력이지 검색어가 아님 — "evidence"를 pull하면 전 라벨 truth가 잡히는 것 방지). 진입 경로에 따라 소비자가 받는 사실이 달라지던 결함 종결(계획본 앨범 스펙이 tree.md에서 발매 사실로 읽힌 실사례). 기존 광산은 `reindex` 1회로 라벨 획득.
- **D4 — 부분 폐기(resolution.scope) 행에 `[출처]`+라벨 전체** — READ.md 규칙 2가 소비자를 보내는 바로 그 살아남은 절반이 무라벨로 출력되고 있었음(Echo t040, 2026-08-01부터 open 항목). 전체 폐기 행은 의도적으로 그대로(후계자를 따라가라는 행).
- **D3 — `resolution.reason` 인용부호 강제**(§11 결정 2026-08-04): map이 항상 `"…"`로 쓰고, validate는 위험 형태(새 키를 열지 않는 쉼표를 품은 무인용)만 `RES-REASON-UNQUOTED`로 **경고**(비차단 — 배포 광산이 red가 되지 않게; 차단 승격은 schema 3 후보로 §11 기록). Echo t245의 정정 부기가 YAML 절단선 아래로 사라진 실사고가 동기.
- **D2 — 표 본문 truth의 `↳ sealed:` 미리보기가 "머리행 — 표 N행, 전문은 truths/id.md"** — 러닝타임이 표 본문에 다 있는데 "광산에 길이 정보가 없다"고 판단한 실사례. 산문 미리보기는 불변.
- 합성 벤치 fixture **`mkscale`**(자료8·truth60, 전 truth 축자 인용) + `acct_scale_snapshot` — perf-baseline의 "250-truth fixture 추가 예정" 잔여 과제를 닫음.
- **스윕 실측 기록**: 전체 회귀 331케이스 = 이 머신(MSYS)에서 ~33분 연속 실행(06:52→07:25, 결과 mtime 곡선으로 확인). P1은 스윕을 거의 돕지 못함 — 스윕 케이스의 광산은 1-truth라 항목 비례 최적화의 수혜가 0에 가깝고, 지배 항은 **호출당 고정 floor(3,300줄 파스+고정 파이프 ≈3-5s) × 실명령 ~500회 × MSYS fork 전역 직렬화(-j6가 사실상 직렬)**. 그 직렬화의 물증: 경합 창에서 유일하게 실패한 케이스가 `fork: Resource temporarily unavailable`로 자식이 죽은 pass_locales(한산 후 단독 PASS). 스윕 가속은 P1과 별개 작업(하네스 상주화·케이스 배칭·Windows -j 하향·Linux CI 위임 관행)으로 §10 후보에 기록.

검증: `bash -n` 통과 · 회귀 **331/331**(신규 8, 전부 red 확인 후 구현; pass_locales는 fork 고갈 크래시 후 단독 재실행 PASS) · doccheck ✓ · manifest 2회 동일 · Echo 사본에서 `examined:` 동일·rc=0 유지.



**v0.3.3 — 3차 cold review: 새 안전장치 자체의 구멍을 닫습니다.** 이번 P0 4건 중 2건이 v0.3.2에서 추가한 보호장치의 결함이었습니다(지난 라운드가 v0.3.1 메커니즘의 수명주기를 지적했던 것과 같은 클래스가 한 층 아래에서 반복). 전부 재현 케이스 선행으로 수리했습니다.

- **gaps 잔존 fail-open 4종 (P0-1)** — ① 들여쓴 산문 전체가 "연속행"으로 통과하던 것 → 연속행은 **bullet 뒤에서만** 합법(상태 기반 스캔), ② placeholder 대괄호를 남긴 **진짜** gap(`- [<reference>] …` + 내용)이 노이즈 필터에 걸려 0으로 세이던 것 → **remainder decides**(review 항목과 같은 재정), ③ 미종결 `<!--` 뒤에 숨은 gap → `comment_balanced`를 gaps.md에도 적용, ④ `# Accepted` 부재 → 두 절 모두 필수. countlines의 KNOWN LIMIT이 `required` 아래서 load-bearing이 된 사례입니다.
- **환경변수 주입 (P0-2)** — consecrate의 validate 예외를 **함수 인자**로 교체. bash가 시작 시 환경변수를 셸 변수로 승계하므로 `WD_CONSEC_DOC=d1 weavedoc validate`가 외부에서 예외를 자작할 수 있었습니다("동적 스코프라 export 안 된다"는 나가는 방향만 본 판단). dispatch가 validate 인자를 거부하므로 CLI 경로로는 닿지 않습니다.
- **INT 창 (P0-3)** — `mv cand fin` 직후~`stage="placed"` 사이 INT면 candidate가 남고 marker만 지워져 **미검증 final이 green**. stage 승급을 각 변경 **앞**으로 옮기고, abort·모든 실패 분기는 **복원 postcondition을 확인한 뒤에만** marker를 삭제합니다(복원 미완 → marker 유지 → validate 차단). marker 생성은 noclobber 배타(동시 실행 race), doc-id는 경로 조각 거부(consecrate·seal-review), 복구 안내는 **compare-first**(swap 전 crash면 final 자리가 원본이라 "final 삭제"는 틀린 지시), fsync 없음을 문구에 명시.
- **ledger 파서 이원화 (P0-4)** — scope는 3열 이상이면 읽고 validate는 6열을 요구해, 절단된 attest 행이 scope에서 digest-bound로 세이면서 validate는 차단했습니다. `LEDGER_ROW_AWK` 하나로 통일(6열·digest·round·standard·실달력 날짜), 거부된 행은 scope가 **표시 후 무시**.
- **재개 migration lane 분리** — v0.3.1이 남긴 출처 없는 m-id 행이 coverage에 잡혀 올바른 `v1-material-frontmatter` 행 생성을 막던 것 → material 레인 coverage는 출처 토큰(또는 실제 verdict)만 인정. scan·apply 양쪽.
- **`^---` 오인** — `---note`가 느슨한 사전검사를 통과해 **seal을 쓰지 않고 성공 메시지**를 내던 것 → 정확히 `---`만. migration 6b도 동일하게 조여, `---note` review는 prepend 경로로 가 마이그레이션 가능 상태를 유지합니다.
- **version 행렬 닫힘** — `version: banana`가 숫자 검사를 건너뛰어 "already at schema 2" exit 0이던 것 → 각 레코드는 1 또는 현재 schema만, 그 외 거부.
- **draft 단계 구조 불변식** — tuple 완전성·kind enum·marker 공존은 final 없이도 검사(같은 변조가 한 라운드 먼저 보임). digest/context **강제**와 seal 카운트는 consecrated 옆에 유지 — 라운드 사이 draft 편집은 refine의 정상 흐름이라 하드 블록하면 안 됩니다.
- **로스터 3키** — `review.enum.reviewed_kind`, `verify.ledger.origin.{material,truths}`. sch_load가 파일 전체를 읽어 동작에는 영향 없었지만, 선언-사용 드리프트는 로스터가 존재하는 이유 그 자체입니다.
- 문서: FORMATS(register 문법·consecrate 계약·단일 ledger 파서·구조 불변식 단계 독립)·UPGRADING(version 행렬·lane 재개)·PLAN 상태 블록 구조 정리(`git diff --check v0.3.2..HEAD` 통과).

검증: `bash -n` 통과 · 회귀 **323/323**(신규 13, 전부 red 확인 후 수리) · doccheck ✓ · `git diff --check` ✓(범위 검사 포함) · manifest 2회 동일.



**v0.3.2 — 2차 cold review의 P0 3건과 고우선 잔여를 전부 닫습니다 (8단계 합의안, 실패 케이스 선행).** v0.3.1 리뷰가 정확히 지적한 대로, 이번 구멍의 두 개는 v0.3.1이 만든 메커니즘 자체의 수명주기였습니다 — `review_legacy`는 도입됐지만 닫히지 않았고, dual-final은 validate에만 막혀 있었습니다.

- **upgrade는 v1 전용 (P0-1)** — version 레코드가 하나라도 1일 때만 실행(OR: 중단된 apply의 재개 보존), schema >2는 fail-closed("newer than this runtime"), v2 광산은 스캔 없이 "nothing to do". seal을 지운 v2 광산에 `--apply`가 `review_legacy`를 찍어 **변조를 이력으로 세탁**하던 경로가 근원 차단 — scan의 review-legacy 항목 자체도 v1 게이트(ledger 이관과 같은 게이트를 이 항목만 안 걸고 있었음).
- **marker 수명주기 (P0-1b)** — `seal-review`가 봉인 시 `review_legacy`를 **제거**(재봉인된 review는 v1 이력이 아님), marker+seal 공존은 `GATE-SEAL-MARKER`(신규 코드) 차단 — 남겨두면 "나중에 seal만 지우면 legacy로 강등"이 상비됩니다.
- **seal tuple all-or-none (P0-1c)** — kind/digest/context 중 어느 진부분집합도 v2에서 `GATE-UNSEALED`, `reviewed_kind`는 enum 검사. digest 없는 잔여 필드도 marker로 구제되지 않습니다.
- **dual-final consecrate 사전 거부 (P0-2)** — 기존 consecrate는 `final/`만 backup하고 `final.md`를 무백업 덮어쓴 뒤, dual 상태가 사라진 광산을 검증하고 성공 경로에서 backup까지 삭제 — **두 기존 산출물 모두 파괴, exit 0**. 이제 첫 write 전에 거부(validate의 `GATE-DUAL-FINAL`과 같은 판독).
- **gaps 문법 fail-closed (P0-3)** — `required`에서 중복 `# Open`/`# Accepted` heading과 산문 항목은 `COMP-MALFORMED`(빈 첫 Open 뒤 두 번째 Open의 항목이 보이지 않던 것, 산문 gap이 0으로 세이던 것). 들여쓴 연속행·HTML 주석은 문법에 포함. 계수는 section_all(레벨 무관)로.
- **fm 없는 v0.1 review 마이그레이션** — fm 블록을 새로 prepend. 기존엔 scan이 marker를 약속하고 apply가 못 넣어 post-validate rollback — 그런 광산은 영구 마이그레이션 불가였습니다.
- **내구 in-flight marker** — `.consecrate.inflight`를 **첫 final 변경 전 생성, 최후 삭제**. 최초 consecration은 `.final.bak`이 없어 hard kill(SIGKILL/전원)이 무검증 candidate를 흔적 없이 final에 남겼습니다 — 성공한 실행과 디스크상 구분 불가. validate가 marker/bak에 `CONSEC-INTERRUPTED`(신규 코드)로 fail-closed(유일한 예외: consecrate 자신의 in-process validate, **동적 스코프 local**로 해당 doc 한정 — export 아님). 모든 cp/mv 명시 검사. trap은 첫 mv 앞 + stage 가드(단일 파일 doc은 `$oldfin`과 `$fin`이 **같은 경로**라, 이동 전 abort가 보호 대상을 지울 뻔한 함정을 구현 중 자체 발견). 보증 문구 정직화: INT/TERM은 자동 복원, hard kill은 감지 후 수동 복원.
- **이관 축 교정** — t행은 `## Verified units`에서(origin=`v1-truths-ledger`), material행은 자료 자신의 v1 `status: verified`에서(origin=`v1-material-frontmatter`). Verified units의 m-id 언급은 추출 범위이지 변환 판정이 아닌데(WD-COR-001) 0.3.1 migration이 그 계약을 ledger 문에서 다시 열어 **필수 검증 부채를 비차단 legacy로 강등**시켰습니다. scope 판독은 의도된 비대칭: 출처 토큰 없는 m행은 **표시 후 무시**(자료 fm으로 fallback — upgrade를 다시 못 타는 기-이관 광산의 런타임 fail-safe 교정), t행 `-`는 grandfather(truths 레인은 처음부터 옳은 레인). UPGRADING에 영향 판별식과 attest last-row-wins 교정 절차.
- **ledger 행 형식 fail-closed** — 정확 6열(attest가 항상 6열을 쓰므로 이탈은 손 편집), digest 64-hex|`-`, round 정수|`-`, standard 비어있지 않음(출처 토큰 자리), 실제 날짜 — 전부 `LEDGER-MALFORMED`.
- **mk_v2 실패 승격 + v2 pass 배터리** — suite는 `set -e`가 아니라 `|| true`의 조용한 실패가 모든 v2 케이스에 unsealed 광산을 건네고 strip_seal 계열을 엉뚱한 이유로 통과시킬 수 있었음 → `bad()` 승격. `pass_gate_v2_sealed_clean` · `pass_consecrate_v2_e2e`로 pass 쪽도 고정.
- **macOS best-effort 결정 + trust boundary** — §11에 결정 기록(되돌림 조건: census 4건 해결 시 required 승격 재상정), README·WORKFLOW·tests/README·CI·§7.2·§9 한 문구. FORMATS에 신뢰 경계 명문화: 저장소 작성자와 runtime을 신뢰한다 · digest는 변경 결속이지 작성자 인증이 아니다 · **지원 명령은 자동 downgrade 경로를 만들면 안 된다**(v0.3.1 seal 세탁이 정확히 이 클래스).
- scope `--json` materials에 `originless_rows_ignored` 추가(additive, §11 JSON 정책). 이연 기록: candidate-aware validate 전면 재설계, failed 행의 바이트 변경 시 stale 재라벨.

검증: `bash -n` 통과 · 회귀 **310/310**(신규 26, 전 케이스 red 확인 후 수리) · doccheck ✓ · `git diff --check` ✓ · manifest 2회 동일(아래 커밋에서 확인).



**v0.3.1 — cold review가 연 게이트를 닫습니다.** v0.3.0 직후의 외부 cold review가 핵심 보증을 우회하는 false-green 6종을 실증했고, 전부 실물 확인 후 수리했습니다. 리뷰가 이 도구의 방법론을 이 도구에 적용한 결과이며, 그 지적이 옳았습니다.

- **review seal 강제 (P0-1)** — v2 광산에서 seal 필드를 지운 review+final은 이제 `GATE-UNSEALED`로 차단됩니다. 절반만 지운 것(context digest만 삭제)도 동일. **v1 광산만이 legacy**이고, v2의 부재는 변조입니다. 수리 중 실서열 버그도 자체 발견: SCHEMA_V1 플래그가 문서 검사 *이후*에 계산되어 진짜 v1 광산까지 차단됐던 것 — 플래그를 validate 서두로 이동.
- **인용 파싱 (P0-1b)** — `cited_truths: ["t001"]`의 따옴표가 context manifest에서 해당 truth를 조용히 누락시키던 것을 listfield 파싱으로 수리.
- **dual-final (P0-1c)** — `final.md`와 `final/`이 동시에 존재하면 `GATE-DUAL-FINAL` 차단(하나만 digest 검사되던 구멍).
- **consecrate 중단 안전 (P0-2)** — 잔존 `.final.bak` 감지 시 **거부**(기존엔 재실행이 유일한 원본 복구점을 삭제), 검증 창에 INT/TERM trap을 걸어 중단 시 candidate 제거+원본 복원. swap→validate→promote 순서 자체는 §5.3 설계 그대로 유지.
- **completeness fail-closed (P0-3)** — Open 절 없는 gaps.md(빈 파일 포함)는 `COMP-MALFORMED` 차단: 형식 없는 레지스터는 "돈 적 없는 워런티"와 같은 규칙.
- **migration 판정·충돌 (P0-4·5)** — `passes 1/2`는 **미완의 증거**로 verdict를 얻지 못하고, verdict-manual 행이 남아 있으면 apply가 **스탬프 전에 전체 거부**(멱등성 보존: 미완 이력이 부채에서 사라지는 일 없음). `t01.md`+`t1.md`가 같은 t001로 정규화되는 쌍충돌을 적용 전 검출.
- **ledger fail-closed (P0-6)** — 사이드카 verdict가 닫힌 enum(verified|failed|legacy-unbound) 밖이면 validate가 `LEDGER-VERDICT`로 차단하고 scope는 분류 전에 격리("cover nothing"으로 이름 찍음). `verifed` 오타가 digest 비교로 흘러 bound로 세어지던 fail-open의 종결.
- **로케일 결정론 (macOS 5건의 원인)** — UTF-8 로케일에선 NBSP가 `[[:space:]]`에 들어가 같은 바이트가 머신마다 다른 판정 경로를 탔습니다. bin 전역 `LC_ALL=C` 핀으로 바이트 의미론을 고정 — 프로젝트 언어 산문은 불투명 바이트로 통과, 패턴은 전부 ASCII. macOS 검증은 CI dispatch로.

검증: 로컬 전수 283/283 + doc-sync 1(VERSION 확정 후 단독 PASS) = 284 GREEN · 신규 케이스 10종 · 자체 발견 결함 3(SCHEMA_V1 순서 · v2 봉인↔migration 충돌→review_legacy 마커 · 캐시가 쓰기-후-재검증 오염→validate 진입 시 리셋) · 통합 판정은 CI Ubuntu 전수 + dispatch full matrix(macOS NBSP 수리 검증 포함).

잔여(기록): macOS 269→280 — NBSP 수리 검증 완료, 남은 4건은 전부 census의 index 파싱 계열(로컬 재현 불가, macOS 셸 필요). §7.2 non-blocking 유지, 승격/철회 결정은 이 4건 해소 후.

## 2026-08-02.16

**진단 계약 완성 + 나머지 `--json` (단위 11b) · raw source 고지 (WD-SEC-001).**

- **awk 내부 진단까지 전부 코드화** — truth·conflict·resolution·coverage·seal 계열 45곳이 `[CODE] ` 프리픽스를 달고 `emit_probs` 라우터로 합류합니다. 이제 **코드 없는 진단은 shell·awk 어디에도 없습니다**(`meta_uncoded_ratchet`가 shell 0 고정).
- **`.weavedoc/FORMATS.md`에 diagnostic code 표 신설(86개)** — 코드가 계약, 산문은 표현임을 명문화. **`meta_diag_code_table`이 양방향 드리프트를 차단**합니다: 바이너리가 표에 없는 코드를 내면 실패, 표가 바이너리에 없는 코드를 적어도 실패. 문서와 코드가 갈라질 수 없습니다.
- **`scope --json` · `version --json` 추가** — scope는 다섯 증거 등급을 카운트와 **id 배열**(`owed`)로 함께 내보내 소비자가 바로 행동할 수 있고, version은 bundle·fingerprint·schema_version을 구조화합니다.
- **WD-SEC-001 — init이 raw source의 Git 포함을 명시 고지합니다**: `.ignore`는 검색 방패일 뿐 접근 제어도 Git 제외도 아니며, `materials/*/source.*`는 커밋되어 히스토리에 남는다는 사실과 선택지(비공개 저장소 / 광산 자체를 Git 밖에 / gitignore 하되 감사 추적 상실 감수)를 사용자에게 말하도록 스킬에 못박았습니다.

검증: 신규 케이스 4(json_scope·json_version·diag_code_table·+11a분) 로컬 GREEN — 표 케이스는 첫 실행에서 자기 grep 패턴 결함(awk 형태 미인식)을 잡아 수정 후 통과 · 전수는 CI.

## 2026-08-02.15

**진단이 계약이 됩니다 — 안정 diagnostic code + `validate --json` (WD-CLI-002/QA-003, 단위 11a).**

- **코드 체계**: `AREA-SLUG`(예: `GATE-FINAL-DIGEST`, `SEAL-QUOTE-MISSING`, `VER-DISAGREE`) — **코드가 계약이고 영문 산문은 표현**입니다. 사람 출력엔 `[CODE]` 프리픽스(인용·grep 가능), 이번 웨이브로 shell 측 진단 71/73곳 코드화(잔여 2는 라우터 내부 = 실질 0). `meta_uncoded_ratchet`이 shell 측 0을 고정 — 코드 없는 prob는 이제 suite가 거부합니다.
- **`validate --json`**: stdout에 JSON 객체만 — `output_schema_version:1`, bundle, schema_version, result, problems, `examined`(seal/tombstone/gate/review-seal 카운트 전부), `diagnostics:[{code,message}]`, `warnings`. exit 규약 불변(0 pass · 1 fail). config unknown-key 경고도 `warn()` 수집기로 승격(`CFG-UNKNOWN-KEY`).
- awk 벌크 경로(truths·coverage awk)는 `emit_probs` 라우터로 합류 — 대표 진단 `SEAL-QUOTE-MISSING`은 1차에 포함, 나머지 awk 내부 타입과 scope/version/upgrade의 `--json`, FORMATS 코드표는 **단위 11b**로 명시 잔여.

검증: json 2 · ratchet 1 · human-code 1 · **gate 88/88**(프리픽스가 기존 단언 무손상) 로컬 · 전수는 CI.

## 2026-08-02.14

**document half의 E2E 척추 (WD-E2E-001).** `e2e_` 카테고리 신설 — 개별 판정이 아니라 **시퀀스**를 검증합니다: 문서 하나가 plan → draft → clean review → seal → consecrate를 실제 명령 흐름으로 통과하고, 관절마다 단언이 붙습니다.

- `e2e_single_document` / `e2e_multi_document` — 단일 파일과 draft/ 트리 각각 탄생부터 봉인된 validate까지.
- `e2e_stale_context_recovery` — 봉헌된 초록 → 인용 truth의 claim 변경 → hard red("review no longer describes this mine") → 재-seal → 다시 초록. 신선도의 왕복 전체.
- `e2e_block_repair_{contradiction,unsupported,missing-required}` — 세 kind 각각: gate가 이름으로 거부 → **거부가 final을 남기지 않음을 단언** → 수리 → 재-seal → 봉헌.
- `e2e_user_answer_chain` — ask 루프의 산출물 사슬(사용자 답변 → user-answer material → truth → 인용)이 통째로 validate·consecrate를 통과.
- `e2e_open_queue_consecrates` — 2026-08-01 재정을 시퀀스로 고정: 열린 Human queue는 기계의 봉헌을 막지 않는다(고지·go-ahead는 스킬의 의무, 한 층 위).

이 케이스들이 커버하지 **못하는** 것도 명시합니다: AI가 무엇을 쓸지 결정하는 절반 — 스킬 주도 실전 1회는 남은 과제로 플랜에 기록.

검증: e2e 8/8 첫 실행 GREEN · 전수는 CI.

## 2026-08-02.13

**Phase 5 개시 — preflight와 "문서≠코드"의 기계 검사.**

- **preflight (WD-CLI-001 마지막 항목)** — bash ≥ 4를 **첫 `declare -A` 이전에** 검사합니다: 3.2에서는 그 줄이 에러를 내고도 실행이 계속되어 배열이 스칼라처럼 조용히 굴러가는데, 정확히 그 은닉 실패를 끝냅니다. GNU sed/awk 검사는 validate와 쓰기 명령에서만(fork 2개 — 가벼운 읽기에 쓰지 않음; BSD 도구는 실패하지 않고 **조용히 다르게** 동작하므로 더 나쁨).
- **`tests/doccheck.sh` 신설 + `meta_doc_sync` 케이스** — dispatch ↔ README ↔ bin 헤더 주석, VERSION ↔ CHANGELOG 최신 항목이 한 사실인지 기계 검사. 첫 실행에서 곧장 lang·locale 미문서화(WD-DOC-001 잔여)를 잡았고, 두 번째 실행에서 이 번들의 VERSION/CHANGELOG 불일치를 잡았습니다 — 자기 일을 두 번 증명한 셈입니다.
- **문서 정합(WD-DOC-001)** — README 상단 요약을 dispatch 전체(16 명령)와 동기화, VERSION의 "날짜 비교" 안내를 fingerprint·schema 기준으로 교체, lang·locale 문서화, WORKFLOW에 bash≥4+GNU 요구사항 명시, "~220-truth" 시점성 숫자를 무시점 표현으로.

검증: doccheck GREEN · 신규 meta 케이스 포함 그룹 로컬 · 전수는 CI.

## 2026-08-02.12

**경계가 단단해졌습니다 — Phase 4 종료 (WD-IO-001 + WD-CLI-001).** 쓰기는 트랜잭션이 됐고, 입력의 가장자리는 추측을 멈췄습니다.

- **retag가 트랜잭션입니다** — 대상 경로 guard → 첫 수정 전 파일별 스냅샷 → 적용 → reindex → **full validation** → 실패 시 전량 원복 + 인덱스 재동기("rolled back"까지 케이스가 원문 tags로 증명). 미지의 3번째 플래그(`--forcee`)가 무시된 채 **실제 쓰기로 흐르던 결함**도 여기서 닫혔습니다 — 쓰기 명령은 추측하지 않습니다.
- **reindex는 same-filesystem staging + atomic rename** — mktemp가 다른 마운트라 cp 중단 시 반쪽 인덱스가 남을 수 있던 창을 닫고, 실패는 exit code로 전파됩니다.
- **write 명령의 workspace guard** — 리다이렉트된 경로는 어디든 **읽을** 수 있지만, 프로젝트 루트 밖으로 해석되거나 symlink를 통과하는 **쓰기**는 거부합니다(retag·reindex). symlink 케이스는 플랫폼 이중 판정: 진짜 symlink가 생기는 곳(Linux/CI)에선 거부를, MSYS처럼 복사로 degrade하는 곳에선 정상 동작을 각각 검증합니다.
- **실달력 날짜** — `2026-02-31`, `2023-02-29`(비윤년)를 거부하고 `2024-02-29`는 통과합니다(그레고리력 윤년 규칙, 순수 셸 산술).
- **truth 이름을 쓴 디렉터리**는 이름이 찍히고 세어지지 않습니다(gawk가 조용히 건너뛰어 검사가 안 돌던 자리).
- **Verified units의 역방향·거대 range**(`t009-t002`, `t001-t99999`)는 전개 전에 판정되어 그 줄 전체가 "covers nothing"으로 이름 찍힙니다 — 오타 하나가 수만 id의 커버리지를 주조하지 못합니다.
- **dispatch 전 명령 인자 엄격화** — 초과 인자·미지 flag는 usage+exit 2 (`validate --verbose`, `pull` 무인자, `reindex --check unexpected` 전부 케이스로 고정).
- **`C:\…`는 절대경로로 인식**되어 루트 밑에 접합되지 않습니다.
- **`audience: external`은 `publication_labels`를 요구**합니다(enum `internal|external` 신설, WD-CFG-001 마지막 조각).

검증: 신규 17케이스 그룹 GREEN 로컬 · 전수는 CI · 케이스 자신이 잡은 설계 결함 1(범위 행을 절 밖에 붙여 스캐너가 못 보던 픽스처 — attest 미러와 같은 함정).

## 2026-08-02.11

**실광산 `validate`가 8분 18초 → 1분 46초 (−78.7%).** 최소 fixture만으로는 실사용을 대표할 수 없어, 같은 광산(자료 28 · truth 264)의 사본 두 벌에 구·신 번들을 놓고 각각 측정했습니다. **검사 범위·판정·`examined:` 수치가 완전히 동일합니다** — 빨라진 것이지 덜 검사하는 것이 아닙니다.

- 호출 횟수 계측(내장 카운터 — `bash -x`는 MSYS에서 왜곡)이 다음 계층을 지목했습니다: `cfg2` 14회 · `cfgval` 5회(각각 awk 또는 grep+sed를 `$()` 안에서) · `nocomment` 15회(10회는 `dup_section` 뒤).
- **config를 한 번만 파싱**해 두 관점으로 캐시합니다 — `CFGFLAT`(파일 전체 첫 매치 = cfgval의 의미), `CFG`(section.key = cfg2의 의미). 섹션 벽은 유지되어 `verify.strength`와 `review.strength`는 여전히 별개입니다.
- **파일별 raw/주석제거 내용을 캐시**하고 `dup_section`은 그 위에서 내장으로 heading을 셉니다. Human queue 항목은 항목당 3 fork(grep+sed 2개) → 파라미터 확장.
- 값 의미론 불변: 따옴표 밖 주석만 제거, 값 없는 콜론은 여전히 부재.

최소 fixture 기준으로는 39.658초 → 14.06초(−65%)로 플랜의 −70%에 미달하지만, **실사용 기준으로는 −78.7%로 초과 달성**입니다. 개선폭 차이는 구조적입니다: 이번 최적화는 파일당·항목당 반복 fork를 없앤 것이라 대상 수에 비례해 이득이 커집니다. 두 수치를 모두 [perf-baseline.md](tests/baseline/perf-baseline.md)에 남겼습니다.

검증: 회귀 **241/241 CI green** · 실광산 재검증에서 구·신 판정 동일.

## 2026-08-02.10

**성능 —39.7초에서 16.4초로 (−59%).** Phase 4의 본 작업. 블록별 실측이 범인을 정확히 지목했습니다: 자료 1개·문서 1개짜리 최소 fixture인데 **materials 블록 12.7초 · documents 8.0초**. 원인은 로직이 아니라 **키마다 파일을 다시 파싱**한 것이었습니다 — `fm()`이 필드마다 awk를 띄우고 `req_value()`가 그걸 또 불러서, 자료 하나에 fork 30개.

- **frontmatter는 파일당 한 번만 파싱합니다** — 1회 파싱으로 캐시를 채우고, 이후 조회는 배열 참조(`fmv`는 `REPLY`에 담아 **fork 0**). 값 규칙(따옴표 밖 주석 제거·따옴표 벗기기·첫 철자 우선)은 그대로.
- **`listfield`가 내장이 됐습니다** — `echo|tr|tr|sed|grep` 5개 프로세스 → 순수 파라미터 확장. `IFS=','`라서 **공백이 든 항목이 쪼개지지 않습니다**(word splitting이었으면 깨졌을 부분).
- **`has_fm`**은 `head|tr|grep` 3 fork → 내장 read 한 줄. **`is_placeholder`**는 schema의 brace 패턴을 glob으로 판정(스키마는 여전히 의미의 SoT).
- **zone rule의 상수 3개**가 문서마다 파이프 11개로 재계산되던 것을 파라미터 확장으로 — 문서가 많은 광산일수록 이득이 커집니다.

측정(3회 median, 동일 fixture·머신): **39.658초 → 16.36초**. 목표 −70%(≤11.9초)에는 4.5초 남았고, 남은 분포는 [perf-baseline.md](tests/baseline/perf-baseline.md)에 기록했습니다.

시도했다가 **되돌린 것**: `dup_section` 뒤에 파일별 heading 인구조사 캐시 — 호출자가 묻는 횟수보다 인구조사 비용이 커서 오히려 documents 블록이 5.17→6.30초가 됐습니다. 캐시가 항상 이긴다는 가정이 틀린 사례라 기록해 둡니다.

측정 방법도 교정했습니다: `bash -x` 트레이스는 MSYS에서 stderr 쓰기 비용 때문에 라인당 ~12ms의 **가짜 균등 분포**를 만듭니다 — 블록 경계에 `EPOCHREALTIME`을 찍는 내장 마커만 신뢰합니다.

검증: 회귀 **241/241 CI green**(브랜치 run) · `bash -n` 통과 · 형식 무변경.

## 2026-08-02.9

**Phase 4 착수 — 병목의 정체를 숫자로 확정하고, 첫 fork 절감.** 추측 대신 계측부터 했습니다: **MSYS에서 `echo | tr` 100회 = 38초, 같은 횟수의 내장 루프 = 0.07초.** fork 하나가 약 190ms입니다. 즉 Windows에서 `validate`의 실행시간은 로직이 아니라 **프로세스 수**입니다. 이 사실이 남은 성능 작업의 방향을 결정합니다.

- **schema를 한 번만 읽습니다** — `sch()`가 조회마다 grep+head+sed 3개를 띄우던 것을 프로세스 시작 시 1회 로드 + 연관 배열 조회로. 호출부 40곳의 `$(sch …)` 명령 치환(각각 fork 1개)도 `${SCH[key]}` 직접 참조로 바꿔 fork 자체를 없앴습니다. **덤으로 잠복 버그 수정**: 옛 구현은 키를 정규식으로 보간해 `verify.sections`가 `verifyXsections`에도 매치됐습니다 — 이제 정확 일치입니다.
- **runtime의 자기 소스 grep 제거 (WD-ARC-001)** — validate가 자기 파일을 grep해 schema 키 로스터를 유도하던 것을 선언 상수 `SCH_KEYS`로. 파일명이 바뀌거나 읽기 권한이 없으면 조용히 4개 키로 축소되던 경로가 사라졌습니다(로스터가 잘리면 여전히 소리내어 실패).
- **enum 검사가 fork를 안 씁니다** — `pipes "$(sch X)" | grep -qx "$v"`(3 fork) 14곳을 순수 문자열 `in_list`(0 fork)로.

측정: 최소 fixture median **39.658초 → 35.96초 (약 10% 단축)**. 목표(70%, ≤11.9초)에는 크게 못 미칩니다 — 남은 fork는 `cmd_validate` 한 함수에만 명령 치환 101개·파이프 28개로 퍼져 있어, 다음 조각인 **metadata 단일 AWK pass 통합**이 실제 승부처입니다. 이번 번들은 그 전제(캐시·상수 로스터·fork 없는 enum)를 놓은 것입니다.

검증: `bash -n` 통과 · 로컬 85케이스 GREEN(치환이 광범위해 동작 보존을 우선 확인) · 전수 241은 CI Ubuntu.

## 2026-08-02.8

**Schema v2와 migration — Phase 3 종료, migration train 해제.** 이제 v1 광산이 스스로 v2가 되는 길이 있습니다: 검사와 적용이 분리된 `upgrade`, 그리고 버전이 실제 계약이 되는 협상.

- **schema 협상 (WD-MIG-002)** — `.weavedoc/schema`가 `schema.version: 2`를 선언. project.md·config.yaml의 `version:`은 한 사실의 두 기록으로 일치를 검사하고, **미래 버전은 fail-closed**, v1은 dual-reader로 읽되 `upgrade --check`를 가리키는 공지 한 줄. `version` 명령이 schema 줄을 함께 찍습니다.
- **config 전 계약 (WD-CFG-001, 조기)** — section-aware `cfg2` 신설: 평면 첫-매치 파서는 verify.strength 뒤의 review.strength를 영원히 못 봅니다. strength(1-3)·max_rounds(양의 정수)·scale(enum)·repeat(스케일별 비음수)를 verify/review 양쪽에서 검사, unknown top-level key는 **이름 찍는 경고**(확장인지 오타인지 기계가 못 가르므로 차단하지 않음).
- **`upgrade --check | --dry-run | --apply` (WD-MIG-001)** — 기본은 read-only. apply는 §8 원칙 그대로: rename 충돌 전수 사전검사(하나면 0 byte) → 원본 스냅샷+manifest → canonicalize(m5→m005; strict 참조 필드·catalog·coverage·cited_truths까지, **산문·changelog·consecrated 바이트는 불변**) → 성공 증거(`passes N/N`) 있는 행만 verdict 부여(기계는 장부가 안 한 인증을 안 함) → 절 보강 → gate 밖 괄호 kind 기록의 괄호 제거 → scalar repeat→scale map → **digest-less 이력을 `legacy-unbound` 사이드카 행으로 실체화(digest 소급 날인 없음, §11)** → 버전 스탬프 → **full validation, 실패 시 전량 자동 원복**(회귀 케이스가 트리 해시 동일성으로 증명). 멱등: 두 번째 실행은 "nothing to do".
- scope가 사이드카의 `legacy-unbound` verdict 행을 legacy로 집계(절대 stale 오분류 없음), 구 schema 프로젝트에서 새 키는 코드 기본값으로 degrade(`schema_ver`).
- **UPGRADING.md 신설** — 사용자 절차서.
- 실광산 `--check` 실측(read-only): 항목 4개 — 버전 스탬프 2 · scalar repeat · **244개 검증 unit의 legacy-unbound 실체화**. id는 이미 canonical이라 rename 0.

검증: `bash -n` 통과 · 신규 15케이스 그룹 GREEN 로컬(schema 3 · config 6 · upgrade/rollback 6) · 전수 241은 CI Ubuntu가 검증 · 개발 중 스스로 찾은 결함 2 — rollback이 생성 파일을 재백업해 원복을 오염(bkup이 created 목록을 건너뛰도록 수정), 그리고 **CI가 잡은 제품 결함**: 배포 템플릿 project.md가 `version: 1`로 남아 init 직후의 새 프로젝트가 버전 불일치로 차단될 뻔(`pass_shipped_templates`가 정확히 그 조합을 지킴).

## 2026-08-02.7

**CI 첫 실행이 잡은 3건 수리.** Phase 2에서 신설한 GitHub Actions의 첫 run이 곧바로 값을 했습니다 — ShellCheck 오류 1건(`$k[[:space:]]`가 배열 확장으로 오독되는 SC1087, 중괄호로 수정 — 동작 무변경), ko_KR 로케일 없는 runner에서의 케이스 실패 2건(`locale`은 빈 출력이 설계상 정상인데 smoke가 개발 머신을 단정하고 있었음 → 계약만 검증하도록 수정(정확한 계약은 "코드+exit 0 **또는** 빈 출력+exit 1" — run 2가 후자를 가르쳐줘서 두 라운드 걸림) · `pass_locales`는 CI에 locale-gen을 추가해 진짜 로케일 비교로 유지). 부수 실측: **같은 226케이스가 Ubuntu에서 65초, Windows Git Bash에서 ~35분** — WD-PERF-001의 "MSYS process spawn 비용이 주범" 진단이 CI로 입증됐습니다.

검증: `bash -n` 통과 · 영향 케이스 로컬(locale 2 · verify_section 1 · smoke 6) · 전수는 CI Ubuntu run이 push마다 65초로 수행.

## 2026-08-02.6

**완전성 보증이 문구가 아니라 배선이 됩니다 (WD-COR-004) — Phase 1 종료.** gaps.md는 지금까지 "never a hard failure"였고, README는 조건 없이 "no silent gaps"를 약속했습니다 — 배선과 문구가 서로 달랐습니다. 이제 둘이 일치합니다.

- **`fidelity.completeness: required`가 gap 레지스터를 gate 입력으로 만듭니다** — consecrated 출력이 있는데 gaps.md의 `# Open`에 항목이 남아 있으면 validate가 차단합니다. gaps.md 자체가 없어도 차단합니다: 한 번도 돌지 않은 워런티는 워런티가 아닙니다(게이트 기록 부재와 같은 fail-closed 규칙). `# Accepted`는 결정이므로 차단하지 않습니다.
- **기본값(off)은 그대로** — fill-or-accept, 비차단. 대신 침묵하지 않습니다: `status`가 "completeness: off — omissions are not checked"를 찍고, `consecrate` 성공 출력에도 같은 한계가 붙습니다. "보고된 갭 0"이 "갭 없음"으로 읽히는 것을 막습니다.
- **보증 문구 통일** — README 태그라인과 METHODOLOGY §7 워런티가 "검출된 contradiction은 조용히 출하되지 않는다"로 조여졌고, 완전성 보증은 required일 때만 주장합니다. FORMATS의 gaps.md 항목도 "Non-blocking by default"로 정정.

실광산 영향 없음(documents 비어 있음 → 검사 미발동; status에 off 고지 한 줄 추가).

검증: `bash -n` 통과 · 회귀 **217/217**(신규 6) · schema 불변.

## 2026-08-02.5

**Review가 검토한 바이트에 결속됩니다 — seal-review · consecrate · gate digest (WD-COR-002).** 지금까지 gate는 "clean review가 존재한다"까지만 봤고, 그 review가 **지금 이 final의 바이트**를 검토했다는 증거는 없었습니다. clean review 뒤에 draft를 고쳐 final로 복사해도, final을 직접 고쳐도, 인용된 truth·source·config가 바뀌어도 gate는 초록불이었습니다. 이제 전부 잡힙니다.

- **`weavedoc seal-review <doc-id> [draft|final]` 신설** — 라운드가 검토한 바이트(`reviewed_digest`: 단일 파일 raw bytes, 트리는 정렬 relpath `path\0sha256\n` manifest 재해시)와 판정의 지반(`review_context_digest`: cited truths · source materials · config · schema)을 review.md frontmatter에 고정합니다. 계산은 도구가, 손으로는 절대.
- **`weavedoc consecrate <doc-id>` 신설 — final의 유일한 쓰기 경로.** gate 비움을 validate와 같은 reader로 재확인 → seal·draft·context 대조 → 같은 filesystem에 candidate staging → **candidate를 final 자리에 둔 채 full validation 정확히 1회** → 성공 시 atomic promote, 실패 시 원본 final 바이트 그대로 보존. 수동 복사와 사전 validate(2회 실행 bridge)는 스킬에서 금지로 명시.
- **validate가 결속을 강제합니다** — sealed review의 digest와 final 바이트가 다르면 hard fail("Nobody reviewed the bytes that are about to ship"), context가 움직였어도 hard fail. digest 없는 v1 review는 `legacy-unbound`: `review seals:` 줄로 세어 보이되 차단하지 않습니다(migration train — v2 강제는 Phase 3에서).
- **context의 material은 status-제외 digest로** 해시합니다 — consecration 직후 refine이 찍는 `used` 스탬프가 방금 통과한 review를 소급으로 stale로 만들면 정상 흐름이 자폭하기 때문입니다(`pass_gate_context_survives_used_stamp`가 고정).
- 다중 파일 final/은 내용 변경·추가·삭제·rename 네 방향 전부 한 digest로 잡힙니다.
- review 스킬은 매 라운드 후 seal, refine 스킬 step 9는 consecrate 호출로 바뀌었습니다.

실광산 영향 없음 — documents가 비어 있어 결속 대상 final이 없습니다.

검증: `bash -n` 통과 · 회귀 **211/211**(신규 17 · meta 로스터 +4 판정자 · 세션 강제종료로 오염된 1건은 단독 재실행 PASS) · 형식 추가는 review frontmatter 선택 필드 3종과 examined 아래 `review seals:` 줄.

## 2026-08-02.4

**검증에 digest가 생겼습니다 — `verify-ledger.tsv` 사이드카와 `attest` (WD-COR-003).** 지금까지 "verified"는 장부에 이름이 있다는 뜻이었지, 그때 검증한 바이트가 지금의 바이트라는 뜻이 아니었습니다. verified truth를 한 글자 고쳐도 장부는 몰랐습니다. 이제 검증 기록이 내용에 결속됩니다.

- **`truths/verify-ledger.tsv` 신설** — machine-owned 사이드카. append-only TSV(id·sha256·verdict·round·standard·date), **id당 마지막 행이 이깁니다** — 재검증은 append고 라운드 이력은 남습니다. 쓰는 손은 `weavedoc attest` 하나뿐입니다.
- **`weavedoc attest <verified|failed> <round> <standard> <id...>` 신설** — digest 계산의 단일 철자. all-or-nothing(해석 안 되는 id 하나면 0 byte 기록), tombstone 거부, verified verdict는 `## Verified units`에 사람용 미러 줄을 함께 삽입.
- **digest 규칙** — truth는 파일 raw bytes 전체. material은 converted.md에서 **frontmatter `status:` 줄만 제외** — refine의 `used` 스탬프가 검증을 무효화하면 COR-001이 가른 두 축이 도로 붙기 때문입니다. 수동 수정·에이전트 실수·정상 re-map이 digest에는 전부 똑같이 보입니다.
- **`scope`가 5개 증거 등급으로 집계합니다** — verified(digest-bound) · legacy-unbound · stale · failed · unverified. **라운드의 부채 = unverified + stale + failed.** digest 없는 v1 기록(자료 frontmatter `verified`, markdown 장부 행)은 `legacy-unbound`: 보존되는 이력이되 바이트를 묶지 않으므로 verified로 세지 않습니다(§11 결정 — blind stamp 금지). 위험도순 재검증 대상입니다.
- **tombstone(retracted/discarded) truth가 모집단에서 빠집니다** — retracted material과 같은 규칙. 구 scope는 tombstone 3건을 갚을 수 없는 부채로, tombstone 커버리지를 verified로 각각 오계수하고 있었습니다.
- 구버전 schema 프로젝트(테스트베드 혼용)에서는 새 schema 키가 코드 기본값으로 degrade합니다.
- 스모크에서 MSYS `sha256sum`의 binary-mode 출력(`hash *file`)이 배치 digest 파서를 침묵 무력화하는 결함을 발견·수정했습니다 — 별표가 id에 붙어 모든 truth가 전 bucket에서 사라지는 형태였습니다.

실광산(238 live): 자료 22 verified → **legacy-unbound**, truth 224 verified → **201 legacy-unbound**(23은 tombstone/ghost 커버리지 정정), 미검증 40 → **37**(3건이 tombstone), ghost 2건(t083·t211) 지목 유지. 부채가 늘어난 게 아니라 **이제 정직하게 분류**된 것입니다.

검증: `bash -n` 통과 · 회귀 **194/194**(신규 10 · 갱신 3 · meta 로스터 +5 판정자) · 실광산 scope 재실행 ✓ · validate는 사이드카 옆에서 clean(`pass_attest_validate_clean`).

## 2026-08-02.3

**`used`는 검증이 아닙니다 — `scope` 상태축 수정 (IMPROVEMENT_PLAN WD-COR-001, Phase 1 착수).** material의 한 축 `status`에 lifecycle(`used`)과 검증 판정(`verified`)이 같이 살면서 `scope`가 `verified|used`를 한 묶음으로 세고 있었습니다. refine의 consecration은 `verified`를 `used`로 **덮어쓰므로**, verify를 건너뛴 자료도 문서에 한 번 인용되는 순간 검증 부채가 영구히 사라지는 구조였습니다.

- `scope`는 material 검증을 이제 **자료 자신의 `status: verified`에서만** 읽습니다. `used`는 부채로 계산되고, 부채 목록 아래 `(N of them status:used — \`used\` records citation, not verification; a verify round still owes them)` 한 줄이 이유를 찍습니다.
- `## Verified units`의 m-id는 material 검증의 근거가 되지 않습니다 — 그 장부는 truths 레인(추출 검증, converted↔truths)이고, material 검증(원본↔converted)의 v1 기록은 자료 frontmatter가 유일합니다(verify 스킬 §State). 신규 케이스가 이 구분까지 고정합니다: pristine 장부가 m001을 이름하지만 used 자료는 그래도 부채입니다.
- 검증 판정이 `used` 스탬프를 살아남는 구조(별도 verification 기록 + content digest + `legacy-unbound`)는 다음 작업 단위(WD-COR-003)입니다 — 이 번들은 잘못된 초록불만 먼저 끕니다.
- FORMATS의 material `status` enum에 `used` 뜻풀이를 추가했습니다(lifecycle이며 판정이 아님).

검증: `bash -n` 통과 · 회귀 **184/184**(신규 2: `acct_scope_used_unverified` · `acct_scope_verified_evidence_only`) · 실광산 scope 출력 불변 — used 자료 0건(문서 절반 미가동)이라 첫 consecration부터 물었을 버그를 그 전에 제거 · schema 불변.

## 2026-08-02.2

**주석 정리 — 코드 무변경.** `bin/weavedoc`의 주석이 40%(950줄)까지 불어 있었고, 그 대부분이 "이 줄을 간단히 고치려다 뭐가 깨졌다"는 회귀-방지 서사였습니다. 그런데 산문 경고는 실제로 회귀를 못 막았고(통일 지시 주석이 있었는데도 감사 라운드마다 재발), 막은 건 테스트였습니다 — 즉 가장 약한 매체로 회귀 방지를 하고 있었던 셈입니다. 그 서사를 걷어내고 **불변식 한두 줄 + KNOWN LIMIT**만 남겼습니다.

- 주석 **950 → 567줄**(40% → 28%). **코드는 1400줄 그대로** — 각 편집이 코드 줄은 건드리지 않고 주석 줄만 교체했으므로 코드 무변경은 기계적으로 보장됩니다.
- 원칙: 블록마다 "무엇을 하는가/어떤 불변식인가" 한두 줄과, 코드가 의도적으로 불완전한 지점(`KNOWN LIMIT`)만 유지. `in a real run …`·`used to …` 같은 재현 서사는 삭제. 명령 doc·게이트 구역 규칙 설명·재정 근거는 남김.
- awk 프로그램 내부 주석은 전체가 작은따옴표(`'…'`) 안이라 아포스트로피 하나로 문자열이 깨지므로, 그 규칙을 지켜 압축.

검증: `bash -n` 통과 · 회귀 **182/182** · 실광산 재검증 불변(scope·validate 출력 동일). 형식 변경 없음(스킬·schema·FORMATS 불변).

## 2026-08-02.1

**검증 범위를 기계가 정합니다 — `weavedoc scope` 신설.** 이 번들은 결함 수정이 아니라 **운용 실패 한 건**에서 나왔습니다. 실광산 재검증에서 "이 라운드가 갚아야 할 truth가 무엇인가"에 기계가 답했어야 했는데 판단으로 답해서, **264건 전체에 콜드 리뷰어 5명을 세 라운드** 돌렸습니다. 실제 미검증은 40건이었고, 규격 §8의 재확인 등급표가 이미 같은 말을 하고 있었으나 열리지 않았습니다. 산문은 건너뛸 수 있고 명령은 못 건너뜁니다 — 그 차이가 이 번들입니다.

- **`weavedoc scope` 신설** — 미검증 집합을 계산해서 찍습니다. 자료는 각 자료 자신의 `status`에서, truth는 `truths/verify.md`의 `## Verified units`에서 읽습니다. verify 스킬은 이제 라운드 범위를 여기서 **읽고**, 이미 덮인 단위를 다시 검증하려면 이유를 먼저 `verify.md`에 적어야 합니다("확실하게 하려고"는 이유가 아님).
- **`## Verified units`는 줄 모양이 아니라 판정으로 읽습니다.** 실광산은 이 절을 표로, 배포 견본은 불릿으로 씁니다 — 표만 읽는 파서였다면 불릿 광산이 "전부 미검증"으로 나와, 이 명령이 막으려던 전수 라운드가 뒷문으로 조용히 되돌아왔을 것입니다. 항목은 **판정 단어 `verified`로 끝나야** 하고(schema `verify.units.verified`), 그 밖으로 끝나는 항목(`**미통과**`·`R3 미실행`·판정 없는 레거시 줄)은 **아무것도 덮지 않으며 이름이 찍힙니다** — 단어 하나 빠진 줄이 "아직 거기까지 못 간 장부"와 똑같이 보이면 안 되기 때문입니다. 부분 문자열 비교는 반대 방향으로 틀립니다(`unverified`가 `verified`를 품음). 게이트 구역 규칙이 이미 배운 것과 같은 교훈 — 줄이 아니라 토큰을 봅니다.
- **리뷰어 수는 하한이자 상한입니다.** 레벨의 수 + 필요 시 방어자, 그 밖은 없음. **적으면** 두 렌즈를 한 명이 겸해 판정표에 아무도 따로 안 본 줄이 PASS로 올라오고(PARTIAL이 PASS 옷을 입음), **많거나 단위별로 뿌리면** 비용만 범위 크기만큼 곱해집니다 — 수는 라운드당이지 truth당이 아닙니다. 현행 모델 계층이 양방향으로 어긋나므로(한 쪽은 서브에이전트를 덜 부르고 다음 쪽은 더 부름) 해석 대상이 아니라 수치로 못박습니다.
- verify 스킬의 대상이 "all truths"에서 `scope`가 지목한 집합으로 바뀌었습니다. T2(자료 단위 coverage)·T5(소비자 시점)는 본래 광산 전체를 보는 렌즈라 예외로 명시했습니다. **레벨은 여전히 광산 전체 부피에서** 읽습니다 — 범위 부피로 읽으면 작은 배치로 자라는 광산이 T5를 한 번도 못 돌립니다. 범위는 *어느 단위*를, 부피는 *렌즈 몇 개*를 정합니다.

검증: 회귀 **182/182**(신규 케이스 4 포함) · 실광산 ✓ `자료 28 · truth 264 (264 sealed)`, `scope`가 미검증 truth 40건·자료 6건과 파일 없는 장부 id 2건을 지목.

## 2026-08-01.6

**Round 7 (부분 라운드) — critical 1 + 2건.** 리뷰어 4명 중 3명이 API 한도로 중도 종료, 방어자 미실행. 완주한 적대적 리뷰어(②)의 발견만 처리했고 그 사실을 여기 남깁니다.

- **C1 — `.5`가 만든 `section_all`이 레벨 인자를 받아, 레벨1 리더가 *더 깊은* 제목에서도 절을 끝냈습니다.** 장부는 라운드를 소제목으로 묶는 것이 정상 모양인데(실광산 verify.md가 그렇게 씁니다), `# Human queue` 아래 `## 라운드 2`를 두면 본문이 빈 채로 나와 **소유권 검사가 0회 실행되고 `✓ all checks passed`**가 났습니다. `### Human queue`는 두 리더 어느 쪽도 못 읽었습니다. 이제 **레벨 무관**으로 제목을 찾고 **같거나 얕은 제목에서만** 절을 끝냅니다(소제목은 안에 남음). R6-C2를 고친 함수 안에서 같은 부류가 한 축 남아 있었던 것 — "통일했는데 한 자리" 형상의 재발입니다.
- **`impact`가 관대한 id 철자에서 blast radius를 비웠습니다.** `source: m1`(폴더 m001)이면 네 절 전부 빈 결과 — 철회 직전 확인 지점입니다. `source`와 `cited_truths` 양쪽을 canon 비교로 맞췄습니다.
- **census가 `## legacy`를 첫 절만 읽었습니다**(validate는 전부 읽음) → 두 번째 블록의 면제가 영구 미반영. `section_all`로 통일.

검증: 전체 **178/178** 클린 와이프 · 실광산 ✓ `255 sealed` · census·status 전부 불변.

## 2026-08-01.5

**Round 6 전체 (확인 17건) — critical 2 깊게, 나머지 15 가볍게 한 판.**

- **C1 게이트, 철자 축**: 구역 규칙의 토큰 비교를 **정규화**(대괄호 안을 소문자 영숫자로 접어 비교) — `[missing required]`·제로폭 공백 등 철자 변형 전부가 규칙 하나로 수렴. **어휘 경계 재정**: kind는 고정 영어 토큰 3개뿐이고, `[모순]` 같은 어휘 밖 괄호는 산문(보증 밖, claim-vs-body와 같은 재정) — 절 안에서는 여전히 fail-closed. FORMATS 명문화, 케이스 3.
- **C2 Human queue**: 반복 절이 적법한 장부인데 첫 절만 읽혀 뒤 라운드의 열린 항목이 status·validate 양쪽에서 동시에 안 보였음 → `section_all`로 전 절 읽기 + `section_body`의 인접-반복 재진입 버그 수정. 케이스 1.
- **메타 가드 소생**: `meta_` 접두가 케이스 선택기에 없어 `.2`의 가드가 한 번도 실행된 적 없었음(그동안의 "170/170"은 그만큼 과장) → 선택기에 추가, 이제 돕니다.
- **census 셋**: legacy 차감을 분자와 같은 모집단으로 · retracted 판정을 양변 모두 `fm` 하나로 · 0-truth 분기도 distinct id 계수로.
- **가볍게 처리한 나머지**: 게이트 차단 메시지가 첫 항목을 지목(S3) · `impact`가 `cited_truths`를 경유해 발행 라벨 문서도 blast radius에 잡힘(S8) · `audience`/`publication_labels`(plan)·`gap_density`(project)에 주소 부여 — schema optional + 템플릿 + 스킬 필드명(S9) · 봉헌 go-ahead는 Human queue 아래 HTML 주석으로 기록(S10) · refine이 catalog.md status 열도 갱신(S11) · 반쯤 쓴 견본 한계 서술을 실제(꺾쇠+중괄호)로 정정(S2) · `- (없음)` 오계수 제거(N1) · plan 즉답 라우팅(N2) · Trigger A의 충돌 수리 1라운드 비용 명문화(N3) · required_tag 메시지에 ask 루프 경로 추가(N4).
- `.2`의 실광산 근거 문구 정정: Echo는 documents/가 비어 게이트 계열이 실행되지 않으므로 그 러닝은 truths 절반의 무회귀 근거만 됨(아래 `.2`에 표기). `.4`는 VERSION만 올라갔던 것 — 내용은 두 재정(verify.md 부재 적법+status 보고 / untagged 어휘 단일화)이며 이 항목이 그 기록임.

검증: 직접 영향 케이스 17/17. (전수·실광산은 다음 큰 경계에서 1회.)

## 2026-08-01.3

**Round 5의 나머지 전부 — 문서 6 · nice 5 · 재정 1.** 이로써 R5 확인 19건이 모두 닫혔습니다.

### 재정 — 쓰다 만 견본 줄은 위반입니다 (사용자 재정)

kind 슬롯만 `{kind}`로 남고 **나머지는 다 작성된** 줄(`- [{kind}] 3장 — 초안 30% vs t001 10%`)이 "아직 안 쓴 견본"으로 조용히 버려지고, 절 안에 있는데도 `final.md`가 나갔습니다. `.12`가 프런트매터에 대해 내린 판정("미작성 자리표시자는 지시문이지 값이 아니다")과 정반대였고, 게이트가 마지막 남은 반대편이었습니다.

판별은 **나머지가 결정합니다**: 견본의 나머지는 그 자체가 자리표시자(`{where} — {what}`, gaps의 `scope:`·`recheck:` 라벨 포함)이므로, 나머지에 자리표시자가 없고 실내용이 있으면 쓰다 만 항목입니다. 슬롯 뒤에 아무것도 없으면 여전히 견본. 닫는 `]`가 없는 경우 슬롯 자신의 `}`가 "아직 견본"으로 오독되던 것도 같이 막았습니다. **좁게 한정**: 슬롯에 kind 흔적이 있는 근사 오타(`<Contradiction>`·`<contradiction / unsupported>`)는 건드리지 않습니다 — 그건 근사 안내 루프의 관할이고 그쪽 메시지가 더 낫습니다. 명시된 한계: 산문이 스스로 각괄호 토큰을 품으면(`값이 <10%>다`) 옛 판정으로 낙하합니다(새 거짓 차단 방향으로는 절대 안 갑니다).

### 문서 6건

- **S7** `templates/plan.md:13`이 아직 옛 어휘 — `.10` S10의 "세 곳 통일"이 **반쪽 거짓**이었습니다(예시 줄만 고치고 **지시하는** 설명 줄을 놓쳤고, 사용자가 읽는 건 설명 줄입니다). `.10`에 정정 표기를 달았습니다. regress의 pristine 노트도 동반 수정.
- **S8** 자기 write-scope가 금지한 쓰기를 지시하는 스킬이 셋이 아니라 **넷**이었고, `.10`이 그중 하나(refine의 `status: done`)를 넓혔습니다. 저장소가 이미 쓰는 괄호 예외 관용구를 네 자리(map·gaps·refine·review)에 붙여 한 판에 닫았습니다.
- **S9** `supersedes`가 "더 최신 날짜"로 해소하는데 **자료 자신의 날짜 필드가 없었습니다** — `added`는 입고 순서라 일괄 입고면 전부 같습니다. 그래서 한 독자는 사용자에게 묻고 다른 독자는 본문에서 날짜를 읽어 자동 해소해 **반대 승자**를 냈습니다. `dated`(선택, 자료 자신의 날짜)를 신설하고 **`supersedes`가 정렬할 수 있는 유일한 필드**로 못박았습니다. 없으면 그 규칙은 적용 불가 → authority → 질문으로 내려갑니다. validate가 날짜 형식을 검사합니다(이 값이 충돌 승자를 정하므로).
- **S10** 열린 Human queue 항목이 봉헌을 막는지 **어느 문서도 안 말했습니다**(두 사용자가 문서 출하 여부 자체를 다르게 결정). 재정: **막지 않습니다**(게이트가 유일한 차단 막) — 대신 **refine이 봉헌 직전에 열린 항목을 나열하고 명시적 동의를 받습니다.** 안 읽고 넘어가는 것이야말로 큐가 가로채려던 기계 판단이 한 층 위에서 반복되는 것입니다.
- **S11** ask 루프가 **자기 문서를 stale로** 만들어 질문 하나당 콜드 라운드 하나가 강제됐습니다(아무도 안 적음). 좁은 예외 신설: 문서 D의 ask 루프가 만든 `user-answer` 자료에서 나온 truth는 D를 stale로 만들지 않습니다(구성상 D의 scope 안이고, 같은 판에서 초안에 써 넣는 중이라 밖에서 온 드리프트가 아님). 다른 문서는 정상 전파, 그 답이 나중에 바뀌면 D도 정상 stale. 연결은 `questions.md`가 기록한 "어느 문서가 물었나"로 추적하고, 연결이 없으면 예외 없음.
- **S12** 인용의 사람용 절반이 **내부 자료 제목을 외부 문서에 강제**했습니다(문자 그대로 "user answer"까지). 계약 안에 탈출로가 없었습니다 — 지우면 문서화된 요구가 깨지고, 두면 광산 내부가 새어나갑니다. 재정: 외부 독자용일 때 **발행 라벨**을 쓸 수 있습니다. `plan`이 이미 묻는 audience에 걸어 두고, 기계 마커 `<!-- t:id -->`는 불변이라 게이트·`cited_truths`·전파는 무영향입니다. 라벨은 같은 출처를 출판 가능한 말로 부르는 것이지 다른 출처를 가리키면 안 됩니다.

### nice 5건

- **N1** `catalog.md` 부재가 자료↔카탈로그 고아 검사를 **양방향으로 조용히 끔** → 자료가 있는데 카탈로그가 없으면 이름을 부릅니다. **`verify.md`는 일부러 안 넣었습니다** — verify는 온디맨드 레인이라 부재가 적법하고, 막으면 첫 검증 전의 모든 광산이 실패합니다(부재를 **보고**할지는 형식 결정이라 Human queue에 남김).
- **N2** 인쇄되는 색인 수는 **줄**을 세는데 새 집합 대조는 `sort -u` — 중복 줄이 두 숫자를 어긋나게 하고 ✗는 없었습니다. 이제 distinct id로 세고, 중복이면 진짜 원인(같은 `id:`를 든 파일 둘)을 지목합니다.
- **N3** Human queue의 **하위 불릿**이 untagged 항목으로 보고돼, 따르면 항목 구조가 부서지는 처방이 나왔습니다. validate의 술어(열 0에서 시작하는 `- [`)를 그대로 재사용 — `- (없음)` 건과 같은 뿌리라 한 줄로 둘이 닫힙니다.
- **N4** 자리표시자 거부 규칙이 schema 주석에만 있고 **FORMATS(스스로를 사람용 거울이라 선언)에 0건** → 규약 절에 명문화.
- **N5** `decision_kind`에 standing-precedence(lazy authority)의 읽기가 없었습니다 — 기계가 기제를, 사용자가 순위를 발원하고 값 자체는 아무도 제안하지 않은 경우. **`ratified`로 확정**(우선 재검증 집합에 들어가는 것이 맞습니다 — 한 번 정한 규칙이 사용자가 못 보는 충돌들을 계속 결정하므로).

**회귀**: 신규 14케이스, 전체 **170/170** 클린 와이프. 실광산 ✓ `255 sealed` · census · status 전부 불변.

## 2026-08-01.2

**게이트 반전 — 구조 수정입니다.** 세 라운드 연속 같은 함수가 뚫린 원인은 개별 실수가 아니라 설계였습니다: "위반 항목처럼 생긴 줄"을 화이트리스트로 **인식**하려 했는데, 마크다운의 표면형은 무한해서 콜드 리뷰어가 올 때마다 새 변장이 하나씩 나오는 게 보장돼 있었습니다. 사용자 재정(2026-08-01)으로 부담을 뒤집습니다.

### 구역 규칙 — 모양은 더 이상 판정 대상이 아닙니다

> **kind 토큰(`contradiction`·`unsupported`·`missing-required`)이 대괄호 안에 있으면, 그 줄은 'Fidelity violations' 절 안에만 있을 수 있다. 절 밖이면 모양이 뭐든 차단.**

탐지 대상이 "무한한 항목 모양"에서 **schema가 소유한 단어 3개**로 바뀌었습니다 — 유한하고, 구성상 완전합니다. 대괄호 친 kind는 게이트가 행동하는 항목의 서명이고, 게이트 구역 밖의 그 서명은 주차된 위반이거나 잘못 쓴 기록이라 둘 다 정지가 맞습니다. 구현은 정규식 하나(`\[[^]]*(kind)`, 대소문자 무시)입니다. 강조·번호·인용·체크박스·표 — 어떤 옷을 입혀도 판정이 같으며, **표 행(`| [contradiction] | …`)처럼 아직 아무 라운드도 못 찾았던 모양까지 소급해서 닫힙니다.**

**경계 판정자는 하나입니다.** `fid_body`를 `fid_mark`(전 줄 안/밖 표시)로 리팩터링해 게이트가 읽는 안쪽과 구역 규칙이 검사하는 바깥쪽이 **같은 한 판정의 보수**가 되게 했습니다 — 제3의 상태가 생길 수 없습니다. `gate_entry()`(3라운드 연속 뚫린 그 함수)는 호출자가 없어져 삭제. 근사-kind 안내는 절 안으로 스코프(밖은 구역 규칙이 더 강한 메시지로 말함), 화살표 인계철선의 계수도 같은 정규식으로 통일.

**형식 변경 — 기록은 kind를 괄호 없이 씁니다.** adjudications·Findings 산문·Human queue가 위반을 *언급*할 때는 `- fixed: contradiction — …`처럼 맨 단어로 씁니다. 괄호 친 형태는 이제 차단되고, 메시지가 적법 철자를 가르칩니다. FORMATS와 review 템플릿에 명문화.

**은퇴한 한계**: "대괄호 앞에 단어가 있으면 안 센다"(`.9`의 명시된 한계와 그 대괄호 쌍둥이)는 조용한 통과에서 **시끄러운 차단**으로 은퇴 — `.9`에 은퇴 표기를 달았습니다. 수용된 거짓 양성 하나를 명시합니다: 미닫힘 대괄호 안의 kind 언급(`- [TODO contradiction 처리…`)은 `]`를 안 친 항목과 구분 불가라 차단됩니다. 탈출은 한 타(괄호 제거)이고 메시지가 말합니다.

### 메타 가드 — "통일했다는데 한 자리가 빠졌다"를 스위트가 감시합니다

키 철자 세 물결·fence 두 자리·게이트 세 라운드의 공통 뿌리는 bash/awk 2,000줄에서 같은 규칙의 복제를 막을 장치가 없다는 것이었습니다. 이제 회귀 스위트에 **바이너리 자체를 검사하는** 케이스가 있습니다: 공유 판정자 8종(is_noise·has_fm·fid_mark·fid_body·nocomment·canon_id·is_placeholder·req_value)이 정확히 한 번씩 정의되어 있는지, 인라인 fence 판정이 0개인지, 엄격 키 철자 패턴(`^key:`)이 되살아나지 않았는지. 드리프트가 생기면 콜드 리뷰어가 찾기 전에 스위트가 먼저 실패합니다.

**회귀**: 케이스 전면 개편 — 주차 차단 케이스 15곳이 구역 메시지로, 옛 "명시된 한계" 케이스 5개가 차단으로 뒤집힘(각각 괄호 없는 적법 철자의 통과 케이스 동반), 신규 7(표 행·미선언 제목·맨 단어 통과·TODO 수용 오탐·화살표 안/밖 분리·메타 가드). 전체 **158/158** 클린 와이프. 실광산 ✓ `255 sealed`·census 불변 (`fid_body` 리팩터링 무회귀).

## 2026-08-01.1

**Round 5의 critical 2건 + 코드 should-fix 5건.** 4관점 리뷰어 + 방어자 완주 결과는 FAIL(확인 19건)이었고, 기계 쪽을 여기서 닫습니다. 문서 쪽 7건은 다음 판입니다.

### C1 — 게이트가 세 번째 라운드 연속 같은 함수에서 뚫렸습니다

`gate_entry`가 못 세는 모양이 네 개 더 있었습니다: **강조**(`- **[contradiction]**`)·**인라인 코드**(`` - `[contradiction]` ``)·**태스크 체크박스**(`- [ ] [contradiction] …`, `- [x] …`). 넷 다 마크다운이 **평범한 위반 목록으로 렌더링**하고 `is_noise`가 항목이라 판정하는데, 절 밖에 주차하면 아무도 못 봐서 `열린 위반 + final.md + ✓ EXIT=0`. 두 자리를 고쳤습니다 — 접두 화이트리스트에 강조/인라인코드 마크업을 넣고, 첫 슬롯이 **체크박스 어휘**(빈칸·공백·x·X)일 때만 대괄호 하나를 전진합니다.

**방어자가 경고한 함정 둘을 다 피했습니다**: (a) 접두를 그냥 느슨하게 하면 명시된 한계(`- 3장 [contradiction]`·`- fixed: [contradiction]`)가 거짓 차단되고, (b) **마지막** 대괄호를 읽으면 Findings(`- [critical] … [contradiction] …`)와 Human queue(`- [open] [recommended] … contradiction`)가 주차된 위반으로 계수되어 이 프로젝트의 리뷰 파일 자신이 게이트를 막습니다. 22개 모양을 양방향 실측해 둘 다 안 밟았음을 확인했습니다.

**한계 문장을 넓혔습니다**: `- [3장] [contradiction] …`는 이미 명시된 한계 `- 3장 [contradiction] …`의 **대괄호 쌍둥이**라 계속 미계수입니다 — 둘을 다르게 판정하면 한계가 스스로 모순합니다.

### C2 — 마지막 truth 파일을 지우면 검사 넷이 통째로 꺼졌습니다

`ls truths/t[0-9]*.md`가 실패하면 그 안의 모든 것이 건너뛰어져, `index.md`와 `coverage.md`가 **지워진 truth를 계속 지목하는 채로** `✓ all checks passed` EXIT=0. "truth가 0"은 검사할 게 없다는 뜻이 아니라 **그 검사들이 할 수 있는 가장 강한 말**입니다. 큰 awk 한 판(봉인 포함)은 그대로 가드 안에 두고 — truth가 없으면 봉인할 것이 없는 게 맞습니다 — truth 개수와 논리적 의존이 없는 셋을 밖으로 뺐습니다: `required_tags` 커버리지 · index/tree 존재 + 집합 대조 · coverage 교차검사. census 쪽 조기 return도 같이 고쳤습니다(방어자가 **바로 이 상태를 위해 쓰인 도달 불가 arm**을 코드에서 찾아냈습니다 — 미완성이라는 코드 자신의 증언).

부수로 `tsrcpairs` awk가 빈 글롭을 리터럴 파일명으로 받아 **fatal로 죽던 것**도 막았습니다.

### census 셋 — 반드시 한 판에

- **S5 분자/분모가 서로 다른 모집단**을 셌습니다. 존재하지 않는 자료의 절(`## m099`)이 분자에 들어가 `2/2`(손계수 1/2), 반대로 밀면 `2/1`. 이제 **한 모집단**(실존 `converted.md` − retracted) 위에서만 셉니다.
- **S4 `## legacy`의 관대 철자**(`- m3` for `m003`)가 canon을 안 거쳐 retracted 스킵이 발화할 수 없었고, 분모가 **애초에 들어있지도 않은 자료를 두 번 차감**했습니다. 장부는 닫혔다고 읽히는데 살아있는 자료가 기록을 하나도 안 갖고 있었습니다.
- **S6 지울 수 없는 ✗**: `n_legacy == 0`이 "하나도 파싱 못 함"과 "전부 파싱된 뒤 retracted라 스킵됨" 두 상태에서 똑같이 나와, 규정 서식 그대로 쓴 줄을 "malformed"라고 했습니다. 처방은 "이미 쓴 대로 쓰라"였습니다. 파싱 개수(`n_legparsed`)를 따로 셉니다.
- **`numerator exceeds denominator` ✗의 서술도 다시 썼습니다** — 두 원인 중 하나는 이제 발생 불가(그 절은 아예 안 세어짐)라, 있을 수 없는 원인을 대는 문장이 두 독자를 없는 문제 찾기로 보냈습니다.

### S2 — 도구의 유일한 쓰기가 파일을 훼손하면서 성공을 보고했습니다

`.11`이 넣은 행미 보존이 **닫는 `]`가 없을 때** `sub()`가 아무것도 못 벗겨 `tail`에 원본 줄 전체가 남았고, `tags: [위약` → **`tags: [벌칙]tags: [위약`**. 이제 `sub()`의 **반환값**을 봅니다 — 미닫힘이면 줄을 **그대로 둡니다**(건너뛰면 줄이 삭제되어 더 나쁩니다). 수리 경로는 validate에 새로 넣었습니다: 리스트꼴 필드의 대괄호가 그 줄에서 안 닫히면 이름을 부릅니다. (리뷰어 ②가 적은 "`pull`이 죽는다"는 방어자가 실측으로 정정했습니다 — 죽지 않습니다.)

### S3 — 여덟 번째 자리

`resolution` flow 객체의 `scope:`가 `.7`/`.9`의 키 철자 통일에서 빠진 마지막 한 자리였습니다. `scope : [금액]`이면 scope가 조용히 사라져 **READ.md를 따르는 소비자가 부분 대체를 전면 대체로** 읽습니다 — 반대 사실입니다. R4-C3가 이 객체의 일곱 자리를 닫았고 이것이 여덟 번째입니다.

**회귀**: 신규 16케이스(C1 차단 4 + 함정 대조 3 / C2 차단 2 / census 5 / S2 1 / S3 1), 전체 **151/151** 클린 와이프. 실광산 ✓ `255 sealed` · `coverage records 17/27` **둘 다 불변**.

## 2026-07-31.12

**Round 4 Human queue의 정책 결정 4건 — 사용자 재정.** 방어자가 "기계가 정할 수 없다"고 올린 것들이고, 넷 다 확정됐습니다. 이로써 R3·R4의 장부가 완전히 비었습니다.

### ① 판정줄이 계약입니다 (C2 등급 규칙 — 규칙 기록)

같은 모양을 두 라운드가 다르게 판정했습니다: R3-H1(`source :`)은 계정 줄이 `0 sealed ← 1 NOT checked`로 정직하다는 이유로 **high**, R4-C2(`--- `)는 전용 알람이 꺼졌다는 이유로 **critical**. 재정: **돌았어야 할 검사가 안 돌았는데 도구가 깨끗한 판정(`✓`, exit 0)을 찍으면 critical** — 옆의 계정이 아무리 정직해도. 근거는 소비자입니다. 스크립트는 exit code를, 지친 사람은 체크표시를 읽습니다. 계정 줄은 **정보**이지 보증이 아니라, 안 돈 막 위에 찍힌 초록을 낮춰 주지 않습니다. 특히 **막**(봉인·게이트)이 조용히 안 돈 경우는 무조건 critical. 양방향입니다 — 실제로 돌고 정확히 보고한 검사는 메시지가 불친절하다는 이유만으로 critical이 되지 않습니다(should-fix). `reviewers.md`의 등급 정의 바로 아래에 못박아 다음 방어자가 재론하지 않습니다.

### ② coverage는 장부 개수이지 완전성 보증이 아닙니다 (S4 — 라벨·문서)

`coverage 17/27`은 "17개 자료를 다 캤다"가 아니라 "17개 자료가 coverage.md에 기록을 최소 한 줄 갖는다"입니다 — 요소 50개 중 1개만 적어도 그 자료는 셉니다. 추출이 **완전한가**는 다른 축(gaps 스킬의 enumeration·symmetry, truths verify 레인)이 이미 소유하고 있고, 그 판정을 census에 중복시키면 **한 질문에 판사 둘** — 이번 두 콜드 라운드가 계속 잡아낸 그 모양을 새로 만드는 셈입니다. 그래서 검사를 늘리는 대신 **오독할 수 없게 이름을 붙였습니다**: `coverage records 17/27 material(s)`. FORMATS·README에 "장부 개수이지 보증이 아니다"와 완전성의 소유자를 명시했습니다.

### ③ 미치환 자리표시자를 거부합니다 (좁게)

`tone: {the project tone, copied here, …}`가 "값이 있음"으로 통과하고 **write가 그 안내 문장을 문서의 톤으로 읽었습니다**. review.md 항목은 처음부터 미터치 템플릿 규칙(`is_noise`)이 있었는데 frontmatter 필드에는 없었습니다. 이제 필수 필드의 값이 **통째로 중괄호 한 덩어리**면 거부합니다.

- **좁습니다**: 값이 중괄호를 *포함*만 하는 것은 실제 내용이라 안 건드립니다(`tone: {담백} 유지` 통과). 자리표시자 **목록**(`tags: [{tag1}, {tag2}]`)은 `[`로 열려 대상이 아닙니다. 탈출로는 메시지가 말합니다 — 중괄호 밖에 아무 문자나 두면 됩니다.
- **판사는 하나**: 패턴이 schema(`fm.placeholder`)에 있고 셸 쪽 `req_value()`와 truth를 읽는 awk가 **같은 값을 읽습니다**. R4가 세 번 연속 잡아낸 "규칙은 통일했다는데 자리가 빠졌다"를 이번엔 만들지 않았습니다. 적용은 project·material·truth·plan 네 종 전부.

### ④ 인계철선 관할은 kind를 품은 내용까지 (S1 — 현행 유지, 근거 기록)

"주석 안은 설계상 안 보인다"의 예외인 중간-화살표 인계철선의 관할을 **kind를 품은 내용**으로 확정했습니다. 산문 메모만 삼킨 중간-닫힘은 계속 침묵합니다 — 게이트의 보증 대상은 위반이고, 메모 손실은 보증을 깨지 않습니다. 모든 중간-닫힘으로 넓히면 보관 노트 속 `-->` 하나하나가 오류가 되어 그 소음이 이 검사가 존재하는 단 하나의 신호를 흐립니다. 코드 주석에 재정과 근거를 남겼습니다.

**회귀**: 신규 5케이스(자리표시자 3종 차단 + 중괄호 포함 값 통과 + 자리표시자 목록 무영향), 전체 **135/135** 클린 와이프. 실광산 ✓ `255 sealed` 불변 — **자리표시자 검사의 거짓 차단 0건**, coverage는 라벨만 `coverage records 17/27`로 바뀜.

## 2026-07-31.11

**nice급 잔여 12건 전부 — 콜드 라운드 3·4의 확인 목록이 이것으로 비었습니다.** 남은 것은 Human queue의 정책 결정 4건(사용자 몫)뿐입니다.

### 숫자의 정직 (R3-N1·N2, R4-N3·N4·N5)

- `status`의 materials가 **폴더 수**, validate가 **converted.md 수**를 세서 같은 광산에서 2 vs 1 → 한 정의(디스크의 converted.md)로 통일하고, 폴더 수가 다르면 그 차이를 **보여줍니다**("N folder(s) without converted.md — validate names them").
- 소유권 태그 없는 `- [open]`이 총계엔 들고 3버킷·untagged 어디에도 없어 `open 5 — 2·1·1`처럼 합이 조용히 어긋남 → 나머지를 "N missing an ownership tag (validate rejects these)"로 표시.
- census의 index 교차검사가 **개수만** 비교해 매달린 항목과 미색인 파일이 상쇄 → **집합 비교**로: 양쪽을 각각 id로 지목합니다.
- 같은 자리의 처방이 해소 불가 루프였던 것(frontmatter 없는 파일은 reindex가 영원히 못 봄)도 함께: "돌아오면 validate가 거부하는 파일이다 — validate를 돌려라"로 안내가 이어집니다.
- 합계 가드 메시지에 가장 흔한 셋째 원인(enum 밖 status) 병기.

### 도구의 손버릇 (R4-N2, R3-N3·N6)

- `retag`가 재작성 줄의 **행미 YAML 주석을 말없이 지움** → 닫는 대괄호 뒤는 그대로 태웁니다.
- 봉헌 멤브레인 실패 메시지에만 복구 처방이 없던 것 → kind별 수리(refine)→재review, 또는 final 제거; "review.md에서 위반을 지워서 닫지 않는다"까지 명시.
- 편측 충돌 처방이 계단식(따르면 다음 오류가 한 단계 더) → 두 요건(상호 conflict_with + 양쪽 status conflict)을 한 메시지에.

### 문서가 비운 자리 (R3-N4·N5·N8, R4-N6)

- plan status `done`에 도달하는 지시가 어디에도 없던 것 → refine 9단계가 유일한 작성자로 명시.
- refine의 "fixed" 기록 vs adjudications enum `{dropped|accepted}` → enum을 `{fixed|dropped|accepted}`로(fixed는 역사, 나머지는 억제).
- final의 prior-doc 재진입 **주체·시점** 불명 → refine은 봉헌만; 등록은 **그것을 잇는 다음 문서의 plan**(continues 단계)이 gather로 라우팅. 아무도 안 잇는 final은 등록되지 않는 것이 정상.
- `corroborated_by` 합의를 인용할 손잡이가 없던 것 → 손잡이는 **truth id 자신**임을 명문화: 문서는 truth를 인용하고 가시 인용에 합의 자료들을 병기, 게이트는 그 주장이 인용된 truth의 claim이므로 통과. "m003도 동의한다"를 **별도 무인용 문장**으로 쓰는 것이 게이트가 정당하게 잡는 형태.

부수: 회귀 하네스의 무동작 tone 치환(R4-N1)도 고쳐 `pass_shipped_templates`가 tone 항목을 실제로 덮습니다(치환 발화를 grep으로 강제).

**회귀**: 신규 4케이스, 전체 **130/130** 클린 와이프. 실광산 ✓ `255 sealed`·census 255/255·status `materials: 27`(validate와 동일 정의) 전부 불변.

## 2026-07-31.10

**Round 4의 should-fix 13건 전부.** 코드 6건(S1~S6) + 문서·스킬 7건(S7~S13). 이로써 R4 확인 22건 중 남은 것은 nice 6건뿐입니다.

### 코드

- **S1 — 중간-화살표 인계철선의 실제 한계가 명시보다 넓었습니다.** 편집 둘: (1) 계수 술어가 `gate_entry`(정확한 항목)만 세서, 근사 안내가 "위반을 쓰려던 줄"이라 부르는 근사-kind·`#`번호 모양은 삼켜져도 0으로 침묵 → kind를 품은 모양 전부를 세도록 확장. (2) awk가 닫는 줄의 화살표 **앞** 조각을 내부(`I`)로 방출하지 않아 항목이 닫는 줄 자체에 있으면 계수 0인 채 C 이벤트를 만남 → 방출 추가. `.6`의 한계 문장에 정정 표기를 달았습니다.
- **S2 — 따를 수 없는 처방.** `-->`로 시작하는 줄은 kind가 정확해도 "kind를 고치라"로 차단됐습니다 — 고칠 것이 없는 처방. 이제 화살표가 원인임을 말하는 전용 분기가 있습니다.
- **S3 — `source:`가 관대한 해소를 안 거치는 유일한 참조였습니다.** `.2`의 마이그레이션 안내("폴더만 정규화, 참조는 그대로")가 이 필드에 대해 거짓이었고, 안내대로 하면 truth마다 실패하며 **그동안 봉인이 돌지 않았습니다**. `source`(와 coverage의 자료·truth id 키 전부)를 다른 참조와 같은 관대함으로 맞췄고, `.2`에 정정 표기를 달았습니다. 관대해져도 봉인은 약해지지 않습니다 — 해소된 자료의 본문 대조는 그대로입니다(`block_source_unpadded_dishonest`).
- **S4 — census coverage 분자가 기록이 아니라 제목을 셌습니다.** 빈 `## m002` 제목이 +1 — `## legacy`는 항목마다 ruled 날짜+인용 발화를 요구하는데 빈 제목은 아무 가드도 없이 같은 효과였습니다. 이제 절은 **본문 줄이 하나라도 있어야**(매핑이든 사유 있는 스킵이든 — map의 감사 기록) 셉니다. 절 id도 참조라 canon 후 중복 제거합니다.
- **S5 — census coverage 분모가 frontmatter 안 닫힌 자료를 조용히 뺐습니다.** `coverage 1/1`(ls는 2) 또는 원인 서술 둘 다 거짓인 `2/1` ✗. 이제 분모는 **디스크에서** 셉니다(존재하는 converted.md − retracted) — N_TRUTH·census 파일 수와 같은 규칙이고, 파싱 못 하는 파일은 스스로 retracted를 선언할 수 없으므로 자료로 남습니다. 파싱 문제 자체는 validate가 크게 빨갛습니다.
- **S6 — retracted 묘비가 `required_tag`를 충족시켰습니다.** 필수 주제의 마지막 실추출을 철회해도 광산이 그 주제에 대해 초록이었습니다. 이제 gaps 교리 그대로 **live truth만**(discarded도 retracted도 아님) 태그를 덮고, 메시지가 그 교리를 인용합니다("a tombstone is an extraction that never had standing").

### 문서·스킬

- **S7** — README 폴더 지도·map 스킬(truth 파일을 **만드는** 파일)이 아직 `t<N>` 무패딩 표기 → `t<NNN>`+예시로. material 템플릿의 `corrects: [{m<N> …}]`도 동반 정리. 전 배포 문서 무패딩 잔재 0 확인.
- **S8** — init §2의 reconfigure 분기가 검색 방패를 빠뜨림(§3 불릿은 "reconfigure에도"라 주장하는데 §2가 거기로 안 보냄) → §2가 두 멱등 가드(방패+CLAUDE.md 블록) 모두로 라우팅.
- **S9** — 입고가 MOVE가 된 지금 `source_path`의 정의가 빔 → origin별로 못박음: `file`은 **이동 전** 경로(중복 검사가 비교하는 값), 외부 복사는 원 경로, 비파일 origin은 비경로 핸들. gather 4단계에 "2단계가 옮기기 **전에** 기록하라" 병기.
- **S10** — plan 템플릿·FORMATS는 절 노트에 `materials: role·topics`, plan 스킬은 `truths by tags` — 그리고 `scope_tags`를 노트에서 수확하므로 템플릿을 따르면 **staleness가 영원히 안 발화**. 세 곳을 truth `tags` 어휘로 통일하고 이유(어휘가 다르면 트리거가 조용히 꺼짐)를 각 자리에 적음.
  > **정정 (2026-08-01.3, R5-S7)**: "세 곳 통일"은 **반쪽 거짓**이었습니다. plan 템플릿에서 고친 것은 예시 줄(`:20`)뿐이고, 같은 파일이 **지시하는** 설명 줄(`:13`, "materials by role and topics")은 옛 어휘로 남았습니다 — 그리고 사용자가 실제로 읽고 따르는 것은 그 설명 줄입니다. `.3`에서 닫았습니다.
- **S11** — reviewers.md에 severity 충돌 병합 규칙만 있고 **kind 충돌** 규칙이 없음(refine이 kind로 수리를 라우팅) → 증거 많은 진단 우선(contradiction > unsupported > missing-required), 밀려난 kind는 항목 산문에 남김.
- **S12** — 의미 기반 **DOWNGRADE**가 Human queue를 빠져나감(라우팅이 DROP에만 걸려 있는데 판정 집합은 KEEP/DOWNGRADE/DROP, strength 1에서 critical→should-fix 강등은 기능상 드롭) → reviewers.md·verify 스킬 둘 다 "drop **or downgrade**"로 확장. 이 규칙은 방어자 자신을 지배하는 메타 규칙입니다.
- **S13** — init이 자료가 0개인 시점에 `required_tags`를 채우라고 지시 → 지금 알면 묻고, 모르면 **명시적으로 유예**(빈 목록이면 completeness 설정이 기계적으로 무동작임을 사용자에게 말하고, gather/map이 후보를 제안·plan이 교차 확인). 침묵 유예가 문제지 유예 자체는 적법.

**회귀**: 신규 12케이스, 전체 **126/126** 클린 와이프. 실광산 ✓ `255 sealed` 불변 · coverage 17/27 불변(모든 절에 기록 있음 — S4가 실광산에서 아무것도 안 떨어뜨림을 확인) · required_tags 빈 목록이라 S6 무영향.

## 2026-07-31.9

**Round 4 콜드 라운드의 critical 3건.** 4관점 리뷰어 + 방어자 완주 결과는 FAIL(확인 22건)이었고, 그중 critical 셋을 여기서 닫습니다. 셋 다 같은 모양의 결함입니다 — **"판정 규칙을 하나로 합쳤다"는 이전 번들의 주장이 미완성**이었습니다.

### C1 — 게이트의 "유일한 판사"가 부르는 항목을 센서스가 안 셌습니다

`.5`가 `gate_entry`를 `is_noise` **위에** 쌓아 판정자를 통일했다고 했지만, 그 위의 entry-position 필터가 불릿을 `-`·`*`·`+` 한 글자로만 읽었습니다. 그래서 `is_noise`가 항목이라 판정하는 네 모양 — 마크다운 **번호 목록**(`1. [contradiction] …`), **인용문**(`> - […]`), 불릿 뒤 **비분리 공백**(워드프로세서에서 붙여넣으면 남는 것), **닫는 대괄호를 안 친 항목** — 이 절 밖에 주차되면 아무도 안 셌습니다. 같은 줄이 절 안에서는 차단, 절 밖에서는 무존재 — 번들이 자기 자신과 모순했습니다. 이제 기준은 "대괄호 앞은 목록/인용 뼈대여야 한다"이고, 닫는 대괄호가 없으면 슬롯을 첫 공백에서 끊어 읽습니다.

**명시된 한계**: 대괄호 앞에 **단어**가 있는 줄(`- 3장 [contradiction] …`)은 여전히 안 셉니다. `- fixed: [contradiction] …`(닫힌 건의 기록)과 문자열 모양이 같아서 세면 후자가 거짓 차단됩니다. 이 한계는 `pass_gate_labelled_entry_outside` 케이스로 가시화해 두었습니다 — 절 안에서는 게이트가 둘 다 위반으로 잡으므로, 모호성은 절 밖에만 존재합니다.

> **은퇴 (2026-08-01.2, 구역 규칙)**: 이 한계와 그 아래 문단의 확장은 게이트 반전으로 **은퇴**했습니다. 구역 규칙 아래에서는 라벨 항목과 기록이 **둘 다 시끄럽게 차단**되고(메시지가 기록의 적법 철자 — 괄호 없는 kind — 를 가르칩니다), "모양을 세는" 판정 자체가 사라져 이 문단이 지키던 모호성이 존재하지 않습니다.

### C2 — 여는 `---` 뒤 공백 한 칸이 봉인 전체를 껐습니다

frontmatter가 **존재하는지** 묻는 두 자리(자료·truth)만 문자열 완전일치(`= "---"`)로 남아 있었고, **안을 읽는** 리더 전부는 `^---[[:space:]]*$`였습니다. `--- `(뒤 공백)로 연 자료는 "never closed" 전용 경보가 꺼지고 → 봉인이 0회 실행 → 날조 본문이 `✓ all checks passed`. truth 쪽 쌍둥이는 반대로 **멀쩡히 파싱되는 파일**을 "not read as a truth at all"이라는 세 절이 전부 거짓인 메시지로 차단했습니다. 이제 `has_fm()` 하나가 여는 fence의 유일한 판정자입니다.

### C3 — flow 객체 안 키가 `.7` 통일에서 빠졌습니다

`.7`이 frontmatter 키의 콜론 앞 공백을 관대화했는데 `resolution: {…}` **안의** 키 4종(type·decision_kind·decided_by·winner)을 읽는 일곱 자리는 그대로였습니다. `{type : pick}`처럼 쓰면(적법 YAML) 보이는 반쪽은 거짓 메시지("resolution has no 'decided_by'" — 있는데)였고, 숨은 반쪽이 더 나빴습니다: `decided_by:`만 정규형이면 **enum 밖 type + enum 밖 decision_kind + 실재하지 않는 truth를 가리키는 winner가 전부 `✓`로 통과** — winner 실재 검사를 만든 이유였던 바로 그 사고의 복원이었습니다. 일곱 자리 전부(`match` 5곳 + pull의 `grep -oE` 2곳) 같은 관대화로 맞췄습니다.

**회귀**: 신규 13케이스(C1 차단 4 + 통과 2 + 절-안 대조 1 / C2 차단 2 + 통과 2 / C3 차단 1 + 통과 1, 기존 `block_resolution_by`의 핀도 거짓 분기와 구분되게 좁힘). 전체 **114/114** 클린 와이프. 실광산 ✓ `255 sealed` · census 255/255 · pull의 winner 경로(`winner: t063` 실물) 정상.

## 2026-07-31.8

**S1·S2·S3 — Round 3의 should-fix 세 건.** 이로써 R3의 critical 4 · high 2 · should-fix 3이 전부 닫혔고, 남은 것은 nice 7건뿐입니다.

### S1 — 유일한 쓰기 명령이 봉인된 데이터를 훼손하고, 그 결과로 사람을 지목했습니다

`retag`의 치환 패턴이 **프런트매터 경계를 안 봤습니다.** 그래서 본문이 리스트 필드 모양의 줄(`tags: [위약, 대금]`)을 인용한 truth — FORMATS가 "정확한 문구 자체가 사실인 경우"(코드·설정·YAML 조각)에 권장하는 바로 그 형태 — 는 그 **인용문이 말없이 재작성**됐습니다. 다음 validate는 도구 자신의 편집을 보고 `quote not found … (laundering risk)`라며 사용자를 날조 위험으로 지목했습니다. 이제 선행 `--- … ---` 블록 안에서만 치환합니다. 키 철자는 `.7`에서 통일한 관대한 규칙을 그대로 씁니다.

### S2 — 자료가 안 읽힌 것을 truth의 날조로 보고했습니다

converted.md의 frontmatter가 안 닫히면 그 자료의 body가 통째로 비고, 거기서 뽑은 truth 전부가 `laundering risk` + `seal FAILED`로 계수됐습니다. **추출은 멀쩡했고 자료가 안 읽힌 것**입니다. 이제 봉인은 그 자료가 실제로 파싱됐을 때(`mfmok`)만 돌고, 아니면 그 truth들은 **NOT checked**로 떨어집니다 — "봉인이 돌지 않았다"가 정확히 그 뜻입니다. 원인은 자료 자신의 prob이 지목합니다.

### S3 — 0바이트 truth 파일이 분모에서 증발했습니다

awk는 빈 파일에 레코드를 만들지 않으므로 `ntruthfile`이 그것을 세지 못했고, 파일이 **미검사로 뜨는 대신 모수에서 사라졌습니다** — 두 개짜리 광산에서 `truths 1 (1 sealed)`, 같은 순간 census는 `truth files 2`. 내용은 있고 frontmatter만 없는 파일은 세어져 NOT checked로 떴으니, **같은 결함 부류를 두 가지로 계수**하고 있었습니다. 이제 파일 수를 디스크에서 셉니다 — census와 같은 표현이라 두 명령이 truth 파일 개수를 두고 다시는 다른 답을 낼 수 없습니다.

**회귀**: 신규 3케이스(본문 인용 불변 + 프런트매터는 여전히 치환 / 자료 미닫힘에 laundering 부재·NOT checked / 0바이트 파일이 분모에 잡히고 census와 일치). 전체 **101/101**(쓰기 경로·계정 변경이라 전량 재실행). 실광산 재확인 ✓ `255 sealed`, validate·census의 파일 수 255 일치.

## 2026-07-31.7

**H1 — 적법한 YAML 철자 하나가 봉인을 통째로 끄던 것을 닫았습니다.** Round 3의 마지막 high입니다.

프런트매터 필드 리더들은 `^key:[[:space:]]`로 키를 알아봤습니다 — 콜론 **앞** 공백을 금지하고 **뒤** 공백을 요구하는 모양입니다. 그래서 YAML이 적법이라 부르는 두 철자(`source : m001`, `source:m001`)가 **키 census와 `fm()`은 통과하고 리더만 못 읽었습니다.** `source`에서 그 결과는 조용하고 전면적이었습니다: 봉인이 `tsrc!=""`로 감싸여 있으니 **0회 실행**되고, 날조 본문이 `status: ok`로 들어가고, 판정은 ✓였습니다. 게다가 독자가 갈렸습니다 — `fm`·`impact`는 같은 파일을 `m001`로 읽고, 큰 awk·reindex·pull·coverage는 빈 값으로 읽어 index.md에 `- t001: … []`를 썼습니다. 다른 키들은 시끄럽게 실패했기 때문에(안 읽힌 `status`는 빈 enum으로 뜹니다) **조용했던 건 `source` 하나**였습니다.

이제 다섯 개 awk의 필드 패턴 30줄 전부가 `^key[[:space:]]*:` — **키 census와 `fm()`이 원래 쓰던 바로 그 모양**입니다. 한 개념(프런트매터 키를 알아보는 법)에 철자 규칙 하나.

**회귀**: 신규 3케이스 — `source : m001`·`source:m001`에 날조 본문 → 봉인이 돌아 `quote not found` 차단, 정직한 truth에 세 키(`source :`·`status:ok`·`tags :`) 혼합 철자 → 통과 + census `live 1`. 전체 **98/98**(리더 변경이라 전량 재실행). 실광산 재확인 ✓ `255 sealed` 불변.

**인접 미수정(기록)**: 같은 부류가 한 층 아래에도 있습니다 — `resolution: {type : pick}`처럼 **flow 객체 안**의 키는 `match(rv,/type:[[:space:]]*…/)`가 못 찾아 enum 검사가 조용히 건너뜁니다. 파서가 여럿(awk match 3벌 + pull의 셸 grep)이고 프런트매터와 다른 표면이라 별도 판으로 둡니다.

## 2026-07-31.6

**C2 — 마지막 게이트 우회를 닫았습니다. Round 3의 critical 4건이 전부 닫혔습니다.**

사고의 모양: 보관용 `<!--`를 열고 닫는 걸 잊었는데, 한참 아래 산문의 화살표(`정정 흐름: 초안 --> 검토`)가 그것을 우연히 닫습니다. 사이의 **완전 정규형** 위반 항목들이 통째로 사라지는데 — 선언절 생존검사는 **제목**이 안 삼켜져서 침묵하고, comment_balanced는 파일이 주석 *밖에서* 끝나서 침묵하고, 센서스와 fid_body는 둘 다 nocomment를 거치므로 항목이 이미 없습니다. 특수 서식이 하나도 필요 없는 우회였습니다.

**판별자는 닫는 화살표의 모양입니다.** 내부만 봐서는 구분이 원리적으로 불가능합니다 — 적법한 보관이란 게 바로 "raw엔 있고 strip 후엔 없는" 상태이기 때문입니다. 갈리는 것은 닫는 쪽입니다: 의도된 보관은 `-->`가 줄을 끝내고, 사고의 닫힘은 산문이라 화살표 **뒤에 글이 이어집니다**. 그래서 규칙이 이렇게 명시됩니다 — **항목을 담은 주석 보관은 닫는 `-->`를 줄 끝에 둔다** — 그리고 그 규칙이 오류 메시지의 후반부입니다("보관이 의도라면 닫는 화살표를 제 줄에 두라"). 항목 판정은 C1의 `gate_entry`를 그대로 재사용해 판사를 늘리지 않았고, 주석 구역 해부는 nocomment와 같은 상태기계를 씁니다.

**한계 명시**: 우연히 `-->`로 *끝나는* 산문 줄은 보관 닫힘과 구분 불가라 여전히 조용히 삼킵니다. 주석 내부 불가시는 다른 모든 곳에서 여전히 설계이고, 이것은 실제로 뚫린 그 한 모양에 놓은 인계철선입니다.

> **정정 (2026-07-31.10, R4-S1)**: 위 한계 서술은 당시 실제 한계보다 좁았습니다. (1) 계수 술어가 `gate_entry`뿐이라 근사-kind·`#`번호 모양 — 근사 안내가 "위반을 쓰려던 줄"이라 부르는 바로 그것 — 은 삼켜져도 0으로 세어져 침묵했고, (2) 닫는 줄의 화살표 **앞** 조각을 내부로 방출하지 않아 항목이 닫는 줄 자체에 있으면 계수가 0인 채 C 이벤트를 만났습니다. 둘 다 `.10`에서 닫혔습니다.

**회귀**: 신규 2케이스 — R3 재현 픽스처 그대로(정규형 항목 2건 + 산문 화살표) 차단, 주석 없는 산문 화살표 통과. 기존 보관 통과 3케이스(`-->`가 제 줄) 불변. 전체 **95/95**.

## 2026-07-31.5

**C1 — 항목 센서스가 게이트 자신의 판사로 셉니다.** Round 3의 남은 critical 두 건 중 하나를 닫습니다.

파일 전역 센서스는 "게이트가 못 보는 자리에 주차된 위반"을 잡는 바닥인데, 자기만의 정규식(`- \[` 정확히 한 칸)으로 세고 있었습니다. 게이트의 판사 is_noise는 **불릿 모양과 무관하게** 대괄호 줄을 항목으로 판정하므로 두 판사가 어긋났고, 그 틈으로 `* [contradiction]`·두 칸 불릿·탭·불릿 생략이 절 밖에서 `✓`와 공존했습니다 — 렌더링은 정규형과 똑같은데도. "shape-independent floor"라고 주석에 썼던 검사가 실은 모양 의존이었던 것입니다.

이제 정규식이 없습니다. `gate_entry()`가 **is_noise를 그대로 호출**하고, 파일 전역 계수가 다른 원장을 합병하지 않도록 스코프 필터 둘만 얹습니다:

- **kind-보유** — 첫 대괄호 슬롯에 실제 kind가 있어야 셉니다. 없으면 권고절(`- [critical]`)과 Human queue(`- [open]`)가 위반으로 세어집니다.
- **항목 위치** — 대괄호가 줄을 열어야 합니다(불릿 허용). 아니면 adjudication 기록(`- fixed: [contradiction] …`)이나 kind를 **언급만** 하는 산문이 세어집니다. 줄 중간의 kind는 위반에 *대한* 말이지 위반이 아닙니다.

절 안 계수(vin)도 같은 판사를 쓰므로 두 계수가 "항목이란 무엇인가"에 대해 다시는 다른 답을 낼 수 없습니다. `.1`에서 소속을 잘못 잡았다가 바로잡은 `* [<Contradiction>]`(is_noise 항목인데 템플릿 규칙이 `- [<`만 봐서)도 이번에 실제로 닫혔습니다.

**회귀**: 신규 7케이스 — 별표·두 칸·탭·불릿 생략 각각 차단, `* [<Contradiction>]` 차단, adjudication의 kind 언급 통과, HQ 산문의 kind 언급 통과. 전체 **93/93**. Echo는 documents/가 비어 있어 이 경로가 발동하지 않습니다.

**문서 정정(코덱스 외부 평가 채택분)**: README가 "git이 모든 OS에 제공하는 bash면 충분"이라 썼으나 `pull`의 `declare -A`는 **Bash 4+**를 요구합니다(macOS 기본 bash는 3.2이고, git이 bash를 제공하지도 않습니다). 요구 사항을 사실대로 좁혔습니다: Bash 4+ · GNU awk/sed — Git for Windows·리눅스가 기본 제공, macOS는 새 bash 설치 필요.

## 2026-07-31.4

**원시층에 검색 방패를 씌웠습니다** — 스킬을 거치지 않는 일반 세션의 content 검색이 `inbox/`와 `materials/*/source.*`를 **아예 검출하지 못합니다**.

`.3`의 이동은 재검출 문제를 풀었지만 원본은 여전히 `materials/` 안에 날것으로 있고, READ.md가 경고하는 바로 그 사고 — "raw grep은 폐기된 값과 미해결 충돌의 한쪽을 건네준다" — 는 프로토콜을 **읽은** 세션만 피할 수 있었습니다. 사용자 지적(2026-07-31): 스킬 없는 단순 질의에서도 원본이 검출 자체가 안 되게 하라.

**기제는 프로젝트 루트의 `.ignore` 한 파일입니다.** ripgrep 계열 검색(AI 세션의 기본 검색 도구 포함)이 git 여부와 무관하게 기본으로 존중합니다. `.gitignore`가 아닙니다 — 원본은 광산 기록의 일부라 **버전 관리에는 그대로 남습니다**. 의도적 경로 열람(verify의 원본 대조, 철회 감사)은 그대로 됩니다 — 그게 감사 경로니까요. 두 층이 이제 짝을 이룹니다: CLAUDE.md 블록은 "읽지 말라"고 **말하고**, `.ignore`는 블록을 안 읽은 세션조차 **찾을 수 없게** 만듭니다.

실증으로 확인했습니다: 방패 없는 픽스처에서 마커 검색 → 3파일 검출(source·inbox·converted), `.ignore` 추가 → **converted.md만** 검출, 하위 폴더에서 시작한 검색에도 상위 `.ignore`가 적용됨.

배선: init §3에 생성 단계(reconfigure에도 재보증, 설정된 `paths` 값 사용) · gather가 방패 부재 시 자가 치유(구식 광산이 다음 gather에서 자동 획득) · CLAUDE.md 블록에 원시층 취급 규칙 한 줄 · READ.md 규칙 1에 방패와 그 경계(`.ignore`를 무시하는 도구가 물어온 경우의 취급) 명시. CLI 무변경(bin md5 불변) — validate·census·gaps는 원래 inbox·source를 안 읽고, 셸 글롭·직접 경로는 `.ignore`의 영향을 받지 않습니다. 기존 광산 마이그레이션 = 파일 하나 추가가 전부.

## 2026-07-31.3

**inbox는 이제 대기열입니다** — gather가 inbox 파일을 자료 폴더로 **이동**합니다(복사도, 삭제도 아님). Round 3의 N7을 닫습니다.

문제는 "지울 것인가 남길 것인가"의 양자택일처럼 보였습니다: 지우면 흔적이 사라지고, 남기면 다음 gather가 같은 파일을 매번 새 입고로 재검출해 update-or-new 문답을 반복합니다. **결정(2026-07-31, 사용자): 둘 다 아니다 — 이동한다.** 원본은 바이트 그대로 `materials/<id>/source.<ext>`가 되어 converted.md 옆에 남고(철회 흐름이 보존을 전제하는 바로 그 감사 사본), inbox에는 **대기 중인 것만** 남습니다. 빈 inbox = 처리 대기 없음. 처리된 파일이 재검출될 길이 구조적으로 사라지고, 중복 검사는 이제 "지난 실행의 잔재"가 아니라 **같은 파일을 나중에 다시 떨어뜨린 의도적 재투입**만 잡습니다 — 물어볼 가치가 있는 경우만.

한 가지 경계를 같이 못박았습니다: 이동은 **inbox 안의 파일에만** 적용됩니다. 사용자가 가리킨 프로젝트 밖 원본은 계속 **복사**합니다 — 광산 바깥의 사용자 파일시스템을 옮기는 일은 없습니다.

CLI 변경 없음(gather는 스킬 지시문이고, validate·census·gaps는 inbox를 애초에 스캔하지 않습니다). 문서 세 곳(gather 스킬·README 폴더 다이어그램·WORKFLOW 표) 정합 갱신. 회귀 86/86 불변.

## 2026-07-31.2

**형식 변경입니다** — id는 이제 **세 자리 이상 0채움**이어야 합니다(`t001`·`t042`·`t1000`, 자료도 동일). Round 3의 H2를 닫습니다.

### 한 숫자에 철자는 하나

`t5.md`와 `t005.md`가 한 광산에 같이 있으면, 큰 awk의 id 색인들(상호성 `cwofn`/`rawof`, `norm2raw`, `retracted`)이 **정규화한 키 하나로 둘을 합쳐** 버립니다. 그래서 한 파일을 읽고 다른 파일을 보고하고, `pull`은 아무 말도 안 한 쪽을 usable로 내보냅니다 — `:757`의 메시지가 스스로 적어 둔 실패("pull reports the silent side as usable")가 그대로 일어납니다. 리뷰어가 재현한 광산은 `truths 3 (3 sealed)` / `✓ all checks passed`였습니다.

정규화 자체는 버그가 아닙니다 — `conflict_with: [t5]`라고 쓴 참조가 `t005.md`로 해소되게 하려고 일부러 넣은 관대함입니다. 진짜 문제는 **두 파일이 공존하면 그 참조가 원리적으로 답이 없는데 아무도 막지 않는다**는 것이었습니다.

**결정(2026-07-31, 사용자): 형식에 못박는다.** FORMATS가 id를 `t<N>`라고만 규정해 `t5`가 적법했던 자리를 `t<NNN>`(세 자리 이상 0채움)으로 좁혔고, `validate`가 파일명·폴더명을 정규형과 대조해 거부합니다. 그 대가로 **참조의 관대함은 그대로 둡니다** — 디스크에 철자가 하나뿐이면 `t5`가 가리킬 수 있는 파일도 하나뿐이므로, 관대함이 비로소 건전해집니다. FORMATS에 그 인과를 적었습니다.

규칙을 두 벌 만들지 않았습니다. `canon_id()` 하나가 "이 숫자의 정규 철자"를 정의하고, 해소기(`tfile_for`·`mdir_for`)와 검사기가 **같은 함수**를 씁니다 — 이름 규칙과 조회가 드리프트할 수 없습니다. 각 해소기에 흩어져 있던 `printf 't%03d'`/`printf 'm%03d'` 중복도 이 참에 접었습니다.

### 역호환 — 실광산 마이그레이션 비용 0

Echo의 진실 255개·자료 27개가 **전부 이미 정규형**이라 이름을 바꿀 대상이 없습니다. 패치 바이너리로 돌려 id 관련 불평 0건·`255 sealed` 불변을 확인했습니다. 짧은 id를 쓰던 광산이 있다면 **파일명과 `id:` 필드만** 바꾸면 되고 참조는 손댈 필요가 없습니다(해소가 관대하므로).

> **정정 (2026-07-31.10, R4-S3)**: 위 마이그레이션 안내는 이 시점엔 `source:` 필드에 대해 거짓이었습니다. `source`는 관대한 해소기를 안 거치고 원시 문자열로 폴더명과 대조되는 유일한 참조여서, 안내대로 폴더만 정규화하면 truth마다 실패하고 **그동안 봉인이 돌지 않았습니다**. `.10`이 `source`(와 coverage의 id 키들)를 다른 참조와 같은 관대함으로 맞춰 이 안내가 그때부터 참이 됩니다.

`index.md`/`tree.md` 같은 생성 파일은 글롭(`t[0-9]*.md`)이 애초에 배제하고, 숫자가 아닌 이름(`t1abc.md`)은 이 검사의 대상이 아닙니다 — 이름 규칙 전반의 강제는 별개 사안입니다.

### 회귀

신규 5케이스(`t5` 차단 / `t0001` 과다패딩 차단 / 자료 `m5` 차단 / `t1000` 통과 / 생성 파일 오판 없음) + 기존 짧은 참조 케이스 2개(`winner: [t5]`·`cited_truths: [t5]`가 `t005.md`로 해소되어 통과)로 관대함 보존 확인. 전체 **86/86**.

이 판에서 도구가 제 실수도 하나 잡았습니다 — 템플릿 자리표시자를 `t{N}`→`t{NNN}`로 바꾸자, 템플릿을 **문자 그대로 채우는** 회귀 케이스가 즉시 실패했습니다. 배포 템플릿을 그대로 쓰는 사용자가 겪을 일을 그 케이스가 대신 겪은 것이라, 테스트를 새 자리표시자에 맞췄습니다.

## 2026-07-31.1

**Round 3 콜드 검토(4관점 + 방어자)는 FAIL입니다** — 확인 17건(critical 4 · high 2 · should-fix 3 · nice 8), `consecutive_passes 0/2`. 계정 축은 critical 0, 문서 축은 코드 0회 열람 완주, 봉인 막은 20여 각도 전부 방어. 뚫린 것은 게이트 4건입니다. 이 판은 그중 **C3·C4 둘**을 닫습니다 — 둘은 뿌리가 같아(is_noise가 잡음이라 부른 줄 안의 실패한 위반) 한 검사로 묶이고, 각각 사용자 결정을 받은 뒤 순서대로 처리했습니다. **C1·C2는 아직 열려 있습니다.** C1은 세 번째 판정자(항목 census)의 문제라 별도 판으로 가고, C2는 독립입니다. 한 판에 여러 뿌리를 동시에 건드리다 새 결함을 넣은 이력이 이 저장소에 두 번 있습니다.

### C3·C4 — 위반을 쓰려다 실패한 줄이 조용히 사라지던 두 경로를, 이름으로 불러 세웁니다

두 결함의 증상은 같습니다: **사람 눈에는 위반 목록이 그대로 보이는데 게이트는 빈 절을 읽습니다.** 뿌리도 하나로 묶입니다 — `is_noise`가 "항목이 아니다"라고 판정한 줄 중에, **대괄호 슬롯에 실제 kind가 들어 있는** 것이 있습니다. 그건 누군가 위반을 쓰려 했다는 증거입니다.

`is_noise`는 **건드리지 않았습니다.** 게이트의 항목 판정은 불변이고, 새 검사는 그 판정이 "잡음"이라 부른 줄만 들여다보며 더 좁은 질문 하나를 던집니다. 판정자를 늘리지 않으려고 두 검사를 한 루프로 합쳤습니다.

**C4 — `#`로 시작하는 줄은 무조건 버려졌습니다.** `is_noise`의 첫 규칙이 `#`로 시작하는 모든 줄을 잡음으로 처리하는데, 그 규칙의 목적은 **제목** 걸러내기입니다. 그런데 `fid_body`가 진짜 제목을 이미 버리고 넘기므로, 그 규칙이 실제로 먹는 것은 `#1 [contradiction] …` 같은 **번호 매긴 항목**뿐입니다. 마크다운은 `#` 뒤에 공백이 없으면 제목으로 렌더링하지 않습니다 — 읽는 사람에게는 번호 붙은 위반 목록이 그대로 보입니다.

**C3 — 근사-kind가 "미작성 템플릿"으로 침몰했습니다.** kind 판정은 열거값과 **정확히** 일치할 때만 항목이고, `- [<`/`- [{`로 시작하는 나머지는 전부 미작성 템플릿이었습니다. FORMATS가 문자 그대로 인쇄하는 꺾쇠 서식에서 대문자 하나(`- [<Contradiction>]`)·공백 하나(`- [<missing-required >]`)·kind 병기(`- [<contradiction / unsupported>]`)가 **차단을 침묵으로** 뒤집었습니다. 대조군이 결정적입니다 — 꺾쇠만 떼면(`- [Contradiction]`) 정상 차단됐습니다.

**결정(2026-07-31, 사용자): 짐작하지도, 조용히 버리지도 않는다 — 무엇을 쓰라고 말한다.** 슬롯을 소문자로 접고 다듬었을 때 실제 kind가 *들어 있으면*, 실패한 방식에 따라 각각 지시합니다 — `#` 줄에는 "`- `로 시작하라", 근사-kind에는 "정확한 kind 하나로 고쳐라". 봉헌 전에도 잡고, 절 밖에 주차돼 있어도 잡습니다(파일 전체, nocomment 경유 — 주석 보관은 침묵). 미작성 템플릿·권고절 항목·kind 없는 `#` 산문은 슬롯에 kind 문자열이 없어 그대로 통과합니다.

**한계 명시**: 슬롯에 kind가 부분 문자열로도 없는 완전 오타(`- [<contradicton>]`)는 여전히 템플릿으로 낙하합니다 — 판별자가 "kind를 쓰려 했다"는 증거를 요구하기 때문입니다.

### 회귀·확인

신규 9케이스 — C3: 대문자·공백·병기 차단 / 절 밖 변형 차단 / 주석 보관 통과. C4: 번호 항목 차단 / 절 밖 변형 차단 / 주석 보관 통과 / kind 없는 `#` 산문 통과. 전체 **81/81**. Round 3 리뷰어의 원래 재현 픽스처(`#1 [contradiction]` 두 줄)를 패치 바이너리로 다시 돌려 두 줄 모두 이름으로 불러 세우는 것까지 확인했습니다.

이 과정에서 제 테스트 1개의 설계 오류도 잡았습니다 — `* [<Contradiction>]`(별표 불릿)은 is_noise가 **항목**으로 판정하는 모양이라 C3가 아니라 **C1(census 불릿 의존)의 잔여 통로**이며, C1 수정에서 닫혀야 합니다. 처음엔 이 케이스를 C3 테스트로 넣었다가, 실패를 보고 소속을 바로잡았습니다.

Echo는 `documents/`가 비어 있어 이 검사가 발동하지 않습니다(문서 루프 안의 추가 검사).

## 2026-07-30.14

**Round 2가 남긴 것을 닫았습니다 — 직전 다섯 판이 스스로 넣은 critical 3건과, 선재 critical 6건.** 열 자리를 고쳤고 **한 번에 하나씩** 고친 뒤 각각 양방향으로 확인했습니다. 이번 판의 전제는 하나입니다: 확인 없는 "고쳤다"를 쓰지 않는다.

### 회귀 스위트를 먼저 만들었습니다 (그리고 이번엔 살아남습니다)

지난 두 라운드의 하네스는 `/tmp`에 있다가 세션마다 사라졌고, 그래서 매 라운드가 같은 표를 다시 만드는 값을 치렀습니다. 이번 것은 `notes/regress.sh`(gitignore, 배포 제외)에 있습니다. **72 케이스** — 막아야 하는 것 43, 통과해야 하는 것 22, 계정(`examined:`) 7. 케이스마다 자기 픽스처 사본에서 돌고, 마지막에 결과를 전부 지운 뒤 최종 코드로 처음부터 다시 돌렸습니다: **72/72.**

만들자마자 **제 케이스 3개가 틀렸다는 것부터 드러났습니다.** 주석 안 제목 케이스는 `<!-- # 제목 -->`을 한 줄로 써서 정작 재현하려던 결함(여러 줄 주석 안의 제목)을 재현하지 못했고, 짧은 본문·이어붙인 인용 케이스는 **coverage 미등록이라는 엉뚱한 이유로** 차단되면서 "막혔다"를 참으로 만들고 있었습니다. 기대 문자열을 실제 진단 문구로 좁히고 나서야 baseline이 정직해졌습니다 — **58 통과 · 12 실패**, 그 12건이 전부 실재하는 결함이었습니다.

### 게이트 — 제목 모양으로 우회하는 길을 형태와 무관하게 닫았습니다

- **형제 절 이름이 더 깊은 레벨에 있으면 절이 거기서 끊겼습니다.** `.11`이 넣은 종료자가 이름을 **레벨과 무관하게** 존중해서, `# Fidelity violations` 다음에 `## Findings` 한 줄만 넣으면 그 아래 열린 위반이 게이트가 읽는 범위 밖으로 나가고 `final.md`과 함께 `✓`가 나왔습니다. 이제 **그 파일이 형제 절을 쓰는 레벨**(형제 이름이 나타나는 가장 얕은 레벨)을 먼저 재고, 그보다 깊은 형제 이름은 하위 헤딩으로 절 안에 남깁니다. `.11`이 고쳤던 모양(형제가 전부 `##`)은 그대로 끊깁니다 — 그 파일의 형제 레벨이 2이기 때문입니다.
- **레벨로는 판정 불가능한 경우가 남습니다**: 형제가 `##`인 파일이 `#` 위반절 **안에** `## Findings`를 심으면 정상 배치와 **문자열이 동일**합니다. 그래서 절을 읽지 않는 **파일 전체 항목 계수**를 넣었습니다 — 주석을 제거한 파일 전체에서 실제 kind를 가진 항목 수와, 절 리더가 본 수를 비교해 다르면 하드 실패입니다. 지금까지 제목 모양으로 우회하던 길(하위 헤딩·두 번째 제목·읽을 수 없는 제목)이 **한 자리에서** 걸립니다. 권고 `- [critical]`과 미작성 `- [{kind}]`는 항목이 아니므로 세지 않습니다 — `is_noise`의 판정과 같습니다.
- **두 독자가 서로 다른 파일을 읽고 있었습니다.** `dup_section`은 원문을, `fid_body`는 `nocomment`를 거쳐 읽었습니다. 그래서 제목이 **닫힌 주석 안에만** 있으면 앞은 "게이트를 돌릴 수 있다"고 하고 뒤는 빈 절을 읽어 **통과**했고, 반대로 지난 라운드를 제목째 주석에 보관하면 "제목이 둘"이라 **영구 차단**되면서 안내대로 합치면 닫힌 위반이 되살아나 또 막혔습니다 — 적법한 파일에 탈출로가 없었습니다. 이제 둘 다 `nocomment`를 거칩니다. `verify.sections`의 존재 확인도 같은 이유로 같이 옮겼습니다(주석 처리한 절이 요구를 충족시키고 있었습니다).
- **늦게 닫히는 주석.** `comment_balanced`는 파일이 주석 안에서 *끝나는지*만 봅니다. 산문의 화살표(`초안 2장 --> 3장`)가 뒤에서 우연히 닫아주면 균형은 맞고 그 사이만 사라집니다. 주석 안의 보관 이력은 **적법하고 앞으로도 적법해야 하므로** 판정 기준은 "무엇이 주석 처리됐나"가 아니라 **"이 파일이 선언한 절이 주석 제거 후에도 살아 있나"** 입니다 — 원문에 있는 `review.sections` 제목이 제거 후 사라지면 지적합니다.

### 봉인 — 두 구멍

- **한 토큰짜리 본문은 인용이 아닙니다.** `f8c2801`이 길이 게이트를 없애며 적은 근거("짧은 문자열 검사는 통과 쪽으로 틀리므로 잃을 게 없다")가 정확히 거꾸로였습니다. **통과 쪽으로 틀리는 것이 구멍입니다** — 본문이 `#`이나 `5천만원`이면 `index()`가 거의 아무 자료에서나 찾아내 통과하고 `sealed`로 계수되며, 그 위의 claim은 무엇이든 쓸 수 있었습니다. 대체물은 재는 것이 아니라 **세는 것**입니다: 공백으로 나뉜 **토큰 수**는 로케일이 달라도 같은 값입니다(길이 게이트를 없앤 원인이 `length()`의 로케일 의존이었습니다). 줄별이 아니라 **본문 전체**로 판정합니다 — 표를 축자 인용하면 `|---|---|` 같은 한 토큰 줄이 정당하게 들어갑니다.
- **줄마다 축자인데 붙여 놓으면 원문에 없는 문장이 됩니다.** 봉인이 줄 단위 substring이라, 원문에서 멀리 떨어진 두 줄을 각각 통과시킵니다. 마크다운은 그것을 한 문단으로 렌더링합니다. 악의가 필요 없습니다 — 흔한 사고는 **중간 한정 줄을 빼먹은 인용**입니다. 본문 전체를 블록으로 한 번 더 대조하되 **공백을 접어서** 비교합니다(빈 줄 하나 더 넣은 인용까지 실패시키지 않으려고). 인접한 줄을 그대로 옮긴 정상 다중 줄 인용은 통과합니다.

### 나머지 넷

- **`paths` 비교가 문자열이었습니다.** `./materials`·`materials/./`·같은 폴더의 절대경로가 전부 "다른 위치"로 읽혔고, **같은 실행이 그 폴더의 자료를 전부 검사하고 있는데도** "여기 있는 것은 검사되지 않는다"고 exit 1로 말했습니다. 확인 가능하게 거짓인 차단 메시지는 없느니만 못합니다 — 스킬이 blocking으로 취급해 파이프라인이 유령 앞에서 멈춥니다. 실경로로 비교합니다.
- **자료 frontmatter가 안 닫히면 그 자료의 모든 truth가 "laundering risk"로 오진됐습니다.** truths awk는 frontmatter가 **닫힌 뒤에야** 자료 본문을 모으므로 본문이 통째로 비고, 그러면 그 자료에서 뽑은 truth가 전부 "인용이 원문에 없다"로 나옵니다 — 자료가 파싱되지 않았을 뿐인데 추출이 날조라고 말한 셈입니다. truth 쪽에는 전용 검사가 있었고 자료 쪽에는 없었습니다.
- **`resolution.winner`가 실재하는지 아무도 안 봤습니다.** id를 실은 필드 중 유일하게 존재 확인에서 빠져 있었고, 하필 **소비자가 따라가라고 지시받는** 필드입니다 — `pull`은 discarded truth의 독자를 전부 winner로 보냅니다. 오타 하나면 프로토콜 전체가 없는 truth를 가리켰습니다. 다섯 번째 필드로 같은 검사에 태웠습니다(`reason:` 산문 안의 id는 세지 않도록 winner 절만 훑습니다).
- **`pull`이 claim만 보여줬습니다.** 봉인은 body에 걸리는데 `index.md`·`tree.md`·`pull`은 claim을 렌더하고 READ.md는 소비자를 정확히 그 셋으로 보냅니다. 그래서 진짜 축자인 본문 위에 정반대의 claim이 앉아 있어도 소비자가 보는 모든 면이 claim에 동의합니다. 이제 usable 행에 **봉인된 본문 첫 줄**을 같이 찍습니다.

  **claim을 기계가 막을 수는 없다는 것도 확인했습니다.** 유일한 기계적 대리 검사(claim의 숫자가 본문에 있어야 한다)를 실제 광산 255개에 돌려보니 **21건(8%)이 거짓 실패**였습니다 — `4인`·`Phase 2`·`m001` 같은 정당한 조직 번호입니다. claim은 설계상 요약이므로 축자 검사 대상이 아닙니다. 그래서 기계는 **막지 않고 보여줍니다.**

### 문서 — 없는 명령을 시키던 자리

`README`·`WORKFLOW`·`FORMATS`·verify/map 스킬이 `.6`에서 되돌린 `audit` 레인을 여전히 지시하고 있었습니다(진입 순서, "세 개의 on-demand 레인", A2/A4/A6·A7 참조). 전부 걷어냈고 `WORKFLOW`의 "ten skills"도 실제 개수인 아홉으로 맞췄습니다.

**`examined:`를 설명하는 문서가 0줄이었습니다.** `sealed`·`tombstone`·`← NOT checked`·`gate-checked`가 무슨 뜻인지, 어느 숫자가 나쁜 것인지 사용자가 알 방법이 없었습니다 — 그 줄을 읽고 판단하라고 지시하는 문서는 있는데. README에 뜻과 읽는 법을 적었습니다.

**`tone`은 문서가 지시하는 기본 경로가 곧바로 validate 실패였습니다.** init·plan·plan 템플릿이 "비워라/상속하라"고 하고 schema는 필수입니다. 상속은 **plan 시점에 해소해서 값을 적는 것**으로 정리했습니다 — 적히지 않은 상속은 콜드 독자가 해소할 수 없습니다.

### 역호환

형식 변경 없음. **실제 광산(Echo: 진실 255 · 자료 27)을 이 번들로 두 번 돌려 `✓ all checks passed`를 확인했습니다** — 255/255 sealed, 새 검사 어느 것도 거짓 실패를 만들지 않습니다. 새 검사가 실데이터와 만나는 지점을 미리 재봤습니다: 본문 토큰 최소 3(경계 2), 블록 대조 통과 255/255, `resolution` 45건의 winner 전부 해소, 자료 27개 전부 frontmatter 닫힘. `documents/`가 비어 있어 게이트 계열은 여전히 미발동입니다.

### 남긴 것 — 알면서 남긴 한계

- **두 토큰짜리 조각은 여전히 통과합니다.** 바닥을 "인용인가 아닌가"의 최소선에 뒀습니다(실제 광산 최소가 3토큰).
- **주석 안은 설계상 보이지 않습니다.** 늦게 닫히는 주석에서 잡아내는 것은 *선언된 절*이 사라진 경우뿐이고, 불릿만 삼킨 경우는 의도한 보관과 구분할 수 없습니다.
- **claim↔body 불일치는 사람이 보는 것으로 남습니다**(위 8% 측정).
- 수렴 루프 배선(`consecutive_passes` 검사 계층, 기준선 핀 저장 위치, `verify.md`를 `stale`로 만드는 주체 등)은 이번 판에서 건드리지 않았습니다.

## 2026-07-30.13

**채워진 위반 항목이 게이트에서 삭제되던 것을 고쳤습니다.** `.7`이 넣은 "두 번째 자리표시자" 규칙의 산물입니다.

그 규칙은 줄 어딘가에 `{…}`/`<…>` 쌍이 **두 번** 있으면 미작성 템플릿으로 판정했습니다. 그런데 실제 위반이 두 번째 쌍을 공짜로 제공합니다 — `- [<unsupported>] 2장 <각주 3> — 인용된 수치가 없다`, `- [<contradiction>] 3장 — 초안 <12%>는 t004(<10%>)와 모순`. 각주·수치·태그 이름을 각괄호로 감싸는 순간 완전히 작성된 위반이 사라지고 게이트가 통과했습니다. review 스킬이 지시하는 서식이 `- [<kind>] <where> — <what>`이라 각괄호를 남기는 습관 자체가 그 스킬에서 나옵니다.

**판별자는 대괄호 안이 실제 kind인가입니다.** 토큰 개수로는 두 경우를 가를 수 없습니다. `review.enum.kind`를 schema에 추가하고(`contradiction|unsupported|missing-required`) `is_noise`가 그것을 읽습니다 — 대괄호에 실제 kind가 있으면 각괄호를 남겼든 아니든 무조건 항목이고, 자리표시자 **이름**(`kind`)이 남아 있으면 템플릿입니다. kind는 게이트가 실제로 작동하는 대상이므로, 실제 kind가 없는 줄은 게이트가 처리할 수 있는 항목이 아니라는 판단이기도 합니다.

### 이 수정 안에서 두 번 틀렸습니다

둘 다 돌려봐서 잡았고, 둘 다 **읽어서는 맞아 보였습니다.**

- **처음엔 "자리표시자를 다 지우면 잔여물이 비어야 템플릿"으로 만들었습니다.** 게이트 13케이스는 전부 맞았는데, 배포 `gaps.md` 템플릿의 Accepted 줄이 자리표시자 사이에 리터럴 라벨(`scope:` · `recheck:` · `as-of:`)을 갖고 있어서 잔여물이 비지 않았습니다 → 그 템플릿이 항목으로 세어져 `gaps`가 `records 0` → `records 1`로 회귀했습니다. 두 판정자를 같은 줄 목록에 나란히 먹이는 대조표를 만들고서야 보였습니다.
- **`sed`의 줄 연결 `\`가 또 `
`으로 먹혀** sed가 `n`을 파일명으로 읽고 실패했습니다. 실패하면 잔여물이 빈 문자열이 되고, 그 규칙에서 빈 문자열은 "템플릿"이므로 **모든 줄이 삭제되고 게이트가 통째로 열렸습니다.** 이 세션에서 백슬래시가 먹힌 게 다섯 번째입니다. 한 줄로 다시 쓰고, 그와 별개로 이 자리는 실패 시 **항목 쪽으로** 떨어지게 했습니다 — 게이트의 판정자가 오류로 침묵하면 안 됩니다.

### `countlines`의 한계를 숨기지 않고 적었습니다

`is_noise`와 `countlines`는 기본 판정(대괄호가 자리표시자를 열면 템플릿)을 공유하지만, kind enum 재정의는 `is_noise`에만 있습니다. `countlines`는 호출자가 준 패턴으로 서로 다른 원장을 세고(coverage `## legacy` 항목은 대괄호가 아예 없고, gaps와 Human queue는 enum이 다릅니다) 읽을 절 컨텍스트가 없기 때문입니다. **결과를 명시합니다**: 실제 kind를 각괄호로 감싼 gaps 항목(`- [<reference>] t001 — …`)은 여기서 과소 계수됩니다. 닫으려면 호출자가 자기 enum을 넘겨야 하고, 그때까지는 공유 규칙이 아니라 알려진 한계입니다.

### 역호환

형식 변경 없음(`review.enum.kind`는 schema 추가이고 기존 값을 바꾸지 않습니다). Echo에는 자리표시자 불릿이 `gaps.md`의 HTML 주석 안에만 있고 `nocomment`가 지우므로 출력이 동일하며, `documents/`가 비어 있어 게이트는 발동하지 않습니다.

## 2026-07-30.12

**Round 2 콜드 검토(4 관점)를 돌렸고 FAIL입니다.** `consecutive_passes` 0/2. 원시 발견은 56 → 19로 줄었지만 구성이 바뀌었습니다 — **critical 8건 중 6건이 직전 다섯 판이 넣은 것**이고, 그중 4건이 **그 판들이 만든 안전장치 자체**였습니다. 이번 판은 그중 계정 두 건만 고칩니다. 계정이 거짓이면 그 위의 모든 판정을 믿을 수 없고, Round 2 결과를 읽은 판단부터 흔들립니다.

### `sealed`가 "통과"라고 말하면서 "실행"을 셌습니다

`sealsrc`가 `index()`의 판정 **앞에서** 세팅되므로, 인용이 원문에 **없다고 확인된** truth가 `sealed`에 들어갔습니다. 묘비도 들어갔습니다.

이게 왜 심각한가 — WORKFLOW와 verify 스킬이 확인 화면에 이 문장을 쓰라고 **지시합니다**: *"축자 인용 존재는 validate가 N/N 확인 — 오탈자 검토는 불필요합니다."* validate가 내놓는 유일한 N/N이 이 줄입니다. 즉 계정이 **자기가 막으려던 거짓 기록을 생산**하고 있었습니다. 리뷰어 픽스처에서 실제 통과 9건인데 `11 sealed`가 찍혔습니다.

네 갈래로 쪼갰습니다: **통과 · 봉인 FAILED · 묘비(면제) · 미검사.**

```
truths 2 (1 sealed · 1 seal FAILED)        ← 실패가 통과에 섞이지 않습니다
truths 2 (1 sealed · 1 tombstone)          ← 묘비는 어느 쪽도 아닙니다
truths 2 (1 sealed ← 1 NOT checked)        ← 이제 이 표시는 "안 봤다"만 뜻합니다
```

묘비를 면제로 둔 것은 규격 때문입니다 — 철회된 truth의 인용은 원문에 **없는 것이 정상**이고(그 부재가 철회 사유입니다) 본문이 없는 stub도 적법합니다. 전에는 정상 묘비 하나가 깨끗한 광산에서 `← 1 NOT sealed`를 영구히 켰고, 그 표시를 설명하는 유일한 문서(이 CHANGELOG)는 그것을 "0으로 떨어뜨려야 하는 결함"으로 가르쳤습니다. 0으로 만드는 방법은 묘비를 지우는 것뿐이고 map 스킬이 그것을 금지합니다.

### `materials`가 진실 파일에 매달려 있었습니다

`N_MAT`이 truths awk의 부산물이었고 그 awk는 `t*.md`가 하나도 없으면 통째로 건너뜁니다. 그래서 **gather 완료 ~ map 시작 사이 — 모든 프로젝트가 반드시 지나는 구간 — 에서 자료를 전부 검사하고도 `materials 0`을 찍었습니다.** 같은 프로젝트에서 `status`는 `materials: 3`이라고 말했고, verify 스킬은 두 숫자를 **모두 인용하라**고 지시합니다. 리뷰어 셋이 독립적으로 찾았습니다.

이제 자료를 **검사하는 루프 안에서** 셉니다. `converted.md`가 없는 폴더는 세지 않고(그 자체가 별도 지적), `paths.materials`를 딴 곳으로 돌리면 정직하게 0입니다.

### 역호환

형식 변경 없음. Echo는 묘비가 0개이므로 출력이 이전과 동일합니다.

### 남은 것 — 직전 다섯 판이 넣은 critical 4건

`is_noise`의 "두 번째 자리표시자" 규칙이 **채워진 항목**을 삭제(각괄호 토큰이 하나 더 있으면) · `fid_body`의 형제 절 종료자가 **더 깊은 레벨**에서도 발동 · `paths` 문자열 비교가 `./materials`를 거짓 차단 · 길이 게이트 제거로 `#` 한 글자 본문이 봉인 통과. 한 번에 하나씩 고칩니다.

## 2026-07-30.11

**봉헌 게이트의 마지막 알려진 우회를 닫았습니다.** Round 2 콜드 검토를 걸기 직전에 확인해 보니 B2가 열려 있었습니다 — `# Fidelity violations` 아래에 `## round 2` 같은 하위 헤딩 하나만 있으면, 그 아래 열린 위반과 `final.md`이 공존하는데 `✓ all checks passed`가 나왔습니다. 계정은 `1 gate-checked`라고 정직하게 말했습니다: 게이트가 **돌았고**, 절을 비었다고 읽었습니다.

원인은 종료 조건이었고, **양쪽 다 틀렸습니다.** 이 파일은 두 선택지를 각각 한 번씩 실어봤습니다:

- **자기 레벨에서만 끊기**(`^#`) → 다른 절을 `##`로 쓴 파일에서 위반절이 EOF까지 흘러, 권고 findings가 위반으로 세어지고 **깨끗한 문서가 막혔습니다.**
- **모든 헤딩에서 끊기**(`^#+`) → 절 **안의** 하위 헤딩이 절을 끝내, `## unsupported`로 묶은 위반이 절 밖으로 나가고 **게이트가 빈 절을 읽었습니다.**

레벨만으로는 가를 수 없습니다 — 규격이 레벨을 정하지 않았기 때문입니다. 두 경우를 가르는 것은 **그 헤딩이 review.md의 다른 절 이름인가**이고, `review.sections`가 이미 그 목록을 갖고 있었습니다. 그래서 읽습니다. 형제 절 이름이면 어느 레벨이든 절을 끝내고, 아니면 하위 헤딩이므로 절 안에 남습니다. 네 방향 전부 확인했습니다.

부수 효과로 **`review.sections`가 처음으로 소비자를 얻었습니다.** 존재 강제는 여전히 off입니다 — 그건 마이그레이션 비용이 있는 별개 결정이고 사용자 몫입니다. schema 주석을 그 구분에 맞게 고쳤습니다("읽지만 존재를 강제하지는 않는다", 그리고 그 목록이 없으면 왜 두 종료 조건이 양방향으로 틀리는지).

### 역호환

형식 변경 없음. 배포 `review.md` 템플릿(네 절 전부 `#` 레벨)은 그대로 통과합니다.

## 2026-07-30.10

**뿌리 C 마무리.** 같은 개념을 읽는 코드가 여러 벌 있고 그 벌들이 서로 다르게 답하던 다섯 자리를 하나씩 합쳤습니다.

- **두 낱말 태그가 영구 거짓 실패였습니다.** `required_tags`는 공백으로 이어붙여 공백으로 쪼갰고 truth의 `tags`는 콤마로 쪼갰습니다. 그래서 `required_tags: [계약 범위]`가 태그 **둘**(`계약`·`범위`)이 되어 둘 다 "no truths"로 뜨고, **정작 실제 태그는 한 번도 검사되지 않았습니다.** FORMATS는 required_tag 0건을 missing-required 충실성 위반으로 규정하므로, 광산이 해소 불가능한 위반 두 개를 달고 있으면서 요청한 검사 하나를 잃은 상태였습니다. 이제 한 줄에 하나씩 ENVIRON으로 넘겨 `tags`와 같은 방식으로 쪼갭니다.
- **`resolution.winner`의 자기판정만 0패딩을 정규화하지 않았습니다.** `t005.md`에 `winner: [t5]`라고 쓰면 "남이 이겼다"로 읽어 **승자를 `discarded`로 바꾸라고** 지시했고, 그 지시를 따르면 사용자가 고른 값이 광산에서 사라집니다(`pull`이 usable 0). 같은 함수의 `winnerof`·`reflist`는 처음부터 정규화했고 `tidn3`도 이미 계산돼 있었습니다.
- **날짜를 판정하는 곳이 하나뿐이고 그 하나가 값을 안 봤습니다.** `is_date()` 하나로 합쳤습니다 — 형태(`YYYY-MM-DD`, 0패딩)와 값(월 1–12, 일 1–31). 이제 `added`·`retrieved_at`·`verified_at`이 실제로 날짜인지 확인받습니다. 전에는 `retrieved_at: (미정)`이 FORMATS가 "재확인 가능성의 앵커"라 부르는 필드를 충족했습니다. coverage의 `ruled:`도 같은 기준이 됩니다 — 전에는 `2026-99-99`를 기록된 판정으로 인정하고 `2026-7-3`을 "날짜가 없다"고 했습니다. 귀속 요구도 따옴표 **한 개**가 아니라 내용 있는 짝(`"[^"]+"`)을 요구합니다.
- **참조 필드가 절반만 정규화됐습니다.** `conflict_with`·`superseded`·`derived_from`·`corroborated_by`는 `t5`를 `t005`로 해소했고 `corrects`·`cited_truths`는 "그런 것 없음"으로 답했습니다 — 그래서 존재하는 truth를 두고 "이 문서는 staleness 감지에서 면제된다"고 겁을 줬습니다. `tfile_for()`·`mdir_for()` 하나씩으로 합쳤습니다(어느 패딩이든 해소, 표시는 사용자가 쓴 그대로).

### 역호환

형식 변경 없음. Echo(진실 256개)를 읽기로 확인했습니다 — `added`/`retrieved_at`/`verified_at`이 전부 `YYYY-MM-DD`이고 참조 필드의 짧은 id가 0개이므로 새 검사 넷이 거짓 실패를 만들지 않습니다.

### 남은 뿌리 C 한 건

`census`·`status`·`pull`이 schema의 enum을 awk/case로 베껴 쓰는 것(B9)은 넣지 않았습니다. 세 명령의 출력을 동시에 건드리는 유일한 항목이라 별도 판으로 둡니다 — 한 판에 여러 벌을 고치다 새 구멍을 낸 이력이 두 번 있습니다.

## 2026-07-30.9

뿌리 B의 마지막 한 건과 **뿌리 C**를 닫았습니다. 둘 다 같은 축입니다 — "규격을 읽는다고 적혀 있는데 실제로 읽는가".

### A1 — 명부를 기억하는 대신 유도합니다

schema를 못 읽으면 멈추는 가드가 키 **4개**만 지키고 있었습니다. 실제로 읽는 키는 **22개**입니다. 그래서 `material.fm.required_when.research` 한 줄이 없으면 url·retrieved_at 없는 fetched 값이 통과했고, v0.1.0 schema(27줄)를 그대로 두고 bin만 갱신한 설치에서 실제로 발생합니다.

명부를 **소스에서 뽑습니다** — `grep -oE 'sch [a-z][a-z_.]+'`. 손으로 관리하는 목록은 드리프트하고, 그 드리프트는 이 가드가 막으려는 방식으로 정확히 안 보입니다. 유도 자체가 실패하면(10개 미만) 조용히 4개로 후퇴하지 않고 **그 사실을 지적한 뒤** 후퇴합니다 — 말 없는 후퇴는 같은 침묵-0을 한 층 위에서 반복하는 것입니다.

### 뿌리 C — 값 리더 네 벌이 이제 같은 값을 봅니다

`census`의 `val()`만 **인용부호를 벗기지 않았습니다.** 나머지 셋(validate·reindex·pull)은 벗겼습니다. 결과:

- `status: "ok"` 로 쓴 truth가 상태 집계에서 빠져 `live 0`이 되고, `✗ status tallies sum to 0 but there are 2 truth file(s)`가 뜨고, **그 진단이 대는 두 원인이 둘 다 거짓**이며 지시받은 `validate`는 `✓`였습니다. 이제 `live 2`입니다.
- `material` status를 읽는 census의 인라인 리더도 같아서 `status: "retracted"` 자료가 분모에는 들어가고 분자에서는 빠져 `coverage 1/2`였습니다. 이제 `1/1`입니다.
- `coverage`의 `source` 추출기는 인용·주석 **둘 다** 안 벗겼습니다. `source: "m001"` 로 쓴 truth는 coverage 섹션에 없어도 통과했습니다 — FORMATS의 "adding a truth without updating coverage fails"가 거짓이었습니다. 이제 잡힙니다.

덤으로 `pull`의 `val()`에 리터럴 SOH 바이트가 박혀 있던 것을 `reindex`가 이미 쓰는 `\x01` 이스케이프로 바꿨습니다. 소스에 보이지 않는 제어문자가 남아 있는 것은 다음 사람이 읽을 때의 함정입니다.

### 역호환

형식 변경 없음. Echo(진실 256개)를 읽기로 확인했습니다 — 인용된 `status`/`source` 값이 0개이므로 census·coverage 판정이 달라지지 않습니다.

## 2026-07-30.8

**Round 1 콜드 검토(5 관점) + 방어자 triage 결과, 47건이 살아남았습니다.** 그 47건을 뿌리로 묶으면 세 개가 26건을 만들고 critical 11건 중 10건을 만듭니다. 이번 판은 그중 **가장 큰 뿌리 하나**만 다룹니다 — 한 번에 여러 뿌리를 건드린 지난 판이 스스로 5개의 새 결함을 만들었기 때문입니다.

### 뿌리 B — "검사 0회"와 "통과"가 같은 출력이었다

critical 8건이 전부 같은 모양이었습니다. schema 키가 없어서 · `source:`가 비어서 · 본문에 검사할 줄이 없어서 · frontmatter가 안 닫혀서 · `paths`가 딴 곳이어서 · 문서 폴더가 glob에 안 걸려서 — **검사가 한 번도 돌지 않았고, 출력은 `✓`였습니다.** 개별 수정으로는 닫히지 않습니다: 검사를 추가할수록 0회 실행될 경로가 늘어납니다.

**계정(accounting)을 넣었습니다.** `validate`가 판정 앞에서 **무엇을 몇 개 실제로 검사했는지** 항상 찍습니다:

```
  examined: materials 1 · truths 2 (1 sealed ← 1 NOT sealed) · documents 1 (1 consecrated, 0 gate-checked ← 1 NOT gate-checked)
```

계정은 아무것도 판정하지 않습니다. **"안 봤다"가 "보고 아무것도 못 찾았다"와 닮는 것을 끝냅니다.** 이제 `source:` 빈값(아직 미수정)은 `✓` 옆에 `1 NOT sealed`를 달고 나오고, 다음에 어느 방향으로 새든 같은 자리에서 드러납니다.

같은 판에서 이 뿌리의 두 건을 닫았습니다:

- **게이트가 읽을 수 있는 제목이 없으면 그것 자체가 위반입니다.** `fid_body`는 절이 **비었을 때**(정상)와 **제목을 못 찾았을 때**(구멍) 똑같이 빈 값을 돌려주고, 게이트는 후자를 전자로 읽었습니다. 일곱 모양이 그렇게 통과했습니다 — `(2건)` 접미어 · 꼬리 콜론 · `1.` 번호(배포 `review.md` 템플릿 주석이 네 절에 직접 번호를 붙여 유도합니다) · 대소문자 · 병기 제목 · 꼬리 NBSP · 들여쓴 헤딩. 제목 부재는 이제 파일 부재와 같은 실패입니다. 같은 이유로요 — **게이트가 침묵한 것이지 통과시킨 것이 아닙니다.**
- **`paths`가 가리키는 폴더가 없거나, 광산 내용이 그 밖에 있으면 지적합니다.** FORMATS가 `paths` 변경을 명시적으로 허용하므로, 폴더를 옮기다 오타 하나로 두 막이 조용히 꺼지고 `✓`가 나왔습니다.

### 이 판에서 내가 만든 버그 3개 (전부 잡음)

계정을 넣으면서 awk 배열 이름을 충돌시켰고(`_t`가 이미 split 대상), `printf` 형식 문자열의 `
`이 실제 개행이 돼 인자가 밀렸고(요약이 두 줄로 쪼개져 엉뚱한 값이 찍혔습니다), `N_GATED` 증가를 `continue`/`break`가 건너뛰는 자리에 뒀습니다. 셋 다 **돌려봐서** 나왔습니다 — 읽어서는 세 개 다 맞아 보였습니다.

### 뿌리 B의 나머지 세 건 — 계정이 가리킨 자리를 닫았습니다

계정을 넣은 직후 `1 NOT sealed`로 드러난 셋입니다. 고친 뒤 그 숫자가 0으로 떨어지는 것으로 확인했습니다 — 고쳤다고 주장할 필요가 없었습니다.

- **`source:`가 비면 봉인이 0회 돌았습니다.** truth의 필수 필드 검사가 **키의 존재만** 봤습니다(`for(rk in reqkey) ... in kcount`). 봉인은 `tsrc!=""`로 감싸여 있으니 값이 비면 통째로 건너뛰고, 날조 본문이 `status: ok`로 들어가 `pull`에서 usable로 나왔습니다. 다른 네 artifact(project·material·plan·verify)는 처음부터 값을 봤습니다(`[ -n "$(fm ...)" ]`) — **봉인을 지닌 유일한 artifact만** 키 존재 검사였습니다.
- **본문에 검사할 줄이 없으면 봉인 대상이 0줄이었습니다.** 봉인은 줄 단위라 0줄이면 0회입니다. FORMATS는 축자 본문을 필수로 규정하는데 본문이 있는지 확인하는 코드가 없었습니다. 묘비(`retracted`)는 면제입니다 — 정당하게 stub일 수 있습니다.
- **frontmatter가 닫히지 않으면 그 파일의 모든 검사가 0회였습니다.** `tf_done()`이 **닫는** `---`에서 실행되므로, 없으면 파서가 EOF까지 frontmatter로 삼켜 id-파일명 대조·source 존재·status enum·resolution enum·봉인이 전부 실행되지 않았습니다. 직전 판에 넣은 가드는 **1행만** 봤습니다.

이 판에서도 내가 두 개를 만들었고 둘 다 돌려봐서 잡았습니다: awk 배열 이름을 또 충돌시켰고(`_a`가 이미 split 대상 — 직전 판의 `_t`와 같은 실수), `if`를 빠뜨린 조건절을 넣었습니다. 그 뒤 BEGIN의 split 배열 이름 10개(`_a _b _c _d _k _p _r _s _t _y`)를 전수 확인해 새로 쓴 두 이름(`_bt _st`)과 겹치지 않음을 확인했습니다.

### 역호환

형식 변경 없음. 기존 광산은 그대로 통과하고 `examined:` 한 줄이 추가될 뿐입니다. Echo(진실 256개)를 읽기로 확인했습니다 — 빈 필수키 0 · 본문 0줄 0 · frontmatter 미닫힘 0이므로 세 검사 모두 거짓 실패를 만들지 않습니다.

## 2026-07-30.6

전수검사(5개 관점 콜드 검토, 저장소 스냅샷 고정 후 병렬)를 돌려 51건을 받았습니다. 판정 기준은 "결함이 고쳐졌나"가 아니라 **"고친 것이 안 고친 것만 못하지 않은가"** 였습니다. 결과에 따라 **새 쓰기·감사 명령을 이번 번들에서 되돌리고**, 확인된 순손해 4건을 고쳤습니다.

### 되돌린 것

**`weavedoc audit` · `weavedoc new-truth` · `weavedoc supersede` 세 명령과 `weavedoc-audit` 스킬을 뺐습니다.** 검토가 찾은 결함 중 대부분이 이 표면에 몰려 있었습니다 — `audit` A2의 stale 검사는 awk 문자열 안에 리터럴 개행이 들어가 **출하 이후 한 번도 실행된 적이 없고**(`2>/dev/null`이 문법 오류를 삼켰습니다), `supersede --type attribute`는 규격이 양쪽 `ok`로 남기라고 한 병기를 한쪽 `discarded`로 파괴했으며, `new-truth`는 `--status conflict`로 validate가 곧바로 거부할 파일을 쓰고 `> [machine-note]` 줄을 진실로 승격했습니다.

설계 자체를 버린 것은 아닙니다. 되돌린 것은 **구현**이고, 각 명령은 자기 검토 라운드를 거친 뒤 다시 들어옵니다. 규격 추가분(`origin: research` · truth `retracted` · material `corrects` · truth `superseded` · Human queue `[state] [ownership]` · coverage `## legacy` · `verify.fm.*`)과 그에 대한 `validate` 검사는 **그대로 남습니다** — 이미 그 형식으로 기록된 광산이 계속 검사받아야 하기 때문입니다.

### 고친 것 — 순손해 4건

- **봉헌 게이트의 자리표시자 판정이 앵커 없이 매칭**되어, 템플릿 모양을 그대로 쓴 진짜 위반(`- [<contradiction>] 3장 — …`)이 게이트를 통과했습니다. 되돌리기 전 버전이 막던 입력입니다. 이제 **줄 시작에 앵커**되고, **두 번째 자리표시자가 남아 있을 때만** 미작성 템플릿으로 봅니다 — 절반만 채운 줄은 실제 항목으로 세어 막습니다. 판정이 갈리면 안 되는 짝인 `countlines`도 같은 두 조건으로 맞췄습니다.
- **닫히지 않은 `<!--`가 게이트를 무력화**했습니다. 게이트는 주석을 지우고 읽는데, 끝까지 닫히지 않은 주석은 그 아래 전부를 지웁니다. 보관용 주석을 닫는 걸 잊으면 열린 위반이 통째로 사라진 채 "깨끗함"이 나왔습니다. 이제 `review.md`의 주석 균형을 게이트와 같은 자리에서 검사합니다.
- **census의 coverage 분자가 철회된 자료의 섹션을 셌습니다.** 분모는 빼는데 분자는 세어 `2/1`이 나왔고, 진단문이 대는 두 원인이 **둘 다 거짓**이었으며, 문서가 처방한 탈출구(`## legacy`)를 따르면 validate가 빨개졌습니다. 자료는 보통 **매핑된 뒤에** 철회되므로 두 집합에 다 들어갑니다 — 분자에 같은 규칙을 적용했습니다.
- **`status`가 `documents/*/review.md`의 Human queue를 안 읽어 "0"을 단언**했습니다(`validate`는 같은 파일을 읽고 있었습니다). 두 소비자가 쓰는 파일 목록을 `hq_files()` 하나로 합쳤고, 그 과정에서 **경로에 공백이 있으면 소유권 검사가 통째로 꺼지던 문제**(목록이 공백으로 이어붙인 문자열이었습니다)도 같이 닫혔습니다. 읽는 헤딩 레벨도 `validate`와 동일하게 맞췄습니다 — `verify.md`는 `##`, `review.md`는 `#`을 씁니다.

### 고친 것 — 선재 결함, 1차: 게이트 3구멍 + 템플릿 (4)

봉인을 본문 전 줄로 넓힌 이득이 **게이트의 문이 열려 있어서** 문서에 도달하지 못하고 있었습니다. 네 군데 다 새 규격 없이 닫았습니다.

- **`final/` 디렉터리가 게이트 검사 대상이 아니었습니다.** FORMATS는 다중 파일 출력을 1급 형태로 규정하는데 게이트는 `final.md`만 찾았으므로, **다중 파일 문서는 한 번도 게이트를 거친 적이 없습니다.** `cmd_status`도 같은 짝이라 함께 고쳤습니다 — 다중 파일 문서를 계속 "→ write"로 보고하면 이미 끝낸 단계로 되돌립니다.
- **`review.md`가 없으면 게이트를 건너뛰었습니다.** 조건이 두 파일의 존재를 모두 요구했기 때문에, 리뷰 파일을 지우면 불변식이 실패하는 대신 **꺼졌습니다.** 게이트 자신의 기록이 없다는 것은 게이트가 돌지 않았다는 가장 강한 신호이므로 이제 그 자체를 위반으로 봅니다.
- **`## Fidelity violations`(레벨 2)로 쓴 위반은 읽히지 않았습니다.** 규격이 이 절의 레벨을 정하지 않았는데 게이트는 레벨 1만 읽었습니다. `hq_body`와 같은 이유로 `fid_body`를 두어 양쪽 레벨을 읽고, 제목 사본 검사도 레벨 무관으로 셉니다. 같은 수정으로 반대 방향 결함도 닫혔습니다 — 레벨 1 절 추출기가 `##` 제목에서 멈추지 않아 **위반절이 비어 있는데도** 그 뒤 권고 findings 전부를 위반으로 세어 깨끗한 문서를 막고 있었습니다.
- **`fm()`이 YAML 꼬리 주석을 안 벗겼습니다.** 배포 템플릿이 열거값을 인라인 주석으로 설명하므로(`provenance: stated  # stated | adopted | derived`), **문서대로 템플릿에서 프로젝트를 만들면 첫 걸음에서 `validate`가 17건 실패**했습니다(`plan.md`·`truth.md`까지 합치면 46건). 인용된 값은 그대로 둡니다 — 인용 안의 `#`는 리터럴이고 템플릿이 `claim`·`location`을 인용합니다. **값 리더가 다섯 개**(`fm` + `validate`·`census`·`reindex`·`pull`의 `val()`)라서 다섯 곳을 함께 고쳤습니다. `fm()`만 고쳤을 때는 truth 파일이 여전히 실패했습니다 — 이 되돌리기가 막으려던 바로 그 "한쪽만 고침"입니다.

### 고친 것 — 선재 결함, 2차: 나머지 전부 (19)

앞 절에 "아직 열려 있는 것"으로 6건만 적었는데 그것은 전체가 아니라 눈에 띄던 부분이었습니다. **부분 기록을 총계로 인용한 것** — 이 도구가 막으려는 동작 그대로입니다. 실제 잔여는 19건이었고 아래가 전부입니다.

**잘못된 데이터를 쓰거나 검사가 조용히 통과하던 것 (6)**

- `retag`이 백슬래시 든 태그로 frontmatter를 두 줄로 쪼개놓고 `validate`가 통과했습니다. `awk -v`가 값에 이스케이프 처리를 하기 때문입니다. `fm_set`·`pull`은 이미 ENVIRON을 쓰고 있었고 **파일을 쓰는 쪽만 마지막까지 `-v`로** 남아 있었습니다.
- 인용 봉인의 **길이 임계값을 없앴습니다.** awk의 `length()`는 UTF-8 로케일에서 문자를, C에서 바이트를 세므로 "10"이 기계마다 한국어 3자와 10자로 갈렸습니다 — 같은 광산이 다른 판정을 받았고, 임계값 미달인 줄은 **아예 검사되지 않았습니다.** 짧은 문자열의 부분일치는 값이 싸고 통과 쪽으로 기울므로 건너뛸 이유가 없습니다. (로케일 4종에서 동일 결과 확인.)
- 같은 자리에서 묘비 판정이 **본문 줄 순서에 의존**하던 것도 고쳤습니다. 첫 일치 줄에서 판정해 같은 파일이 줄 순서에 따라 통과/실패했습니다. 이제 본문을 다 읽은 뒤 판정합니다 — 한 줄이라도 원문에 없으면 철회 사유가 성립합니다.
- `conflict_with` **상호성**을 강제합니다. 한쪽만 선언하면 READ.md 규칙 2("양쪽 다 사용 불가")를 어느 소비자도 적용할 수 없어 `pull`이 침묵한 쪽을 usable로 내보냈습니다. 0패딩 표기 차이(`t1` ↔ `t002`)도 상호로 인정합니다.
- `config`의 `gaps.markers`가 잘못된 정규식이면 grep이 exit 2를 내는데 `2>/dev/null`이 삼켜 **"0건"으로 보고**했습니다. 이제 스캔 전에 패턴을 검사하고, 갭이 아니라 도구 설정 오류이므로 유일하게 non-zero로 끝냅니다.
- **frontmatter 키 중복**을 잡습니다. `fm`은 첫 값, validate/reindex는 마지막 값, census는 둘 다 세어 한 필드에 세 답이 나왔습니다. census에 "상태 합계가 파일 수와 맞는가" 산술 검사도 넣었습니다.

**should-fix (8)**

- `validate`가 **frontmatter 없는 truth 파일의 원인을 말합니다.** 전에는 "reindex를 돌려라"만 반복하고 reindex는 성공을 보고하는 무한 루프였고, 진짜 원인은 `reindex --check`만 알고 있었습니다. 그 경우 인덱스 탓을 하지 않도록 메시지도 억제합니다.
- 폴더 이름에 **공백**이 있으면 `$(doc_ids)`/`$(material_ids)`가 단어 분할돼 실제 폴더는 검사되지 않고 유령 id 둘이 보고됐습니다. 8개 순회를 전부 줄 단위 읽기로 바꿨습니다(`< <(...)`로, `prob` 집계가 서브셸에서 사라지지 않게).
- `resolution`의 **enum 3종을 검사합니다.** 손으로 쓴 결정 기록은 전부 무검사였고 `decided_by`는 schema에 아예 없었습니다(추가함). 결정의 출처를 적지 않은 resolution도 지적합니다 — 사람이 판정했는지 기계가 골랐는지가 두 번째 막입니다.
- `pull`만 `\x01`을 안 벗겨 소비자 조회에서 필드가 밀렸습니다.
- `truth.fm.required`/`enum.status`/`enum.provenance`와 resolution enum 3종을 **schema에서 읽습니다.** 전에는 awk에 하드코딩돼 FORMATS.md의 "schema가 이긴다"가 truth 파일에 대해 거짓이었습니다.
- census가 **최소 id보다 아래의 번호 구멍**을 보고합니다. id는 t001부터 할당되므로 가장 낮은 파일이 t011이면 t001–t010은 사라진 것인데, 살아있는 id 사이의 구멍만 보고 있었습니다.
- `plan.md`의 `cited_truths`가 실제 truth를 가리키는지 검사합니다. 이 목록이 Trigger A의 조회 키이므로 끊어진 id는 그 문서를 **영구히 staleness 대상에서 제외**시킵니다.
- review 스킬이 `status: escalated`를 지시하던 것을 고쳤습니다 — `plan.fm.enum.status`에 없는 값이라 지시대로 하면 `validate`가 깨졌습니다. 에스컬레이션은 `review.md`의 `# Human queue`에 둡니다.

**nice-to-have (5)**

- `reindex --chek` 같은 오타를 조용히 무시하고 **쓰기 모드로 실행**하던 것을 거부합니다.
- `retag`이 **CRLF을 보존**합니다. 태그 하나 바꾸는 명령이 전량 diff를 만들었습니다. CR 탐지는 `grep`이 아니라 bash `read`로 합니다 — MSYS의 grep은 입력에서 CR을 지우므로 `grep -q`는 한 번도 일치한 적이 없었습니다.
- 위반절의 **괄호 없는 산문은 항목이 아닙니다.** 빈 절에 "(없음)"이라 적으면 열린 위반으로 읽혀 문서를 막았습니다. `[kind]`가 있는 줄은 불릿이 없어도 계속 항목으로 셉니다.
- `gaps`가 **원시 스캔임을 명시**하고 `gaps.md`의 수용 건수를 함께 찍습니다. 줄어들지 않는 숫자는 읽히지 않게 됩니다.
- `templates/material.md`의 status 열거에 `retracted`를 넣었습니다.

### 검증 중에 스스로 만들어 잡은 것 (3)

이 세션의 수정 작업이 만든 결함입니다. 셋 다 검증 단계에서 드러났고 고쳤습니다 — 기록해 두는 이유는 warm 검증의 한계를 보여주기 때문입니다.

- `truth.fm.required`를 schema에서 읽는 배열(`reqkey`)을 **만들어놓고 읽지 않았습니다.** 필수 키 검사는 하드코딩된 채였고, 그런데 위 절에는 이미 "schema에서 읽습니다"라고 적어 놨습니다 — 배선이 생기기 전에 주장을 먼저 적은 것. 이제 실제로 읽습니다(schema에 `location`을 추가하면 validate가 따라오는 것으로 확인).
- 그 수정이 새 위험을 만들었습니다: **schema를 못 읽으면 검사가 실패하는 대신 꺼집니다.** 하드코딩일 때는 항상 돌았습니다. 그래서 `validate`가 이제 SoT를 **먼저** 확인하고, 읽을 수 없으면 다른 판정을 내리지 않고 그 자리에서 멈춥니다 — 침묵은 통과와 구분되지 않기 때문입니다.
- CRLF 보존이 **죽은 코드**였습니다. CR 탐지를 `grep -q`로 했는데 MSYS의 grep은 입력에서 CR을 지우므로 한 번도 일치한 적이 없습니다. 읽어서는 맞아 보이고 돌려봐야 드러나는 종류입니다. bash `read`로 바꿨습니다.

### 새로 생긴 것 — 검증 수렴 루프

`config.yaml`에 `repeat`("clean rounds in a row required to pass")이 **선언되어 있었지만 아무 스킬도 읽지 않았습니다.** 값도 `1`이라, 읽혔더라도 "한 번 깨끗하면 끝"이었습니다. 선언만 있고 배선이 없는 노브 — 이 세션이 찾아낸 결함 유형 그대로였고, 형제 저장소 GroveSpec은 같은 노브를 `consecutive_passes` 카운터로 끝까지 이어 놓았습니다.

이번 세션 자체가 `repeat: 1`이 부족하다는 실측입니다. 4라운드째 검토에서 선재 결함 20건이 나왔고, 그 수정 중 셋은 죽은 코드이거나 거짓 주장이었습니다. 한 번 깨끗한 라운드는 **그 라운드에 대한 증거이고 대상에 대한 증거가 아닙니다.**

- **`repeat`이 scale별로** 갈립니다 — `skip` 0 · `light`/`standard` 1 · **`full` 2**. 리뷰어 수가 이미 scale로 갈리던 것과 같은 축입니다. `max_rounds`는 3 → 5(루프가 두 번째 통과를 얻을 여유).
- **`consecutive_passes`** — `verify.fm.optional`(있으면 int, 없으면 0)과 `review.fm.optional`. 깨끗하면 +1, 실패하면 **0**, 그리고 **step 0의 기준선이 움직였으면 0**. 라운드마다 기록하므로 콜드 세션이 루프를 처음부터 다시 돌리지 않고 이어받습니다.
- **`status: in-progress`** 추가 — 깨끗했지만 카운트가 `repeat`에 못 미친 상태. `passed`는 카운트가 도달했을 때만 씁니다. 전에는 이 상태를 적을 값이 없어 한 번 통과가 곧 `passed`였습니다.
- **`## Verified units`가 통과 기준을 기록**합니다(`passes 2/2`). 나중에 `repeat`을 올렸을 때, 예전의 낮은 기준으로 통과한 단위가 새 기준을 조용히 물려받지 않고 드러납니다.
- **`escalated`는 도달한 연속 횟수로 보고**합니다(`2 rounds, 1/2 clean in a row`) — "passed"가 아니라.
- `review.md`에 frontmatter(`round`·`consecutive_passes`)와 **빠져 있던 `# Human queue` 절**이 들어갔습니다. `review.sections`가 요구하는데 템플릿에 없었습니다.

**대상은 루프 내내 얼려 있습니다.** verify step 0이 기준선을 고정하고 움직이면 그 라운드를 FAIL시킵니다 — 연속 통과가 의미를 갖는 이유가 그것이고, 없으면 움직이는 표적의 통과를 세게 됩니다. 광산이 자라는 문제는 이 카운터가 아니라 `stale` + `## Verified units` 단위 원장이 따로 처리합니다(두 축은 별개).

**역호환 — 정정.** 처음 이 문단에 "기존 `verify.md`는 그대로 통과합니다"라고 적었는데 **거짓입니다.** frontmatter만 보면 맞습니다(`consecutive_passes`는 optional, 없으면 0). 그러나 같은 번들이 `verify.sections`를 강제하게 됐으므로, `## Human queue`·`## Adjudications`가 생기기 전에 쓰인 `verify.md`는 **`validate`에서 2건 실패**합니다. Echo(세 절을 모두 가진 광산) 하나만 확인하고 일반 주장을 쓴 것이 원인입니다.

**마이그레이션**: 기존 `truths/verify.md`에 빠진 절의 **빈 제목만 추가**하면 됩니다(`## Verified units` · `## Human queue` · `## Adjudications` — 헤딩 레벨은 `#`/`##` 아무 쪽이나). 오류 메시지가 빠진 절 이름을 정확히 말해 줍니다.

**왜 `verify.sections`는 강제하고 `review.sections`는 안 하는가** — 같은 판단을 두 곳에 다르게 적용한 것이 맞고, 이유는 이렇습니다. `verify.md`는 프로젝트당 한 파일이고, `## Verified units`가 없으면 전역 `passed`가 그 뒤에 태어난 단위를 조용히 덮습니다(단위별 정직성이 담기는 유일한 자리입니다). `review.md`는 문서당 한 파일이고, 게이트는 필요한 절을 헤딩 레벨 무관으로 이미 읽습니다. 그래도 비대칭이 불편하면 되돌릴 수 있습니다 — 강제를 빼는 쪽이 한 줄 더 쌉니다.

### 커밋 후 정적분석에서 나온 것 (1)

실기 콜드 라운드 전에 소스만 보는 검사를 한 번 더 돌렸습니다 — 이번 세션에 실제로 물렸던 결함 유형을 자동 검사로 만든 것(죽은 함수 · 채우고 안 읽는 배열 · schema 키 미독 · config 노브 미독 · 스킬이 쓰는 enum 값이 schema에 없는 것 · awk 단일인용 안의 아포스트로피 · 리터럴 제어문자 · schema 섹션 목록 ↔ 템플릿 헤딩).

- **`verify.sections`가 소비자를 잃었습니다.** 그 키를 읽는 유일한 곳이 감사 레인 A2였고, 그 레인을 되돌리면서 schema에 선언되고 FORMATS가 서술하는데 **아무도 강제하지 않는** 상태가 됐습니다. 특히 `## Verified units`는 단위별 정직성을 담는 절이라, 없으면 전역 `passed`가 그 뒤에 태어난 단위를 조용히 덮습니다. `validate`가 검사하게 복구했습니다(헤딩 레벨 무관 — 규격이 레벨을 정하지 않았고 게이트가 이미 그 교훈을 비싸게 배웠습니다).

같은 검사가 `review.sections`도 미독으로 잡았지만 **넣지 않았습니다.** 그건 한 번도 강제된 적이 없어서, 지금 넣으면 복구가 아니라 **새 형식 요구사항**이고 네 번째 절이 생기기 전에 쓰인 `review.md`를 깨뜨립니다. 마이그레이션 비용이 있는 결정은 정리 작업이 아니라 사용자 몫이라, schema에 왜 서술 전용으로 두는지 적어 두었습니다.

그리고 `*.fm.optional` 계열이 **의도적으로** 서술 전용이라는 것을 schema 머리말에 명시했습니다. 선언만 있고 안 읽히는 키는 강제되는 키와 구분되지 않고, `repeat`이 정확히 그렇게 방치돼 있었습니다 — 다음 정적분석이 "잊고 배선 안 한 것"과 "일부러 서술만 한 것"을 가를 수 있어야 합니다.

나머지 검사는 전부 깨끗했습니다: 죽은 함수 0 · 안 읽는 배열 0 · awk 안의 아포스트로피 0 · 리터럴 CR 0 · 스킬·템플릿이 쓰는 status 값 14개 전부 schema에 존재 · 템플릿 헤딩이 schema 섹션 목록과 일치.

### 아직 열려 있는 것

**이 번들에 대한 콜드 검토는 0회입니다.** 위 수정은 전부 warm 검증 — 고친 사람이 고른 케이스로 확인한 것이며, 이 저장소의 교리대로 warm은 cold을 대체하지 않습니다. 되돌린 세 명령(`audit`·`new-truth`·`supersede`)은 각자 검토 라운드를 거친 뒤 다시 들어옵니다.

## 2026-07-29.4

한 세션에서 실사용 로그를 검토해 두 가지를 만들고(감사 레인 · Human queue 소유권), 이어서 나머지 다섯 건을 마저 구현한 뒤, **4개 관점 콜드 검토**로 결함을 잡아 고쳤습니다.

### 새로 생긴 것

**감사(audit) 레인** — `validate`(형식)와 `verify`(충실성) 사이의 세 번째 레인. 묻는 것은 *"광산이 자기 자신에 대해 하는 말이 맞나"*입니다.
- `weavedoc audit` — 기계 판정 A1~A5(장부 카운트 · verify 상태 정합 · resolution 상호성 · 중복/과소 진실 · 잔여 파일). **출력이 항상 "안 본 것"으로 끝납니다.**
- `weavedoc-audit` 스킬 — 고정 차원 A1~A7. A6(`as_of` 값의 진위)·A7(파일 간 의미 표류)은 판단 몫.
- **루프가 없는 것은 의도**입니다. verify/review는 대상이 고정이고 발견이 열려 있어 반복하지만, 감사는 반대 모양(대상이 열려 있고 검사가 고정)이라 **목록이 루프를 대신합니다.** 대신 정직한 한계 두 가지를 규격에 적었습니다 — 목록은 커버가 아니라 표본이므로 **밖에서 온 발견에는 A8을 추가**하고, 런 중 수리는 앞선 판정을 무효화하므로 **끝나고 기계 절반을 다시 읽습니다.**
- 비용은 광산 크기가 아니라 **변경량**에 비례합니다(A6/A7을 `audited_at` 이후 변경분으로 한정).

**쓰기 경로** — `weavedoc new-truth` / `weavedoc supersede`. 읽기·검사는 오래전에 기계화됐는데 쓰기만 손이었고, 그래서 규격 위반이 *쓴 뒤에* 잡혔습니다. `new-truth`는 **파일이 생기기 전에 인용 봉인을 검사**하고, `supersede`는 **결정을 모든 당사자에게 한 번에** 기록합니다.

**T5 consumer-reader 렌즈**(verify) — READ.md와 `pull`만 가지고, 자료 없이 광산을 읽습니다. 다른 모든 렌즈는 광산의 맥락을 *가지고* 읽으므로 **없는 이정표는 이 렌즈만 볼 수 있습니다.** PASS는 절차로 정의(대조 기준이 없으므로).

**M4 reachability 렌즈**(verify) — `origin: research` 자료 전용. 나중에 같은 출처에 도달해 같은 값을 얻을 수 있는가.

### 규격 추가

| | |
|---|---|
| `origin: research` | 기계가 직접 가져온 자료. `url`·`retrieved_at` 필수, `source.md`는 **변환 전 원값** 보존, 그 truth는 `provenance: stated` 금지 |
| `status: retracted` (truth) | 애초에 성립하지 않았던 추출의 묘비. resolution 없음, `changelog`의 `removed:` 줄 필수, 충돌 한쪽만 철회 금지 |
| `corrects: [m011 §4]` (material) | 정정 자료가 무엇을 대체하는지 선언. resolution `scope`를 추론 대신 읽어오고, 본문만 읽는 소비자도 정정임을 앎 |
| Human queue 소유권 | `user-only` / `recommended` / `machine`. **콜드 defender가** 붙임 — 기각하려던 기계가 붙이면 기각이 한 층 위에서 부활 |
| `## legacy` (coverage) | 사용자 재정 면제 구획. 분모가 실제로 N/N에 도달 가능 |
| `truths/audit.md` | 감사 상태 파일. `## Scope`가 **필수**이고 `validate`가 강제 |

### ⚠️ 깨지는 변경 — 인용 봉인이 본문 전 줄로 확대

`validate`의 축자 인용 검사가 **본문 첫 줄만** 보던 것에서 **10자 이상인 모든 줄**로 넓어졌습니다.

FORMATS가 명시적으로 권장하는 **다행(多行) 전문 truth** — 가사 전문·계약 조항·코드 스니펫처럼 정확한 문구 자체가 사실인 것 — 은 예전 규칙에서 **1행 외 전부가 봉인 밖**이었습니다. 2행부터는 무엇으로 바꿔도 통과했습니다.

**기존 광산을 이 번들로 올리면 초록이던 것이 빨강이 될 수 있습니다.** 그건 새 결함이 아니라 그동안 검사되지 않던 줄이 이제 검사되는 것입니다. 업그레이드 후 첫 `validate`에서 다행 본문 truth를 확인하세요 — 어긋난 줄은 원문에서 다시 복사해야 합니다.

`new-truth`의 쓰기 시점 봉인도 같은 규칙으로 맞췄고, 비교 대상에서 자료의 frontmatter를 제외했습니다(기계가 쓴 `summary:`로 봉인이 충족되던 문제).

### 그 밖에 validate가 새로 차단하는 것

- `truths/verify.md`의 프론트매터·enum·필수 섹션 (형제 파일 `audit.md`와 같은 수준으로)
- `supersede`의 사전 검사 — 철회된 truth/자료를 승자나 패자로 지정하는 것
- id 참조가 실재하는지 — `conflict_with`·`superseded`·`derived_from`·`corroborated_by` (이전엔 `corrects`만)
- 봉헌 게이트에서 `# Fidelity violations` 제목이 중복된 문서

### 재검증 등급표

판단이 아니라 표로. frontmatter만 → 콜드 라운드 없음 / 진실 3건 이하 → diff 미니라운드 / 그 이상·critical → 전체 라운드. 레벨이 안 돌린 렌즈는 `— (level)`로 적습니다(PARTIAL 아님 — 그래야 `light`/`standard`가 통과 가능).

### 콜드 검토가 잡은 결함 (전부 수정됨)

기억해 둘 만한 유형:

- **자기 템플릿이 자기 설계를 무력화** — 감사 템플릿 주석을 프론트매터 앞에 둬서 `fm()`이 못 읽음. `audited_at`이 영영 안 읽혀 감사가 매번 전체 스윕으로 회귀. **규칙: 프론트매터는 1행, 주석은 그 뒤.**
- **규칙이 자기 처방을 도달 불가로 만듦** — `retracted` 묘비가 A4를 트립시켜, map이 시킨 대로 철회하면 닫을 수 없는 지적이 영구 발생.
- **필터가 너무 넓음** — `- [{kind}]` 잡으려던 placeholder 필터가 YAML flow map을 인용한 실제 항목까지 삼킴. **필터는 정확한 모양에 앵커.**
- **`awk -v`는 이스케이프를 해석함** — `--reason`의 윈도우 경로가 한 줄짜리 `resolution:`을 두 줄로 쪼개고 뒷줄이 소실, 그런데 `validate`는 통과. 사용자 값은 **ENVIRON 경유**.
- **`set -e` 없이 `shift 2`는 조용히 실패** — 값 없는 플래그에 무한 루프.
- **카운트 규칙이 계층마다 달라짐** — `validate`/`status`/`audit`이 "항목"의 정의를 달리 보면 열린 총계가 버킷 합과 안 맞음.
- 그 외: 날짜 zero-padding, `removed:` 한 줄에 여러 id, 주석 제거 순서, 중복 h2 재진입, hole당 grep 프로세스(990개 → 2분).

### 기타

- `census` — 홀을 "설명됨/미설명"으로 분리, `retracted` 별도 집계, `coverage N/M of TOTAL (K legacy-exempt)`로 원 총계 병기
- `pull` — `derived` 라벨이 **assumptions를 실제로 출력**(예전엔 "읽어보라"면서 안 보여줬음), `retracted` 전용 라벨·집계
- `status` — 열린 Human queue를 소유권별로 표시
- `weavedoc version` — fingerprint 병기
- `weavedoc-gaps`와 `weavedoc-audit` 역할 구분(트리거 문구 정리)

---

## 2026-07-27.7 이전

`notes/`의 세션 로그 참조.
