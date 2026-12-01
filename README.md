# Digital Adventure RPG

[Day 050까지 직접 플레이 검수 체크리스트](docs/MANUAL-TEST-CHECKLIST.md)
개인용 2D 픽셀 액션 RPG 개발 스타터. 원작 IP 에셋은 포함하지 않는다.

## 실행
Node.js 22 권장. `npm ci` → `npm run dev` → 터미널에 표시되는 주소 접속. `npm run verify`로 테스트와 프로덕션 빌드를 순서대로 검증한다. 개별 명령과 CI 기준은 [테스트 및 빌드 기준](docs/06-quality-gates.md)에 정리했다.
현재는 React/Phaser 연결, 사각형 이동, 난이도·키 설정 및 브라우저 내 설정 저장을 제공한다. 전투·게임 진행 저장·스토리는 미구현이다.
최신 기획의 새 게임 흐름은 난이도 → 이름 입력 → 8종 시작 파트너 → 확인 → 프롤로그이며, 선택한 원작 인물 역할을 플레이어가 계승한다. 현재 화면의 난이도 선택과 이동 사각형은 개발용 시제품이며 이름·파트너 선택, 역할 대체, 게임 진행 저장은 아직 구현되지 않았다.

## AI 개발 순서
AGENTS.md → docs/00-overview.md → docs/01-architecture.md → docs/02-art.md → docs/03-story.md → docs/04-data.md → docs/05-roadmap.md → docs/PROGRESS.md → 요청받은 docs/days/day-XXX.md 순서로 읽는다. docs/PROGRESS.md에 실제 검증 결과를 기록한다. 하루는 작업 단위이며 달력 날짜가 아니다.
