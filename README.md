# Digital Adventure RPG

[Day 120까지 직접 플레이 검수 체크리스트](docs/MANUAL-TEST-CHECKLIST.md)
개인용 2D 픽셀 액션 RPG 시제품. 공식 애니·게임에서 추출한 에셋은 포함하지 않는다. 출처가 기록된 팬 제작 디지몬 픽셀은 시제품에 사용 중이며 원작 캐릭터의 별도 권리 확인은 남아 있다.

## 실행
Node.js 22 권장. `npm ci` → `npm run dev` → 터미널에 표시되는 주소 접속. `npm run verify`로 테스트와 프로덕션 빌드를 순서대로 검증한다. 개별 명령과 CI 기준은 [테스트 및 빌드 기준](docs/06-quality-gates.md)에 정리했다.
현재는 8종 파트너 선택, 필드·샘플 전투, 성장·동료·퀘스트 시제품, 인벤토리·도감·월드맵 UI, 3개 IndexedDB 저장 슬롯과 설정 저장을 제공한다. 새 게임은 난이도 → 이름 → 파트너 → 확인 뒤 시제품 필드로 들어간다. 본편 프롤로그·정식 그래픽·게임 효과음은 아직 구현되지 않았다. [Day 120 검수 결과](docs/12-core-day120-review.md)에 검증 범위와 남은 제한을 기록했다.

## AI 개발 순서
AGENTS.md → docs/refinement/PROJECT-VISION.md → docs/AUDIT.md → docs/refinement/README.md → 해당 docs/refinement/day-XX.md → docs/00-overview.md → docs/01-architecture.md → docs/02-art.md → docs/03-story.md → docs/04-data.md → docs/PROGRESS.md 순서로 읽는다. docs/PROGRESS.md에 실제 검증 결과를 기록한다. 하루는 작업 단위이며 달력 날짜가 아니다.
