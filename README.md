# YOU ARE REPLACEABLE — MEGAPOST v8 (관제 UX 개편)

2080년 서울 물류기업의 관제 담당자가 반복 근무를 거치며 사고 기록을 조사하는 사이버펑크 로그라이트 게임입니다.

## v8 주요 변경

- 사이드바에서 **업무(배송 관제, 터미널)**와 **기록(기록 보관함, 결과 도감)**을 각각 묶고, **설정**은 하단에서 별도로 엽니다. 데스크톱 사이드바 높이는 본문 길이에 영향받지 않습니다.
- 터미널은 사건과 관련된 **조사 방향만** 표시합니다. 클릭해도 완성된 명령을 자동으로 입력하지 않습니다. `help`는 기본 문법을 보여주며, 이야기에서 아직 등장하지 않은 ID는 노출하지 않습니다.
- `auth`는 현재까지 알게 된 범위만 보여주므로 사용자는 관련 기록에서 확인한 장비 ID, 접근 범위, 명령을 직접 조합합니다. 기본 문법을 모를 때는 `help <기능>`을 사용할 수 있습니다.
- EVE의 상황별 의견, 업무 농담, 동료와 기사에 관한 대사를 추가했습니다. 불필요한 배송망 설명 문장은 제거했습니다.
- 기존과 같이 회차 종료 후 터미널 출력은 지우되, 영구 기억과 확보한 증거는 보존합니다.
- 비공개 감사 기록, EVE 사건 대화, 기존 업무 선택, K4 진엔딩과 K5 히든엔딩 조건은 유지됩니다.

## 실행

```sh
npm ci
npm run dev
```

PowerShell에서 npm 스크립트 실행 정책 오류가 나면 `npm.cmd ci`, `npm.cmd run dev`를 사용하세요.

타입 검사: `npx tsc --noEmit`  /  분기 검산: `npm test`  /  빌드: `npm run build`.

브라우저 QA는 개발 서버 실행 후 `node tests/browser.mjs`로 수행합니다. 별도 Chrome/Chromium이 필요한 환경은 `HF_BROWSER`로 실행 파일을 지정하세요.

## 소스

- `src/content.json`: 사건, 선택지, 조건, 엔딩
- `src/engine.ts`: 게임 로직과 명령 재생, 기록 보존
- `src/eve.ts`, `src/EVEPanel.tsx`: EVE의 대사 및 대화 UI
- `src/terminal.ts`, `src/TerminalScreen.tsx`: 명령어, 접근 권한, 비공개 기록, 터미널 UI
- `src/debrief.ts`: 종료 분석
- `src/DispatchDesk.tsx`, `src/DispatchMap.tsx`: 배송 선택 및 지도
- `src/save.ts`: 저장/불러오기

**저장 호환성:** v8은 기존 v6와 동일한 저장 키 `megapost.dispatch.v4` 및 명령열 형식(version 4)을 사용합니다. v6의 진행 기록을 이어갈 수 있지만, 파일 교체 전 설정에서 저장 데이터를 내보내 백업하는 것이 안전합니다.

이번 개편은 `docs/V7_NAV_TERMINAL_EVE.md`, 이전 설계는 `docs/V6_UX_REWORK.md`를 참고하세요.

## V8 조사 목표와 미스터리

사건별 조사 목표는 자연어로 안내하지만, 터미널 명령어는 플레이어가 직접 조합합니다. 반복 장애 기록을 확보한 이후 지도에는 실제 물류 경로와 구분되는 미확인 잔류 신호 연출이 표시됩니다. 세부 사항은 `docs/V8_TERMINAL_MYSTERY.md`를 참고하세요.
