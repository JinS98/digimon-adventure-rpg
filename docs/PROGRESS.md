# 진행 기록
현재: Day 002 스타터 구조·타입 경계 점검 완료. Day 003은 사용자 확인 전 미착수. 역할 대체·저장·스토리 기능의 실제 구현은 해당 미래 Day 범위다.

| Day | 상태 | 변경 파일 | 테스트 결과 | 수동 검증 | 남은 문제 |
|---|---|---|---|---|---|
| 001 | 완료 | `package.json`, `package-lock.json`, `README.md`, `docs/00-overview.md`, `docs/01-architecture.md`, `docs/03-story.md`, `docs/04-data.md`, `docs/05-roadmap.md`, 관련 `docs/days/day-*.md` 45개, `docs/PROGRESS.md` | `npx tsc --noEmit` 통과; `npm run test` 2/2 통과; `npm run build` 통과; 최종 설치 감사 취약점 0건 | 개발 서버 `127.0.0.1:5173` 시작 및 HTTP 200 확인; `--strictPort` 중복 포트 실패 재현. 브라우저 화면·이동은 미검증 | 빌드 청크 크기 경고, 브라우저 접근 호스트 불가 |
| 002 | 완료 | `src/App.tsx`, `src/domain/difficulty.ts`, `src/domain/difficulty.test.ts`, `src/game/createGame.ts`, `src/game/scenes/PrototypeScene.ts`, `docs/01-architecture.md`, `README.md`, `docs/PROGRESS.md` | `npm run test` 4/4 통과; `npm run build` 통과(타입 검사 포함) | 개발 서버 시작 및 HTTP 200 확인. 브라우저 화면·WASD 이동은 미검증 | 브라우저 접근 호스트 불가, Vite 청크 크기 경고 |

## Day 002 상세 기록 (2026-12-01)
- 선행 확인: Day 001의 설치·타입 검사·테스트·빌드는 통과했다. 브라우저 화면 검증은 Day 001부터 미검증으로 남아 있다.
- 구조·타입 경계: React는 난이도 메뉴와 Phaser 호스트를 소유하고, Phaser는 개발용 월드 이동을 담당하며, 난이도 ID·수치는 순수 TS domain에 있다. `isDifficulty`가 DOM 문자열을 검증한 뒤에만 Zustand의 `Difficulty` 상태에 전달한다. `Object.hasOwn`으로 상속 속성 이름도 거부한다. Phaser 게임 팩토리의 반환 타입은 `Phaser.Game`으로 명시했다. Scene은 8개 이동 키를 정확한 키 집합으로 등록하고 키보드 객체가 없으면 이동 갱신을 건너뛴다.
- 검증: `npm run test` 성공(1 파일, 4 테스트). 유효한 난이도 ID와 알 수 없는 값·빈 값·`__proto__` 거부를 재현했고 기존 난이도 수치 2개 테스트도 통과했다. `npm run build` 성공(TypeScript 검사 포함). JS 청크 1,712.15 kB로 기존 Vite 크기 경고는 계속 출력된다.
- 실행·수동 검증: `npm run dev -- --host 127.0.0.1` 준비 완료, `Invoke-WebRequest http://127.0.0.1:5173/`가 HTTP 200을 반환했다. 브라우저 자동화 호스트가 `The browser access host is unavailable`을 반환해 화면 렌더링, 메뉴 선택 및 WASD/방향키 이동은 직접 확인하지 못했다. 키보드 객체가 없는 Phaser 런타임 경로도 브라우저에서 재현하지 못했으므로 코드의 null 처리와 타입 검사만 확인했다.
- 범위·남은 문제: 저장 프로필, 캐릭터·파트너 ID 데이터, Scene 이벤트 수명주기 및 키 재설정은 아직 구현 전이다. 새 에셋은 추가하지 않았고 화면의 사각형·타일은 개발용 임시 그래픽이다. 브라우저 시각 검증과 빌드 청크 경고가 남았다.
- 다음 Day: [Day 003](days/day-003.md) Phaser Scene 수명주기. 사용자 확인 후 진행.

