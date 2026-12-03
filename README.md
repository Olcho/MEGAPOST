# YOU ARE REPLACEABLE — MEGAPOST v5 (EVE + Terminal)

2080년 서울 물류기업의 관제 담당자가 반복 근무를 거치며 사고 기록을 조사하는 사이버펑크 로그라이트 게임입니다.

## 이번 개편

- 우측 관제 지도와 배송 장비 아래에 **EVE 대화 패널**을 배치했습니다. 자유 텍스트 입력과 상황에 맞춘 짧은 답변, 일부 업무 조정 해금이 있습니다. 별도 LLM 서버는 사용하지 않습니다.
- 터미널 `cls`와 `clear`로 화면을 지웁니다. `hint` 명령과 터미널의 별도 힌트 영역 및 안내 문구는 삭제했습니다.
- `staff lookup <이름/사번>`, `profile <사번>`, `whoami`는 권한 부족 응답을 표시합니다. 본인과 동료의 인사 프로필을 조회할 수 없습니다.
- 사건 중 수신되는 감사 보관 경로와 접근 코드를 연결하면 숨겨진 기록을 복구할 수 있습니다. 보관 기록은 사건의 반전을 간접적으로 암시하며, 정상적인 엔딩 조건에는 영향을 주지 않습니다.
- 업무 선택지 세 개를 추가했습니다. 오전의 상점 협의와 오후의 기사 경유, 오배송 사진 원본 보존에 서로 다른 실적 및 증거 효과가 있습니다.
- K4는 진엔딩, K5는 별도 조사로 도달하는 히든엔딩입니다.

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

**저장 호환성:** v5는 기존 v4 저장 키 `megapost.dispatch.v4`와 명령 형식(version 4)을 유지합니다. 기존 v4의 진행 기록을 불러올 수 있으며, 이전 버전의 저장 공간은 그대로 둡니다. 새 파일을 적용하기 전 v4 저장을 별도로 내려받아 두는 것을 권장합니다.

설계와 테스트 상세는 `docs/V5_EVE_TERMINAL.md`를 참고하세요.
