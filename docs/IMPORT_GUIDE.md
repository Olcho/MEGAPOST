# 모두의 AI 이식

## 실행 조건과 파일 복사 순서

Node.js 24.18.0과 npm을 사용해 검증했다. TypeScript 직접 실행을 사용하는 엔진 검사에는 Node 24를 권장한다. React와 React DOM이 런타임 패키지다. TypeScript, Vite, React 타입, Playwright는 개발 의존성이다. 확정 버전은 package-lock.json에 있다. 게임 환경 변수와 유료 API 키는 없다.

1. package.json, package-lock.json, tsconfig.json, vite.config.ts, index.html을 루트에 둔다. Vite의 base는 상대경로 ./다.
2. src/content.json → src/engine.ts → src/save.ts 및 src/records.ts 순으로 복사한다. engine은 JSON을, save·records는 engine을 참조한다.
3. src/Portrait.tsx, src/style.css, src/main.tsx를 복사한다. index.html이 main.tsx를 로드한다. 모든 소스는 UTF-8로 보존한다.
4. docs/qa/check-design.mjs와 tests/browser.mjs를 같은 경로에 둔다. README.md 및 docs/ 기획·검증 문서도 함께 전달한다.

## 반입 방법

저장소 전체 자동 가져오기는 검증 필요다. 공개 저장소를 만들었다면 GitHub raw 주소 형식은 `https://raw.githubusercontent.com/<owner>/<repo>/<commit>/<path>`다. 예를 들어 path 자리에 src/content.json을 넣는다. 하나의 커밋을 고정해 모든 파일이 같은 판본인지 확인한다. 대상 편집기가 먼저 파일 한 개의 내용을 읽는지 검증하고, 실패하면 ZIP 또는 수동 파일별 복사를 사용한다. 저장소 생성이나 공개 게시 작업은 이번 로컬 납품에 포함되지 않았다.

## 빌드와 실행

루트에서 아래 명령을 실행한다. Windows에서 실행 정책이 npm.ps1을 막으면 npm.cmd를 사용한다.

```sh
npm ci
npm test
npm run build
npm run dev
```

빌드 결과는 dist/index.html과 dist/assets/다. 정적 제공만 가능하면 로컬 빌드의 dist 내용 전체를 올린다. 빌드 확인에는 npm run preview를 사용한다. HTTPS나 localhost로 열어 메뉴·저장을 시험한다. 파일 직접 열기 방식은 지원하지 않는다. Python 서버나 SQLite DB는 필요 없다. 주소나 포트가 달라지면 기존 로컬 저장은 따라가지 않으므로 설정에서 내보낸 JSON을 목적지에서 가져온다.

## 인수 점검

- 빈 저장으로 근무 시작. 자동 결재 두 번, 일반 발송 후 F1의 실제 인장을 확인한다.
- 새로고침 → 다시 출근 → E02 두 열 대조. M1·W가 남고 이전 근무의 출력물과 당일 동의가 초기화되는지 본다.
- 반송함과 M3, 계보 M4, 기각 시각 M5가 열리고 K4에 도달하는 대표 경로를 실행한다.
- 하위 경로에서 정적 자산 로드, 작은 화면의 긴 문구, 한글, 키보드 포커스, 파일 내보내기·가져오기를 확인한다. 임베드된 브라우저의 localStorage·Web Locks·파일 입력 지원은 별도 검증이 필요하다.
- 공개 전달물에는 소스와 잠금 파일을 포함한다. node_modules, 개인 세이브, .env 값, 브라우저 프로필은 제외한다.