## Day 001 상세 기록 (2026-12-01)
- 검토: 382개 Day 문서와 스타터 파일 구조를 확인. 기존 기획은 이름 입력·역할 ID·문장·저장 프로필이 빠져 있었고, 가트몬 경로를 별도 승인 대상으로 적었다. 최신 요청에 맞춰 공통 기획·아키텍처·스토리·데이터 계약과 관련 Day 45개를 보완했다. `docs/02-art.md` 및 코드 기능은 Day 001 범위상 변경하지 않았다.
- 환경: Node.js `v22.14.0`, npm `11.12.1`. `npm install --fetch-retries=0 --fetch-timeout=30000` 성공. 첫 샌드박스 설치는 출력 없이 장시간 대기하여 중단하고 네트워크 권한으로 재시도했다. 최초 감사에서 테스트 도구 계열 취약점 3건이 나와 Vitest만 `^5.1.2`로 올렸고 최종 설치 감사는 취약점 0건이다.
- 자동 검증: Vitest 갱신 후 `npx tsc --noEmit` 성공, `npm run test` 성공(1 파일, 2 테스트), `npm run build` 성공(Vite 6.4.6). 빌드된 JS 청크 1,711.69 kB로 Vite의 500 kB 경고가 출력됐다. 성능 최적화는 해당 Day에서 검토한다.
- 실행·경계 검증: `npm run dev -- --host 127.0.0.1`가 5173 포트에서 준비 완료, `Invoke-WebRequest http://127.0.0.1:5173/`가 HTTP 200을 반환. 같은 포트에 `--strictPort`로 두 번째 서버를 실행하면 예상대로 `Port 5173 is already in use` 오류로 종료됐다. 기존 난이도 순수 함수의 회귀 테스트 2개는 통과했다.
- 수동 검증 한계: 브라우저 자동화 호스트가 `The browser access host is unavailable`을 반환해 화면 렌더링, 난이도 변경, WASD 이동을 직접 확인하지 못했다. 앱 실행 화면은 사용자가 로컬 브라우저에서 추가 확인해야 한다. 사용자 입력 이름·파트너·저장·스토리 경로는 아직 구현 전이라 검증 대상이 아니다.
- 남은 문제: 정식 그래픽은 없고 Phaser 사각형과 타일은 개발용 임시 그래픽이며 새 에셋을 추가하지 않았다. 브라우저 시각 검증은 미완료로 남긴다.
- 다음 Day: [Day 002](days/day-002.md) 기존 스타터 구조 점검 및 타입 경계. 사용자 확인 후 진행.

## Git 연결 및 첫 업로드 (Day 외 작업, 2026-12-01)
- 사용자의 별도 요청으로 로컬 Git 저장소를 `main` 브랜치로 초기화하고, `JinS98/digimon-adventure-rpg` GitHub 저장소를 생성해 `origin`으로 연결했다. 이어서 사용자의 공개 저장소 요청에 따라 공개로 전환하고 API에서 `visibility=public`을 확인했다. 작성자는 이 저장소에 한해 `JinS98 <110406873+JinS98@users.noreply.github.com>`으로 설정했다.
- `AGENTS.md`에 Day 커밋 `feat:n일차(작업 내용)`, Day 외 추가 작업 `feat:작업 내용`, 오류 수정 `fix:작업 내용` 규칙을 추가했다. 첫 커밋은 이전 Day 001~002 결과를 포함한 초기 스냅샷으로 기록한다.
- 업로드 전과 커밋 규칙 수정 후 `npm run test` 4/4 통과, `npm run build` 통과. 초기 스테이징의 `git diff --cached --check`도 통과했다. 빌드 청크 크기 경고는 유지된다. `node_modules/`, `dist/`, `.env*`는 Git 추적에서 제외했다.
