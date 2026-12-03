# YOU ARE REPLACEABLE — MEGAPOST / H07

2080년 서울의 배송관제 신입사원으로 출근합니다. 화물 사고를 처리하면서 AI 자동화를 활용하거나 직접 조사합니다. 반복되는 같은 근무와 보존된 기록을 따라가다 보면, 회사의 업무 시스템뿐 아니라 플레이어 자신의 정체에도 이상이 있다는 사실을 발견합니다.

**권장:** 정체 공개 이전에 게임을 플레이하려면 `docs/NARRATIVE.md`를 읽지 마세요. 그 파일에는 후반 스포일러가 있습니다.

## 실행

Node.js 22.16+ 또는 24+, npm이 필요합니다. Windows에서 다음 명령으로 실행할 수 있습니다.

```sh
npm ci
npm run dev
```

개발 서버가 안내하는 localhost 주소를 브라우저에서 여세요. 게임은 기본적으로 서버나 외부 API 없이 로컬에서 작동합니다.

## 검증

```sh
npm test
npm run build
npm run preview
```

브라우저 자동 경로 검사는 개발 서버가 켜진 상태에서 `node tests/browser.mjs`로 수행합니다. 필요하면 `HF_URL`, `HF_BROWSER`를 지정할 수 있습니다. Chromium과 Playwright 실행 환경이 필요합니다.

## 이번 판에서 바뀐 점

- 처음에는 배송관제 직무로 출근하지만, 후반에는 `MP-H07` 기체 등록부를 발견합니다.
- 새 사건 E15, E16, 부분 성공 K4 및 진엔딩 K5를 추가했습니다.
- 기존 사고 해결, 기억 해금, AI 대체, EVE 협력 시스템을 보존했습니다.
- 사건 설명을 줄이고 상태 요약을 추가했으며, 이전 회차에서 해금된 행동을 구분했습니다.
- 현재 판의 저장 키는 `megapost.dispatch.v3`입니다. 기존 `megapost.dispatch.v2`와 HUMAN FIRST v1 저장소는 수정하지 않습니다. v2 세이브는 이 판으로 자동 가져오지 않으며, 해당 판의 코드에서 열어야 합니다.

[세계관 (스포일러)](docs/NARRATIVE.md) | [진행 검산](docs/PROGRESSION.md) | [테스트](docs/IMPLEMENTATION_PLAN.md) | [이식](docs/IMPORT_GUIDE.md)
