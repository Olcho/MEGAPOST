# YOU ARE REPLACEABLE
### 당신은 대체 가능합니다

HUMAN FIRST의 신입 검토자에게 18,400원의 반려 영수증이 배정됐다. 오늘의 목표는 교대 전 마감이다. 내일의 목표는 오늘 왜 잘렸는지를 기억하는 것이다.

## 실행

Node.js 24 및 npm을 준비하고 프로젝트 루트에서 실행한다.

```sh
npm ci
npm run dev
```

터미널에 표시된 로컬 주소를 연다. 사원증으로 첫 근무를 시작한다. 결과 통지에서 획득한 문서는 다음 출근의 행동을 바꾼다. 설정에서 세이브를 파일로 옮길 수 있다. 게임에 서버 계정이나 API 키는 필요 없다.

## 빌드와 테스트

```sh
npm test
npm run build
npm run preview
```

npm test는 실제 판정기와 분기 데이터로 전수 탐색과 재현 가능한 6만 근무 시뮬레이션을 수행한다. 빌드된 dist/를 정적 호스팅에 배치할 수 있다. 실제 브라우저 검사는 개발 서버를 켠 뒤 아래처럼 실행한다.

```sh
npx playwright install chromium
node tests/browser.mjs
```

검사 기본 주소는 http://127.0.0.1:5173 이다. 환경 변수 HF_URL로 미리보기 주소를, HF_BROWSER로 설치된 Chromium 계열 브라우저의 실행 파일을 지정할 수 있다. 두 변수는 브라우저 테스트 전용이다.

## 파일 안내

src/content.json은 스토리와 분기, src/engine.ts는 판정, src/save.ts는 저장과 복원, src/records.ts는 출처별 자료를 담당한다. UI는 src/main.tsx, src/Portrait.tsx, src/style.css에 있다. 상세 내용과 스포일러는 [게임 기획](docs/GAME_DESIGN.md), [검증 보고](docs/IMPLEMENTATION_PLAN.md), [플랫폼 이식](docs/IMPORT_GUIDE.md)에서 확인할 수 있다.

