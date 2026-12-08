# 진행 기록
현재: Day 124 이후 기존 로드맵 중단. Refinement Day 01~03은 자동 Chrome 조작까지 확인했고 사용자 직접 플레이 검수는 별도다. Day 04~08은 그래픽·동작·권리 문제로 부분 완료다. Day 10 HUD 쿨다운, Day 11 전투 FX·키보드 공격, Day 12 진화 방향, Day 13 인물 크기·전투 빈터는 자동 검수 후 사용자 직접 화면 확인 대기다. Day 17은 자동 17단계·30분 경로를 통과했으나 사용자 직접 플레이 확인과 그래픽 품질 검수가 남아 부분 완료다. Day18도 자동 Chrome에서 해상도·배율·키보드 포커스·전체 화면 진입/복귀를 확인했으나 사용자 직접 조작 검수가 남아 부분 완료다. 2026-12-08 기준 전체 테스트 228/228과 빌드가 통과했고 브라우저 접속 호스트 unavailable로 사용자 조작 검수 화면은 열지 못했다. 기존 Day 001~123의 `완료`는 당시 산출물 기준이다. 상세 판정은 `docs/AUDIT.md`와 `docs/refinement/PROJECT-VISION.md`.

## 캠프 동행·진행 안내 수정 (2026-12-08)

- 사용자 제공 실제 화면에서 선택 파트너는 숨겨지고 저장된 다른 동료 파트너들이 플레이어 뒤에 나타나는 문제를 확인했다. 선택한 파트너만 플레이어를 따라오게 하고, 캠프 씬에서는 합류 동료 디지몬 표시를 막았다.
- 목표판을 `다음 행동` 카드로 바꾸고 화면 위쪽 오로라/빛의 틈에 현재 상호작용 키가 적힌 월드 표식을 붙였다. 이동 방향·상호작용 키와 현재 단계의 직접 행동을 함께 확인할 수 있다.
- `npm run test`와 `npm run build` 통과, `node scripts/refinement-day14-screen.mjs`로 눈 대화→오로라→빛의 틈→첫 필드→숲·복원을 Chrome에서 재검수했고 페이지 예외 0건이다. 빌드에는 기존 500 kB 초과 청크 경고가 남아 있다. 캡처는 `docs/refinement/evidence/day-14-*`.
- 자동 검수는 사용자의 수정본 직접 확인을 대신하지 않으며 이 수정만으로 어떤 Refinement Day도 완료 처리하지 않는다.

## Refinement Day 18 — PC 화면 배율·전체 화면 설정 / 부분 완료 (2026-12-08)

- 설정에 전체 화면 전환과 Auto/창 맞춤/1×/2×/3× 출력 배율을 넣었다. 설정 스키마 v5 마이그레이션으로 기존 저장 데이터는 Auto를 사용하며, 작은 창에서는 캔버스가 잘리지 않게 배율을 제한한다.
- `npm run test` 105개 파일·228/228, `npm run build`, `node scripts/refinement-day18-screen.mjs` 통과. Chrome 자동 검수는 1280×720·1920×1080, 1024×768에서 맞춤 1024×576, 배율 저장 복원, 키보드 포커스, 전체 화면 전환을 확인했다. 최종 실행은 페이지 오류 0건, 초기 로드 3745ms·첫 상호작용 3832ms, 1초 측정 61프레임이었다(동시 실행 부하 포함). 빌드는 기존 500 kB 초과 JS 청크 경고가 남아 있다. 캡처·측정은 `docs/refinement/evidence/day-18-*`.
- 사용자 직접 플레이 검수는 브라우저 접속 호스트 unavailable로 진행하지 못했다. 전체 화면 왕복, 실제 720p/1080p와 브라우저 확대, 키보드 전용 메뉴·전투 조작, 저장/불러오기 회귀를 확인한 뒤 완료 판정한다. Day17도 직접 확인이 남아 부분 완료이며 이번 Day18 구현은 선행 기록을 완료로 바꾸지 않는다.

## Refinement Day 13 보완 — 인물 크기와 전투 이동 공간 / 부분 완료 (2026-12-08)

- 변경: 필드의 디지몬과 NPC·조작 아이를 조금 줄이고, 전투 플레이어·적·동료 표시 배율을 0.82 이하로 낮췄다. 진화·보스 모션에서도 축소 크기가 유지된다. 축소된 디지몬 크기에 맞춰 아레나 장애물·가장자리 충돌 반경을 10에서 8로 줄여 열린 바닥을 더 활용한다. 배경과 640×360 카메라, 화면에 그려진 바닥 경계는 그대로 둔다.
- 검증: `npm run test` 105파일 225/225, `npm run build` 통과(1,873.84 kB JS, 500 kB 초과 청크 경고), `node scripts/refinement-day13-screen.mjs` Chrome 통과·페이지 예외 0건. 첫 테스트는 그림자 테스트 모형의 `setScale` 누락으로 실패했으나 모형을 보완한 뒤 전체를 다시 통과시켰다. NPC·대화·이동·역할 대체와 디지몬 축소 비율을 자동 검증하고 방향키로 전투 상단 경계까지 접근했다. [전투 화면](refinement/evidence/day-13-battle-scale.png), [상단 이동](refinement/evidence/day-13-battle-upper-edge.png).
- 사용자의 실제 조작·시각 확인은 아직 없어 Day13은 부분 완료다. 축소 캐릭터의 크기, 바위와 경계 근처 이동감, 실제 모니터 배율은 직접 확인이 필요하다.

## Refinement Day 12 보완 — 진화 방향 유지 / 부분 완료 (2026-12-08)

- 진화 시퀀스 중간에 대상 파트너 시트로 바뀔 때 오른쪽을 고정하던 문제를 수정했다. 진화 직전 바라보던 방향으로 그레이몬을 그리고, 완료 후 같은 방향의 보행 정지 프레임으로 연결한다.
- 검증: `npm run test` 105파일·225/225, `npm run build`, `npm run art:evolution-check`, `node scripts/refinement-day12-screen.mjs` 통과. Chrome 자동 검수에서 위쪽 방향 진화, 형태/스킬 HUD 전환, 퇴화, 일시정지, 도주 정리, 저장 복원과 예외 0건을 확인했다. 캡처: `docs/refinement/evidence/day-12-evolution-*.png`. Vite 500 kB 초과 청크 경고는 남는다.
- 사용자 직접 화면 검수는 미완료라 Day12는 부분 완료다. 방향별 수동 진화/퇴화와 진화음 청취가 남았다. Day10·11 화면 확인도 대기 중이다.

## Refinement Day 11 보완 — 마우스 없는 전투 공격 / 부분 완료 (2026-12-08)

- 변경: 방향키를 바라보기·스킬 조준에 사용하고, 기본 근접 공격을 `Z`, 보조 투사체를 `X`로 바꿨다. 전투 Scene은 포인터 버튼을 읽지 않는다. 키 설정 UI에 두 항목을 추가했다. 설정 스키마를 4로 올리고, 이전 스키마 3의 키보드 재지정은 보존하면서 포인터 조준/공격을 키 기본값으로 변환한다. 충돌 시 다른 저장 키를 보존하고 비어 있는 키로 옮긴다.
- 화면·자동 검증: `npm run test` 105개 파일·225개 테스트, `npm run build`, `npm run art:battle-fx-check`, `node scripts/refinement-day11-screen.mjs` 통과. Chrome 자동 경로에서 베이비 플레임·속사 명중/빗나감, 방향키 조준, 그레이몬/쿠가몬 보스 미리보기, E·Z 근접, X 투사체, 방어·회피·FX 정리를 확인하고 640×360 캡처를 갱신했다. 페이지 예외 0건. Vite의 500 kB 초과 청크 경고는 남는다.
- 진행 중 처음에는 스키마 기대값·키보드 테스트 모형·타입 추론에서 검증이 실패했고 수정 후 통과했다. 보스 미리보기도 위치/무적 상태 및 위기 명령을 고정해 키보드 공격을 재현하도록 검수 경로를 조정했다.
- 사용자 직접 조작 검수는 미완료다. Day 10 화면 확인과 Day 11 사용자 체크리스트는 대기 상태라 두 일차 모두 부분 완료다. Day 12 방향 보완도 별도 기록했으며 직접 확인 전까지 부분 완료다. Day 13은 시작하지 않는다.

## Refinement Day 09 보완 — 둥근 바위 충돌 / 부분 완료 (2026-12-08)

- 숲 전투 아레나의 두 바위 충돌을 둥근 모서리로 교체해 사각 모서리 걸림을 줄였다. Chrome에서 모서리 주변 이동, 진입, 중앙 통로, 도주·승리·패배 후 필드 복귀를 자동 입력으로 다시 확인했다.
- `npm run test` 105파일 224/224, `npm run build` 통과(1,870.88 kB; 기존 청크 경고), `npm run art:forest-battle-check`, `node scripts/refinement-day09-screen.mjs` 통과. 증거: `docs/refinement/evidence/day-09-arena-rounded-rock-corner.png`.
- 사용자 직접 조작·시각 승인은 미확인이라 Day09는 부분 완료다. 선행 Day04~08의 남은 품질·권리 문제도 계속 추적한다.

## Refinement Day 08 보완 — 가부몬 동료 그래픽 / 부분 완료 (2026-12-08)

- 자체 생성한 가부몬 네 방향 시안을 필드·전투 파트너로 연결했다. 새 64×64 런타임 시트·보행 시트 생성 절차, 프레임 검증과 출처는 Day08 문서 및 `public/assets/licenses.csv`에 기록했다.
- `npm run art:day08-gabumon-generate`, `npm run art:day08-check`, `npm run art:partner-check`, `node scripts/refinement-day08-screen.mjs` 통과. Chrome에서 우정 동료 합류→숲 가즈몬 조우→일반 전투 중 새 텍스처 적용을 확인했으며 페이지 예외 0건. 자동 브라우저 확인만 수행했다.
- `npm run test` 105파일 224/224 통과, `npm run build` 통과(1,870.72 kB; 기존 Vite 500 kB 초과 청크 경고). 디지몬 캐릭터 IP 권리, 사용자 시각 승인, 공격·피격 전용 프레임과 다른 파트너 그래픽은 남아 Day08은 부분 완료다.

## Refinement Day 06 보완 — 그레이몬 네 방향 런타임 시트 / 부분 완료 (2026-12-08)

- 프로젝트용 자체 그레이몬 시안을 96×96 정면·후면·좌측면·우측면 시트로 분리하고 전투 런타임 연결을 교체했다. 검은 매트 제거와 시트 생성은 `scripts/generate-day06-greymon.mjs`에서 재현한다. 팬 픽셀 원본은 저장소에 보존하되 런타임 미사용으로 라이선스 표기를 고쳤다.
- `npm run art:day06-greymon-generate`, `npm run art:partner-check`, `node scripts/refinement-day06-screen.mjs` 통과. 새 게임→캠프→필드→숲→순찰 전투 후 그레이몬 텍스처와 전투 화면을 Chrome에서 확인, 페이지 예외 0건. 증거: `docs/refinement/evidence/day-06-battle-greymon-1280.png`.
- `npm run test` 통과(105개 파일, 224개 테스트), `npm run build` 통과. 빌드 번들은 1,870.23 kB이며 Vite의 500 kB 초과 청크 경고가 남아 있다. `npm run test:screen`도 통과했으며 표준 화면 증거 외 변경은 복구했다.
- 자동 화면 검수만 수행했으며 사용자 조작·시각 승인은 받지 않았다. 캐릭터 IP 권리, 인간 그래픽, 프레임 품질 비교는 남아 Day 06은 부분 완료다. Day 04 타일 품질과 Day 05 숲 수동 검수도 선행 잔여 상태다.

## Refinement Day 07 보완 — 전투 보행 애니메이션 연결 / 부분 완료 (2026-12-08)

- 성장기 파트너의 기존 네 방향 4프레임 보폭 시트를 전투 이동에 연결하고, 방향별 정지 자세로 복귀하게 했다. 그레이몬 시안에도 96×96 보폭 시트를 생성해 진화 형태와 동기화했다. 그레이몬 보행 프레임은 기존 픽셀 변형이므로 실제 관절 애니메이션이 아니다.
- 검증 통과: `npm run art:field-walk-generate`, `npm run art:day07-greymon-walk-generate`, `npm run art:partner-check`, `npm run test`(105개 파일·224개 테스트), `npm run build`(JS 1,870.63 kB), `node scripts/refinement-day07-screen.mjs`, `node scripts/field-battle-interaction-screen.mjs`. 두 Chrome 경로 모두 페이지 예외 0건이다. 빌드의 기존 500 kB 초과 청크 경고는 남았다.
- 아트 검사에서 그레이몬의 대기 프레임과 세 번째 프레임이 같은 것으로 판정되어 보행 시트 생성기의 중간 보폭 높이를 고친 뒤, 전체 10개 보행 시트의 방향별 4개 프레임이 고유한지 다시 확인했다. 캡처: [그레이몬 위쪽 걷기](refinement/evidence/day-07-greymon-walk-up.png), [그레이몬 위쪽 정지](refinement/evidence/day-07-greymon-idle-up.png).
- 첫 회귀 실행에서는 기존 테스트가 전투의 정지 텍스처 키를 기대했고 화면 스크립트는 이전 캠프 경로를 사용해 실패했다. 새 걷기 텍스처 기대와 공용 프롤로그 경로로 갱신한 뒤 전체 재실행에서 통과했다.
- 공격·피격·회피 전용 프레임, 목표 프레임 수, 실제 모니터에서의 사용자 시각 승인과 캐릭터 권리는 남는다. Day04~06 선행 그래픽·권리 문제도 유지한다.

## Refinement Day 05 추가 검수 — 동쪽 통로·순찰·카메라 / 부분 완료 (2026-12-08)

- 검수 스크립트가 충돌 판정에 맞는 경로를 계산하고 방향키 입력으로 동쪽 통로에 도달한 뒤, T 상호작용 안내를 확인한다. 화면 증거는 `docs/refinement/evidence/day-05-east-pass-inspected.png`다. 순찰 적은 650ms 동안 x=800.33→813.20으로 이동했으며 네 카메라 경계도 (0,0)~(640,472) 안에서 확인했다.
- `npm run test:screen`, `node scripts/refinement-day05-depth-screen.mjs`, `npm run test` 105파일 224/224, `npm run build` 통과(기존 JS 500kB 초과 청크 경고), Chrome 예외 0건.
- 방향키 이동은 자동 브라우저 검수이며 사용자 직접 플레이로 간주하지 않는다. 직접 숲 플레이, 모든 NPC·전경 윤곽·순찰 경로 검수는 남아 Day 05는 부분 완료다. 카메라 경계에서 관찰한 Day 04 숲 타일의 수면 네모 오버레이 문제도 별도 잔여 항목이다.

## Refinement Day 04 추가 보완 — 숲 지형 질감·다중 배율 화면 / 부분 완료 (2026-12-08)

- 숲 맵에서 Tiled 바닥 타일을 충돌 차단 셀에만 얹고 통행 셀은 비웠다. 3종 숲 변형 타일이 넓은 패치로 반복되며 0.28 불투명도를 쓴다. 실제 게임 경로를 1280×720·1920×1080에서 캡처했다. 증거: `docs/refinement/evidence/opening-grove-v2.png`, `opening-grove-1920-v2.png`, `opening-field-1920-v2.png`.
- `npm run art:maps-align` 반복 실행과 `npm run art:environment-check` 통과(숲 충돌 마스크 834셀·초원 물가 전이 18셀), `npm run test` 105파일 224/224, `npm run build` 통과(1,870.23 kB JS 청크 경고), Chrome 경로 통과·페이지 오류 0건.
- 남은 문제: 큰 잎 전경의 타일 아트 보완, 사용자 직접 조작 검수, 실제 모니터 해상도·배율 확인은 남아 Day 04는 부분 완료다.

## Refinement Day 04 추가 보완 — 숲 막힌 지형에 타일 질감 적용 / 부분 완료 (2026-12-08)

- 숲 Tiled 바닥 레이어를 보이게 하고 충돌 차단 셀에만 숲 타일 변형을 배치했다. 통행 가능 셀은 비워 페인팅 길을 보존했다. 질감은 0.28 불투명도이며 화면 증거는 `docs/refinement/evidence/opening-grove-v2.png`다.
- 검증: `npm run art:maps-align` 반복 실행, `npm run art:environment-check` 숲 충돌 마스크·초원 물가 경계·아틀라스 이음새 통과, `npm run test` 105파일 224/224, `npm run build` 통과(1,870.23 kB JS 청크 경고), Chrome 캠프→필드→숲 경로·페이지 오류 0건.
- 남은 문제: 큰 잎 전경은 페인팅에만 있고 사용자 직접 조작·다중 배율 검수는 남아 Day 04는 부분 완료다.

## Refinement Day 04 추가 보완 — 첫 필드 연못 가장자리 전이 / 부분 완료 (2026-12-08)

- 첫 필드 연못 둘레 18칸에 아틀라스 8방향 물가 전이 타일을 적용하고 `art:maps-align`이 같은 결과를 재생성하도록 했다. 애니메이션 물·페인팅 배경은 유지했다. 실제 맵 캡처: `docs/refinement/evidence/opening-field-v2.png`.
- 검증: `npm run art:maps-align` 반복 실행, `npm run art:environment-check` 전이 방향·18칸 링·타일 경계 검사 통과, `npm run test` 105파일 223/223, `npm run build` 통과(1,870.17 kB JS 청크 경고), Chrome 필드 경로 통과·페이지 오류 0건.
- 남은 문제: 시각 검수는 자동 Chrome 1280×720 화면까지다. 사용자 직접 조작, 다중 배율, 해변/절벽 전이는 남아 Day 04는 부분 완료다.

## Refinement Day 04 추가 보완 — 첫 필드 초원 질감 가시성 / 부분 완료 (2026-12-08)

- 초원 `ground` 레이어 불투명도를 0.28에서 0.4로 높여 실제 게임 필드에서 타일 질감이 더 읽히게 했다. 물 애니메이션과 캠프·숲 전용 페인팅은 유지했다. 화면 근거는 `docs/refinement/evidence/opening-field-v2.png`다.
- 검증: `npm run test` 105파일 223/223, `npm run build` 통과(1,870.17 kB JS 청크 경고), `node scripts/opening-background-screen.mjs` Chrome 경로 통과·페이지 오류 0건.
- 남은 문제: 초원은 보조 질감 수준이며 물가 전이·환경 오브젝트·배율별 시각 확인과 사용자 직접 플레이 검수가 남아 Day 04는 부분 완료다.

## 전체 스토리 마스터 플랜 정리 (2026-12-08)

- 사용자 제공 54화+극장판 초기안을 `docs/refinement/STORY-MASTER-PLAN.md`로 정리하고 `docs/03-story.md`, Refinement 일정, Day 14에서 다음 작업 시 참고하도록 연결했다. 장기 챕터 구간, 8역할 대체, 파트너 첫 조우, 임팩트 장면 제작 기준과 기존 Day 연결을 기록했다.
- 원안 자체가 상세 시나리오 전 회차 검증을 요구하고 일부 회차 사건표가 초안이며 태일·매튜 갈등 절은 제목만 있는 상태다. 원작 대사·영상 재현은 넣지 않고, 회차별 사실 확인 후 게임용 대사·연출로 작성하도록 명시했다.
- 문서 변경만 수행했으며 게임 코드는 건드리지 않았다. 테스트·빌드는 실행하지 않았다. 첫 만남 형태와 게임 내 컷신은 아직 구현/검증 전이며, 향후 사용자가 지정한 Day에서 진행한다.

## 필드 지형 경계·전투 방향 재교정 / 화면 확인 대기 (2026-12-08)

- 변경: `PrototypeScene.ts`에서 숲 맵에만 발 판정을 좁혀 나무·풀 타일 경계에 더 가까이 접근하게 했고, 다른 맵의 벽·체크포인트 판정은 유지했다. 숲 맵 생성기의 길 픽셀 임계값도 낮춰 굽은 길 경계를 더 부드럽게 따라가도록 했다. 전투에서는 마우스 위치 조준과 조준 마커를 제거하고 방향키 이동 방향을 디지몬 바라보기·근접 공격·투사체/스킬 방향에 사용한다.
- 검증: `node scripts/generate-demo-forest.mjs`, `npm run test` 105파일 222/222, `npm run build` 통과(TypeScript 포함, 1,869.62 kB JS 청크 경고). 기존 테스트를 새 키보드 조준 동작으로 갱신했다. 실제 브라우저 조작은 아직 하지 않았다.
- 남은 문제: 실제 숲에서 물·나무 충돌, 길 가장자리 접근감, 실제 걷기 프레임을 직접 확인해야 한다. 전투에서 네 방향키 조준으로 스킬 발사와 바라보는 방향을 화면에서 확인해야 한다. 이 보완은 부분 검증이며 Refinement Day 05/07을 완료 처리하지 않는다.

## Refinement Day 05 보완 — 숲 전경·연못 수면 움직임 / 부분 완료 (2026-12-07)

- 변경 파일: `public/assets/maps/sample-grove.json`, `scripts/generate-demo-forest.mjs`, `src/game/scenes/PrototypeScene.ts`와 테스트 모형, `scripts/refinement-day05-depth-screen.mjs`, `docs/refinement/day-05.md`·`docs/refinement/PROJECT-VISION.md`·`docs/MANUAL-TEST-CHECKLIST.md`, 실제 화면 캡처 4장. 기존 숲 배경을 재사용했고 신규 에셋·저장 형식 변경은 없다.
- 구현: Tiled ID 객체 3개와 막힌 충돌 셀로 길가 식생의 깊이 마스크를 배치하고 연못의 5개 위치에서 작은 빛 반짝임을 움직인다. 처음엔 전경이 NPC를 가려 화면에서 확인한 뒤 위치·마스크를 조정했다. 장면 종료 시 마스크·그래픽을 정리한다.
- 검증: `npm run test` 105파일 222/222, `npm run build`, `npm run test:screen`, `node scripts/refinement-day05-depth-screen.mjs` 통과. Chrome에서 새 슬롯 캠프→첫 필드→실제 숲→연못 둔덕을 걷고, 연못 수면 304픽셀 변화를 확인했다. 페이지 예외 0건. [상세·캡처·사용자 직접 테스트](refinement/day-05.md#2026-12-07-보완-검수--숲-전경과-연못).
- 남은 문제: 전경은 32px 충돌 셀 기반 시안이라 잎 윤곽 전체와 모든 캐릭터·경로 조합은 검수 전이다. 물결 전체·동쪽 잠긴 통로·카메라 네 귀퉁이, Day 04 타일 품질과 원작 시각 대조도 남았다. Vite의 500kB 초과 청크 경고가 유지된다. **Day 05는 부분 완료다.** 다음은 Day 05의 남은 전경·통로 검수와 Day 04 선행 그래픽 품질 보완이다.

## Refinement Day 05 추가 보완 — 숲길 가장자리 접근감 / 부분 완료 (2026-12-08)

- 변경: 숲에 한해 발 충돌 판정을 좁히고 숲길 생성기의 샘플 임계값을 낮춰 칠해진 길 가장자리를 더 따라가게 했다. 기존 배경·저장 형식·다른 맵 충돌은 유지한다. Day 05 전용 화면 스크립트에 이전 판정 대비 숲 내부 접근 가능 여백 확인을 추가했다.
- 검증: `npm run test` 105파일 222/222, `npm run build`, `node scripts/refinement-day05-depth-screen.mjs` 통과. Chrome에서 새 게임→캠프→첫 필드→숲→연못 경로, 막힌 연못·수관, 걷기, 전경 마스크 3곳과 720ms 수면 전후 316픽셀 변화를 확인했고 페이지 오류 0건. 캡처 `docs/refinement/evidence/day-05-depth-*.png`.
- 남은 문제: Day 04 선행 그래픽, 32px 전경 마스크의 잎 윤곽 품질, 동쪽 잠긴 통로 현장 조사, 순찰 적과 카메라 네 귀퉁이는 남았다. 따라서 Day 05 전체 상태는 부분 완료다. Day 07의 종별 걷기 애니메이션은 별도 미완료 범위다.

## Refinement Day 07 추가 검수 — 필드 보폭·전투 방향키 / 부분 완료 (2026-12-08)

- 변경: 전투 화면 검수 스크립트의 마우스 방향 입력을 네 방향키 확인으로 교체하고, 사용자 검수 문서의 조작 설명을 키보드 방향키 기준으로 맞췄다. 게임 전투 방향·스킬 로직은 이전 커밋에 반영되어 있다.
- 검증: `node scripts/field-battle-interaction-screen.mjs` Chrome 1280×720 통과. 인간 걷기 재생, 파트너 보폭 프레임 변동, 방향키 네 방향의 바라보기, Q/E/R·메가 플레임 사거리/시전 자세를 확인했고 페이지 예외 0건. `npm run test` 105파일 222/222 통과, `npm run build` 통과(1.87MB JS 청크 경고).
- 남은 문제: 정식 대기·이동 프레임 수, 파트너 종별 동작, 전용 공격·피격·회피 애니메이션과 장시간 실플레이는 남아 **Day 07은 부분 완료**다. 방향별 화면은 `docs/refinement/evidence/interaction-battle-facing-*.png`에 저장했다.

## Refinement Day 08 추가 작업 — 가즈몬·쿠가몬 자체 제작 방향 시트 / 부분 완료 (2026-12-08)

- 변경: `image_gen` 자체 제작 시안을 바탕으로 가즈몬 64px·쿠가몬 160px 네 방향 시트를 만들고 런타임 적 매핑에 연결했다. 가즈몬 필드 보폭도 새 시트에서 파생했다. 생성 원본·파생물·캐릭터 IP 분리를 `public/assets/licenses.csv`에 기록했다. 기존 팬 픽셀 산출물은 덮어쓰지 않았다.
- 검증: `npm run art:day08-generate`, `npm run art:day08-check`, `npm run test` 105파일 222/222, `npm run build` 통과(1,869.97 kB JS 청크 경고), `node scripts/refinement-day08-screen.mjs` 통과. Chrome 1280×720에서 필드 합류, 숲의 가즈몬, 일반 전투, 쿠가몬 보스 미리보기를 확인했고 페이지 예외 0건. 증거 4장은 `docs/refinement/evidence/day-08-*.png`.
- 남은 문제: 다른 8종의 팬 픽셀 시점·자세와 전용 공격/피격 그림, 쿠가몬 실제 스토리 조우, 사용자 직접 장시간 검수, 디지몬 캐릭터 배포 권한은 남아 **Day 08은 부분 완료**다.

## Refinement Day 08 추가 보완 — 가즈몬·쿠가몬 실루엣 / 부분 완료 (2026-12-08)

- 변경: 가즈몬 턴어라운드를 회보라색 털, 긴 검은 분기 꼬리, 끝이 어두운 꺾인 귀, 진한 줄무늬와 손목·발목 붕대로 수정했다. 쿠가몬은 중앙 뿔을 제거하고 큰 양옆 집게, 이족보행 체형, 발톱 팔, 세로로 열린 이빨 입과 반투명 날개를 반영했다. 두 AI 원본을 교체한 뒤 4방향 전투 시트와 가즈몬 걷기 시트를 재생성했다.
- 검증: `npm run art:day08-generate`, `npm run art:day08-check`, `npm run test` 105개 파일 222/222 통과, `npm run build` 통과(1,869.97 kB JS 청크 경고), `node scripts/refinement-day08-screen.mjs` Chrome 통과·페이지 오류 0. 화면 캡처는 필드 동료·숲 조우·일반 전투·쿠가몬 전투 미리보기를 확인했다.
- 남은 문제: 사용자의 직접 플레이 화면 검수, 쿠가몬 스토리 조우, 캐릭터 IP 배포 권한은 미완료다. 따라서 Day 08은 부분 완료다.

## Refinement Day 04 추가 보완 — 잔디 타일 경계와 맵 지역 정합 / 부분 완료 (2026-12-08)

- 변경: 생성기 음영을 주기형 부드러운 노이즈로 교체하고 초원 기본 잔디 변형 3종을 만든다. 첫 필드·캠프의 Tiled GID를 초원 지형에 맞추고, 숲은 숲 GID를 유지한다.
- 검증: `npm run art:generate`, `npm run art:maps-align`, `npm run art:environment-check` 통과. 단일·혼합 타일 반복 경계를 검사했고 기본 타일의 색 경계 차이는 최대 2.1. `npm run test` 105파일 222/222, `npm run build` 통과(1,869.97 kB JS 청크 경고), Chrome `node scripts/opening-background-screen.mjs`에서 캠프·첫 필드·숲 진입 통과, 페이지 예외 0건.
- 남은 문제: 실제 게임은 Tiled 지형/물 레이어를 숨기고 지역 페인팅을 표시해 새 타일 픽셀을 화면에서 확인할 수 없다. 32px 오브젝트 크기와 초원·해변 전이 화면도 남아 **Day 04는 부분 완료**다. 타일을 기본 화면에 적용하기 전에 실화면 조정이 필요하다.

## Refinement Day 04 추가 보완 — 필드 타일 실제 렌더 / 부분 완료 (2026-12-08)

- 변경: 기본 필드에 Tiled 초원 타일 변형 3종을 넓은 패치로 섞어 낮은 불투명도로 페인팅 위에 합성하고 물 레이어를 표시했다. 페인팅의 숲·바위·초목과 캠프·숲 장면은 보존했다. 물 애니메이션 교체 GID를 메도우 영역 51~54에 맞췄다.
- 검증: `npm run art:environment-check`, `npm run test` 105파일 223/223, `npm run build` 통과(1,870.17 kB JS 청크 경고), Chrome `node scripts/opening-background-screen.mjs` 통과·페이지 오류 0건. 실제 맵 진입 캡처는 `docs/refinement/evidence/opening-field-v2.png`.
- 남은 문제: 타일은 그림 위 보조 질감 수준이고 사용자 직접 플레이·배율별 시각 검수가 남아 Day 04는 부분 완료다.

## Refinement Day 17 — 17단계·30분 플레이 경로 통과 / 그래픽 품질 부분 완료 (2026-12-07)

- 변경 파일: `src/components/GrowthHud.tsx`와 테스트, `src/data/items.ts`, `src/game/scenes/PrototypeScene.ts`와 테스트, 자체 제작 수집물 SVG 2개·`public/assets/licenses.csv`, `scripts/refinement-day17-screen.mjs`, `docs/MANUAL-TEST-CHECKLIST.md`·`docs/refinement/day-17.md`와 캡처 12장·세션 JSON.
- 구현·결함 수정: 필드 HUD의 `agumon` 내부 ID를 한국어 이름으로 바꾸고, 단색 사각형 수집물을 구별되는 아이콘으로 교체했다. NPC와 아이템이 함께 `T` 범위에 있으면 실제 가까운 대상을 선택하도록 고쳤다. 새 슬롯의 캠프→첫 필드→숲→NPC→일반전/퀘스트→쿠와가몬→용기 진화→승리/저장 복원 17단계를 Chrome에 보낸 키·마우스·버튼 입력으로 확인했다. 공용 사용자 직접 테스트 목록을 현재 흐름으로 교체했다. 저장 형식은 그대로다.
- 검증: `npm run test` 105파일 222/222, `npm run build`, `npm run test:screen`, Day 14·15·17 Chrome 경로, 아트 검사 6종 통과. Day 17 세션은 1802초·입력 순환 536회·조우 복귀 80회·페이지 예외 0건이었다. 쉬움 신규 슬롯 보스 승리, 보통/어려움 일반전, 1280×720·1920×1080, 파피몬 역할 대체와 어려움 보스 패배·재입장을 분리 검수했다. 첫 30분 시도의 NPC 위치 오류와 테스트 모형 오류를 수정해 최종 재실행했다. [상세·캡처·실제 플레이 체크리스트](refinement/day-17.md#2026-12-07-구현검수-기록).
- 남은 문제: Day 04~08의 임시 측면·전용 공격/피격 프레임, 원작 장소·디지몬·기술 시각 대조와 팬아트 권리 검토, 실제 모니터·스피커/전체 파트너·모바일 검수, Vite 청크 경고. **게임 전체 그래픽 품질을 완료로 판정하지 않는다.** 다음은 선행 그래픽 미완료 항목 보완 후 Refinement Day 18 PC 화면 품질이다.

## Refinement Day 16 — 첫 숲 퀘스트·저장 연결 완료 (2026-12-06)

- 변경 파일: `src/data/quests.ts`·`storyFlags.ts`·`encounters.ts`, `src/domain/questState.ts`·`questCondition.ts`·`forestQuestMigration.ts`와 테스트, `src/components/GameHost.tsx`·`QuestTracker.tsx`·`BattleResult.tsx`와 테스트, `src/game/scenes/BattleScene.ts`와 테스트, `src/styles/main.scss`, 자체 제작 결과 아이콘 3개·`public/assets/licenses.csv`, `scripts/refinement-day16-screen.mjs`, `docs/refinement/day-16.md`와 캡처 9장.
- 구현: 새 슬롯의 NPC 선접촉→숲 탐험→일반전→첫 만남·우정 퀘스트→쿠가몬 도주·재전투→용기 결단·진화→숲의 위기 완료를 한 진행 상태로 연결했다. 퀘스트 조건·1회 보상·구 저장 이관을 순수 TS 규칙으로 처리하고, 전투 결과에 한국어 상대명·총 경험치·완료 퀘스트·아이콘을 표시했다. 보스 승리 뒤 적 그림이 결과 화면을 가리는 문제도 고쳤다. 저장 버전 8 유지.
- 검증: `npm run test` 105파일 221/221, `npm run build`, `npm run test:screen`, `node scripts/refinement-day16-screen.mjs`, `node scripts/refinement-day15-screen.mjs` 통과. Chrome 1280×720에서 상태 주입 없는 새 슬롯 전체 경로, 단계별 저장 복원, 일반전 반복 보상 차단, 보스 도주·재입장·승리, 15일차 구 슬롯 이관과 15일차 난이도·패배 회귀를 확인했다. 페이지 예외 0건. [상세·캡처·사용자 직접 테스트 체크리스트](refinement/day-16.md#2026-12-06-구현검수).
- 남은 문제: 모든 파트너·난이도·저장 단계 조합과 소형 화면 미검증, 첫 필드 `T` 입력의 신호 아이템 우선순위, 쿠가몬 전용 동작·원작 대조, Day 04~08의 아트 문제, Vite 청크 경고. 다음 작업은 Refinement Day 17의 30분 데모 전 구간 검수.

## Refinement Day 15 — 쿠가몬 보스·용기 진화 사건 완료 (2026-12-06)

- 변경 파일: `src/domain/bossEncounter.ts`와 테스트, `src/data/evolutions.ts`·`storyFlags.ts`, `src/domain/arena.ts`, `src/game/scenes/PrototypeScene.ts`·`BattleScene.ts`·`gameBridge.ts`와 테스트, `src/components/GameHost.tsx`·`BossCrisisChoice.tsx`, `src/styles/main.scss`, 숲 지도 생성기·JSON, 보스 배경 원본·640×360 파생본, `public/assets/licenses.csv`, Day 12/15 화면 스크립트, `docs/refinement/ANIME-REFERENCES.md`·`day-15.md`, 캡처 9장.
- 구현: 숲 탐험과 일반전 뒤 쿠가몬이 나타나며, 별도 절벽 숲 아레나·보스 HP·1/3/5발 공격과 반투명 경로 예고를 갖춘다. 2페이즈에 용기 결단 버튼으로 그레이몬을 해금·진화시킨다. 기존 일반전 단독 해금은 제거했고, 이미 해금된 구 저장은 유지한다. 패배 후 재전투와 승리 뒤 소멸·1회 보상을 확인했다. 공식 1·2화와의 사건 순서 차이를 각색으로 명시했다.
- 검증: `npm run test` 104파일 218/218, `npm run build`, `npm run art:forest-battle-check`, `npm run test:screen`, `node scripts/refinement-day15-screen.mjs`, `node scripts/refinement-day12-screen.mjs` 통과. Chrome에서 보통의 결단→진화→3페이즈→승리→저장 복원, 어려움 패배·재도전, 쉬움 결단 거절·공격 예고를 확인했다. 페이지 예외 0건. 첫 단위 테스트의 구 조건·모형 실패와 Chrome의 미등록 플래그 오류는 수정 뒤 재실행 통과했다. [상세·캡처·사용자 직접 테스트 체크리스트](refinement/day-15.md#2026-12-06-구현검수).
- 남은 문제: 쿠가몬 팬 시트의 전용 공격·피격 프레임, 원작 2화와 다른 진화 순서의 후속 서사 정리, 일반전부터 보스까지 상태 주입 없는 전체 자연 플레이, 모든 파트너 경로·소형 화면 수동 검수, Vite 청크 경고. Day 08 아트 작업은 부분 완료로 유지한다. 다음 작업은 Refinement Day 16.

## Refinement Day 14 — 프롤로그·디지털 월드 도착 완료 (2026-12-05)

- 변경 파일: `src/data/summerCamp.ts`·`dialogues.ts`·`storyFlags.ts`, `src/domain/summerCampFlow.ts`와 테스트, `src/components/GameHost.tsx`·`PrologueTracker.tsx`, `src/game/gameBridge.ts`·`scenes/PrototypeScene.ts`와 테스트, 아트 원본·파생본 4장 및 생성·검사 스크립트, 브라우저 경로 스크립트, `public/assets/licenses.csv`, `docs/refinement/ANIME-REFERENCES.md`·`day-14.md`, 캡처 8장.
- 구현: 1999년판 1화 공식 사건 순서에 맞춰 눈·오로라 관찰·빛의 틈 조사·이동·낯선 세계 도착을 실제 걷기와 `T` 상호작용으로 연결했다. 오로라 캠프와 투명 포털, 눈 입자, 흰 화면 전환을 적용했다. 캠프에는 인간 아이들만 보이고 디지털 월드에서 파트너가 등장한다. 순서·중복 방지 플래그를 저장하고 기존 스키마 버전은 유지했다.
- 검증: `npm run test` 103파일 215/215, `npm run build`, `npm run art:opening-check`, `npm run test:screen`, `node scripts/opening-background-screen.mjs`, `node scripts/refinement-day14-screen.mjs` 통과. Chrome에서 잠긴 출구, 중간 저장·불러오기, 아구몬과 파피몬 역할, 캠프→첫 필드→숲→슬롯 복원, 0개 페이지 예외를 확인했다. 이전 화면 스크립트의 짧은 `T` 입력·숲 문구 타이밍·구형 물 애니메이션 검사를 수정했다. 빈 Scene 초기화 데이터가 저장 체크포인트를 무시하는 오류도 복원 캡처 검수에서 발견해 고친 뒤 재실행했다. [상세·캡처·사용자 체크리스트](refinement/day-14.md#2026-12-05-구현검수).
- 남은 문제: 가트몬 집 분기 실제 화면, 모든 중간 플래그 복원, 슬롯 비동기 기록 도중 즉시 종료, 집단 이동 애니메이션·다른 여섯 디지몬의 첫 만남·파트너 첫 대사 초상화, 오로라 애니메이션·사운드는 미검증 또는 미구현이다. 빌드 청크 경고와 Day 04~08 그래픽 품질 과제가 남는다. 다음 작업은 Refinement Day 15 쿠가몬 보스·용기 진화 사건이다.

## Refinement Day 13 — 동료 아이 NPC 방향·표정 완료 (2026-12-05)

- 변경 파일: `src/data/childNpcArt.ts`, `src/components/DialoguePortrait.tsx`, `src/game/scenes/PrototypeScene.ts`와 테스트, `scripts/generate-child-npc-views-and-portraits.mjs`, `scripts/opening-art-check.mjs`, `scripts/refinement-day13-screen.mjs`, 역할별 NPC 시트 8개·표정 원본 2개·초상화 16개, `public/assets/licenses.csv`, `docs/refinement/day-13.md`, 화면 캡처 4장.
- 구현: 캠프·숲 NPC가 각 역할 전용 48×64 네 방향 대기·이동 시트를 쓰고, 스토리 이동 시 걸음 방향·보폭과 정지 자세를 갱신한다. 대화의 중립·호기심·기쁨 표정이 실제 역할별 이미지로 전환된다. 아구몬·파피몬 역할 대체와 장면 재진입 NPC 수를 확인했다. 저장 버전은 그대로다.
- 검증: `npm run test` 103파일 215/215, `npm run build`, `npm run art:opening-check`, `node scripts/refinement-day13-screen.mjs` 통과. Chrome에서 네 방향 보폭·대기, 아구몬 캠프 대화, 파피몬 역할 필터, 장면 재진입, 24개 초상화 로딩을 확인했고 예외 0건이었다. 첫 검사에서 테스트 예상 키·타입 오류가 나서 수정 후 재실행했다. [결과·캡처·사용자 직접 테스트 체크리스트](refinement/day-13.md#2026-12-05-완료-검수--역할별-이동대화-표정).
- 남은 문제: 움직임 프레임은 기존 플레이어 시트의 작은 변형을 이용한 시안이다. 기쁨 표정의 실제 이야기 조건 도달, 전용 공격·피격·회피 프레임, 원작 캐릭터 권리 검토는 남는다. 빌드 청크 크기 경고가 유지된다. 다음 작업은 Refinement Day 14.

## 필드·전투 조작 품질 교정 / Refinement Day 13 관련 진행 (2026-12-05)

- 원인: Tiled 충돌 GID `2`를 코드가 `1`로 검사해 새 배경의 연못·나무·텐트를 통과했다. 아이와 디지몬의 이동 그림 변화가 미약했고 전투 방향은 유효하지 않은 마우스 초기 좌표에도 반응했다. 스킬 사거리·시전 몸동작도 화면에 없었다.
- 변경: 충돌 번호와 첫 필드 나무 수관을 바로잡고 기존 저장 위치가 막혀 있으면 안전한 발 위치로 옮긴다. 인간 8역할의 걷기 발·팔 변화를 키우고 아구몬 포함 성장기 8종·가즈몬의 필드 4방향 3보폭 시트를 연결했다. 전투 플레이어·적 방향을 조정하고 Q/E/R 및 그레이몬 Q에 스킬 데이터와 맞춘 반투명 범위, 몸을 당겼다 내미는 시전 모션을 추가했다. [변경 내용·실제 화면·사용자 체크리스트](refinement/field-battle-interaction-correction.md)에 자세히 기록했다.
- 검증: `npm run test` 103파일 214/214, `npm run build`, `npm run art:opening-check`, `npm run art:forest-battle-check` 통과. 실제 Chrome에서 물·나무·텐트 충돌 및 우회, 필드 걷기, 전투 양쪽 방향, 네 스킬의 범위·시전 자세를 조작했다. 시작 경로와 Day 11 전투·Day 12 진화 회귀도 통과했고 페이지 예외 0건이다. 중간 테스트·화면 검수 실패와 수정은 링크 문서에 기록했다.
- 남은 문제: 이동 프레임은 기존 정지 아트의 픽셀 변형이고 시전은 몸 전체 모션이다. 전용 관절·입·날개 공격 프레임, 전체 파트너·모든 물가 경계·모바일 화면은 미검증이다. NPC 4방향·3표정이 남아 있어 Day 13은 여전히 부분 완료다. 다음 작업은 Day 13 남은 NPC·표정·전용 동작 품질이다.

## 시작 배경·캐릭터 품질 교정 / Refinement Day 13 부분 진행 (2026-12-04)

- 원인: Day 05의 좋은 숲 그림은 `sample-grove`에만 연결됐고 실제 새 게임의 캠프·첫 필드는 옛 32px 지면과 임시 텐트를 표시했다. 사용자가 제공한 숲 색감·인물 참고와 실제 시작 동선을 기준으로 고쳤다.
- 변경: 캠프·첫 필드·숲·전투장에 연녹색/청록/보라/분홍 팔레트의 자체 제작 그림을 연결했다. NPC 8역할의 고유 앞모습·대화 초상화, 역할별 플레이어 앞·뒤·양옆, 아구몬 녹색 눈·긴 주둥이의 4방향 시트를 적용했다. 파트너 동행 간격을 조정하고 캠프 텐트·첫 필드 연못 충돌 및 아이템 위치를 그림에 맞췄다. 원본/파생 에셋과 권리는 `public/assets/licenses.csv`에 기록했다. 상세 변경 및 [사용자 직접 테스트 체크리스트](refinement/background-character-correction.md#사용자가-직접-플레이할-때-체크리스트)를 남겼다.
- 검증: `npm run test` 100파일 209/209, `npm run build`, `npm run art:opening-check`, `npm run art:forest-battle-check` 통과. 실제 Chrome에서 아구몬 캠프→첫 필드→숲, 파피몬 선택 캠프, 대화 초상화, Day 12 전투 회귀를 조작·캡처했고 페이지 예외 0건이었다. 첫 빌드 타입 오류 1건과 동행 간격 변경에 따른 테스트 기대값 1건 실패는 수정 후 재검증했다.
- 남은 문제: 인간 걷기는 작은 오프셋, NPC는 앞모습 정지, 초상화는 중립 1종이다. 아구몬 외 7파트너의 동작·방향, 수관 전경 가림, 원작 장면과 세부 색값 대조, 캐릭터 권리 검토가 남았다. Day 13을 완료로 표시하지 않는다. 다음 작업은 Day 13 남은 동작·표정 품질이다.

## Refinement Day 12 — 진화 연출 구현 / Day 15 해금 연동 적용·사용자 확인 대기 (2026-12-04)

- 변경: `BattleScene`의 전환/정리 경로, `EvolutionSequence`와 형태별 HP 규칙, `GameBridge`·`GameHost` 진화 이벤트와 표시, 생성 FX·상승음·라이선스, 테스트·화면 검증 스크립트, [Day 12 기록·사용자 체크리스트](refinement/day-12.md)를 추가했다. 저장 버전은 유지했다.
- 검증: `npm run test` 100파일 208/208, `npm run build`, `npm run art:evolution-check`, 실제 Chrome 새 게임→미해금 거절→승리 해금→F/G 전환→일시정지→도주→슬롯 불러오기 후 형태 복원 통과. 화면 캡처 7장, 페이지 예외 0건. 첫 브라우저 시나리오에서 이어하기 후 숲 위치만 기대한 스크립트가 실패했으나 체크포인트 경로를 반영해 재실행 통과했다.
- 남은 문제: Day 15에서 기존 일반전 보상 대신 쿠가몬 위기·용기 결단으로 첫 해금 조건을 옮겼고, 이미 그레이몬을 해금한 저장은 보존한다. 진화음의 실제 청취·기기별 음량 및 원작 프레임의 세부 시각 대조는 미검증이다. 팬 픽셀 권리/자세, Vite 청크 경고가 남는다. 사용자 직접 플레이 확인 전까지 Day12는 부분 완료다.

## Refinement Day 11 — 구현·자동 검증 / 사용자 직접 확인 대기 (2026-12-04, 2026-12-08 보완)

- 변경 파일: `public/assets/effects/source/*-ai.png` 4장과 `*-frames.png` 4장, `public/assets/icons/mega-flame.svg`, `public/assets/licenses.csv`, `src/data/battleEffects.ts`, `src/data/skills.ts`·`forms.ts`·`evolutions.ts`, `src/domain/skillCatalog.ts`, `src/game/systems/battleFx.ts`·`projectile.ts`, `src/game/scenes/BattleScene.ts`, `src/components/BattleHud.tsx`, 관련 테스트, FX 생성·검사·화면 스크립트, `docs/refinement/ANIME-REFERENCES.md`·`day-11.md`, 캡처 10장.
- 구현: 개별 64×64 투명 4프레임 이펙트로 시전→발사/근접 타격→충돌·소멸을 표현한다. 도에이 공식 소개에 맞춰 아구몬 베이비 플레임과 그레이몬 메가 플레임을 입에서 발사하며, 기존 근접 `mega-claw`를 대형 화염탄 기술로 교체했다. 투사체가 실제 적에게 닿을 때만 도메인 피해를 적용하고, 지형·사거리에서 소멸하면 HP는 유지된다. 피해/회복/회피 숫자, 피격 색상, 카메라 반응, 종료 정리와 FX ID 검증을 적용했다. 저장 버전·마이그레이션은 변경하지 않았다.
- 검증: `npm run test` 99파일 205/205, `npm run build`, `npm run art:battle-fx-check`, `node scripts/refinement-day11-screen.mjs` 통과. 실제 Chrome에서 숲 일반전 Q·R 명중/빗나감 및 640×360 화면, 별도 보스 장면에서 메가 플레임·E 근접·기본 좌/우 공격·동료 방어·회피 무적·도주 후 FX 정리를 확인했다. 캡처 10장, 페이지 예외 0건. 최초 Scene 모형 실패 11건과 발사 위치가 바위에 닿아 소멸하는 화면 문제는 수정 후 재검증했다.
- 남은 문제: 보스 필드 조우는 Day 15 전이라 장면 미리보기다. 원작 프레임의 세부 색·형상 및 사운드는 미검증이며 돌파·속사와 비아구몬 기술 구성은 임시다. Day 04~08의 디지몬 공격/피격 전용 자세·권리 문제, Vite 청크 경고가 남는다. 사용자가 실제 전투에서 직접 확인하기 전까지 Day11은 부분 완료다. 사용자 직접 테스트 항목은 [Day 11 체크리스트](refinement/day-11.md#사용자-직접-테스트-체크리스트)에 기록했다.

## Refinement Day 10 — 구현·자동 검증 / 사용자 직접 확인 대기 (2026-12-04, 2026-12-08 보완)

- 변경 파일: `src/game/gameBridge.ts`, `src/game/scenes/BattleScene.ts`, `src/components/GameHost.tsx`, `src/components/BattleHud.tsx` 및 테스트, `src/styles/main.scss`, `public/assets/icons/*.svg` 4개, `public/assets/licenses.csv`, `scripts/refinement-day10-screen.mjs`, `docs/refinement/day-10.md`, 화면 캡처 4장.
- 구현: Phaser 디버그 HP·명중 텍스트를 제거하고 전투 이벤트로 플레이어/적 HP, 레벨, 진화 형태, 보스 페이즈, 3개 스킬 시전·쿨타임을 React HUD에 전달한다. 동료 HP·전투불능도 같은 HUD에 표시한다. 쿨타임 이벤트는 최대 100ms 간격이며 Zustand 프레임 갱신은 없다. 자체 제작 32×32 픽셀 SVG 아이콘 4개와 프레임을 적용했다. 비아구몬 시작 형태도 올바른 이름으로 표시한다.
- 검증: `npm run test` 98파일 201/201 통과, `npm run build` 통과. Chrome에서 새 게임→숲→일반 전투 HUD와 화염탄 쿨타임, 도주 후 HUD 해제, 640×360 배치와 아이콘 이미지 로딩을 확인했다. 별도 실제 Phaser 보스 장면 미리보기에서 2페이즈·그레이몬 진화·동료 전투불능·지원 동료의 회복이 React 수치에 반영되는지 확인했다. 페이지 예외 0건. 캡처: `day-10-battle-hud-entry.png`, `day-10-battle-hud-cooldown.png`, `day-10-battle-hud-640.png`, `day-10-boss-hud-preview.png`.
- 미검증·남은 문제: 보스 필드 조우는 Day 15 전이라 미리보기로만 확인했다. 동료 전투불능과 플레이어 초기 피해는 미리보기에서 수치를 조작해 HUD 반영을 확인했으며 실제 일반 전투에서 모든 조합의 피해·회복 경로는 전수 확인하지 않았다. 모바일 터치 배치는 Day 18 범위다. 2026-12-08 쿨다운 가독성 보완은 [Day 10 기록](refinement/day-10.md)에 덧붙였으며 사용자 직접 화면 확인 전까지 Day10은 부분 완료다. 기존 Day 04~08 그래픽·권리 문제와 Vite 청크 크기 경고는 남는다.

## Refinement Day 09 — 완료 / 전용 숲 전투장 (2026-12-04)

- 변경 파일: `public/assets/backgrounds/source/forest-battle-*-ai.png` 원본 두 장과 `forest-battle-*-v1.png` 640×360 배경·전경 두 장, `scripts/generate-forest-battle-arena.mjs`, `scripts/forest-battle-art-check.mjs`, `scripts/refinement-day09-screen.mjs`, `src/domain/arena.ts`와 테스트, `src/game/scenes/BattleScene.ts`와 Scene 테스트, `public/assets/licenses.csv`, `package.json`, `docs/refinement/day-09.md`, 실제 화면 캡처 10장.
- 구현: 기존 단색 전투 바닥·사각 바위 표시를 새 열대 숲 아레나 그림과 투명 전경 수풀로 바꿨다. 바위·빈터 경계·스폰 좌표를 `sampleArena` 데이터에 맞췄고 카메라를 640×360에 고정했다. 기존 전투 ID·AI·필드 스냅샷·저장 계약은 유지했다.
- 검증: `npm run test` 97파일 200/200, `npm run build`, `npm run art:forest-battle-check` 통과. Chrome 1280×720에서 Day 05 숲 접촉→전투장, 바위 충돌·중앙 이동·가장자리, 도주·승리·패배 후 숲 복귀와 도주 직후 재접촉 유예를 직접 입력·캡처했다. 브라우저 페이지 예외 0건. JS 청크 크기 경고는 유지된다.
- 남은 문제: Day 10 전투 HUD와 Day 11 공격·피격 연출은 임시 표현이다. Day 04~08의 캐릭터/필드 품질 문제와 팬 픽셀 캐릭터 권리는 해결되지 않았다. 보스 전용 아레나·조우는 Day 15, 모바일 해상도 검수는 Day 18 범위다. 다음 작업은 Refinement Day 10이며 사용자 확인 전 착수하지 않는다.

## Refinement Day 08 — 부분 완료 / 일반 적·동료·쿠가몬 이미지 연결 (2026-12-04)

- 변경 파일: `public/assets/sprites/source/day08/` 원본 PNG 17개와 `*-fan-views.png` 시트 10개, `public/assets/licenses.csv`, `scripts/generate-day08-sprites.mjs`, `scripts/day08-art-check.mjs`, `scripts/refinement-day08-screen.mjs`, `src/data/digimonSprites.ts`, `src/data/codexEntries.ts`, `src/game/scenes/PrototypeScene.ts`, `BattleScene.ts`, `src/game/systems/fieldCompanionFollow.ts`, Scene 회귀 테스트, `package.json`, `docs/refinement/day-08.md`와 화면 캡처 4장.
- 구현: ID별 64×64 성장기/일반 적과 160×160 쿠가몬·가루루몬 시트를 만들고 필드 파트너·합류 동료·가즈몬과 전투 플레이어·동료·가즈몬/쿠가몬의 사각형 표시를 교체했다. 보이지 않는 전투 판정 사각형과 기존 AI·저장 계약은 유지했다. NPC에 동료가 막히는 숲 추적 오류를 화면에서 발견해 이동 간격과 NPC 거리 판정을 수정했다.
- 검증: `npm run test` 97파일 200/200, `npm run build`, `npm run art:day08-check`, `node scripts/refinement-day08-screen.mjs` 통과. Chrome에서 실제 합류·숲 이동·일반전, 별도 장면의 쿠가몬 크기와 가독성을 확인했고 페이지 예외 0건이다. 숲 검수 캡처는 반드시 `sample-grove` 화면으로 남겼다. 초기 테스트 11개와 후속 간격 테스트 1개 실패는 모형·기대를 변경된 표시 계약에 맞춰 수정했다.
- 미완료: 원본 팬 픽셀이 정지 자세라 네 방향·공격·피격 전용 프레임이 충분하지 않다. 색조 예고/피격의 실제 순간과 8개 선택 경로 전체의 브라우저 조작은 미검증이다. 보스는 Day 15 조우 전이라 전투 장면 미리보기만 검수했다. 캠프·기본 필드·전투장과 인간 NPC는 이전 임시 그래픽이며 원작 캐릭터 권리는 별도다. 다음 작업은 Refinement Day 09이지만 사용자 확인 전 착수하지 않는다.

## Refinement Day 07 — 부분 완료 / 인간 필드 걷기와 방향 전환 (2026-12-03)

- 변경 파일: `public/assets/sprites/source/explorer-adventure-grid-ai.png`, `public/assets/sprites/explorer-adventure-views.png`, `scripts/generate-explorer-animation.mjs`, `scripts/explorer-art-check.mjs`, `scripts/refinement-day07-screen.mjs`, `src/data/explorerAnimation.ts`, `src/game/systems/fieldTrailFollow.ts`와 테스트, `src/game/scenes/PrototypeScene.ts`와 관련 테스트, `package.json`, `public/assets/licenses.csv`, `docs/refinement/day-07.md` 및 실제 화면 캡처.
- 구현: `imagegen`으로 4방향 × 대기 1·걷기 3자세의 인간 탐험가 시안을 만들고 64×64 아틀라스로 정렬했다. 사람을 조작 캐릭터로 유지하면서 방향별 걷기와 정지 후 대기를 실제 프레임에 연결했다. 아구몬은 사람의 지나온 경로를 36px 뒤에서 추적해 급회전 시 그림이 겹치던 문제를 줄였다. 원본 팬 GIF 네 개는 각 1프레임이라 걷기·전투 동작으로 오인해 복제하지 않았다.
- 검증: `npm run test` 97파일 197/197, `npm run build` 통과(1,837.13 kB JS 청크 경고), `npm run art:explorer-check` 통과. Chrome 1280×720에서 새 게임→캠프→기본 필드→05일차 숲으로 이동하고 숲에서 4방향·대각선 이동과 정지를 직접 입력했다. 최초 캡처의 두 캐릭터 겹침을 경로 추적으로 수정한 뒤 `docs/refinement/evidence/day-07-human-*.png` 8장을 다시 찍었고 페이지 예외 0건을 확인했다. 기존 필드→전투→그레이몬 진화 화면 스크립트도 재실행했으며 두 스크립트의 페이지 예외는 0건이었다. 임시 사람 도트보다 인간 실루엣과 방향이 명확하다.
- 미완료: 목표인 대기 4~8·이동 6~8·공격 6~10, 피격·회피 전용 프레임은 없다. 아구몬·그레이몬 걷기/공격 프레임과 실제 뒷모습, 전투 상태 전환 화면 검수, 생성 시안의 팔레트·자세 다듬기, 다른 7파트너 그래픽도 남았다. Day 04~06의 선행 문제와 원작 캐릭터 권리 확인을 해결한 것으로 보지 않는다.

## Refinement Day 06 교정 — 인간 리더·아구몬 동행과 실제 숲 화면 (2026-12-03)

- 원인: Day 06 캡처는 `summer-camp`/`sample-field`에서 찍었는데 Day 05 고화질 숲 배경은 `sample-grove`에만 적용된다. 잘못된 맵 화면을 숲 품질로 제시했고, 필드 조작 인간을 아구몬으로 대체해 사람+파트너 구도를 깨뜨렸다.
- 변경: `PrototypeScene.ts`의 인간 플레이어와 카메라 추적을 복원하고 아구몬을 별도 필드 추적 개체로 적용했다. `fieldCompanionFollow.ts`에 선두 파트너 속도 설정을 추가하고 기존 동료는 파트너를 따르게 했다. `scripts/refinement-day06-field-review.mjs` 및 `evidence/day-06-human-partner-*.png`로 캠프·05일차 숲 입구·숲길을 캡처했다. `AGENTS.md`, `README.md`, `docs/refinement/PROJECT-VISION.md`에 원작 스토리 세부 사건·디지몬·배경/건물·스킬 연출과 사람+동행 구도 우선순위를 필수 참고로 기록했다.
- 검증: 첫 표적 테스트는 추가된 파트너 그림자로 인해 기존 사람 그림자 선택이 빗나가 1개 실패했고 수정 후 `npm run test` 96파일 195/195 통과, `npm run build` 통과(JS 1,836.27 kB 청크 경고), `npm run art:partner-check` 통과. Chrome에서 새 게임→캠프→필드→실제 `sample-grove` 숲 진입→숲길 이동을 조작했고, 기존 전투·그레이몬 진화 스크립트도 재실행했다. 두 화면 스크립트 모두 페이지 예외 0건이었다.
- 미완료: 인간은 작은 `explorer-temp` 임시 도트라 아구몬과 크기·화풍이 맞지 않는다. 다른 7파트너 동행 그림, NPC 사각형, 캠프·기본 필드 그래픽, 숲 전경 가림, 원작 장소·건물·스킬 이펙트 품질도 남아 있다. Day 04~06을 완료로 변경하지 않는다.

## Refinement Day 06 — 부분 완료 / 팬 픽셀 적용·캐릭터 아트 인수 대기 (2026-12-03)

- 변경 파일: `scripts/generate-partner-sprites.mjs`, `scripts/partner-art-check.mjs`, `scripts/refinement-day06-screen.mjs`, `src/data/partnerSprites.ts`, `src/game/scenes/PrototypeScene.ts`, `BattleScene.ts`, 관련 Scene 테스트, `public/assets/sprites/source/*.png` 4개와 `*-fan-views.png` 2개, `public/assets/licenses.csv`, `package.json`, `docs/refinement/day-06.md`와 화면 캡처.
- 구현: 자체 생성한 알아보기 어려운 도형 시트를 사용자 지적 후 폐기했다. Digimon Pixels 갤러리가 프로젝트 사용을 허용한 Talia·Fenrir·Koji의 팬 픽셀을 출처와 함께 가져와 64×64 아구몬·96×96 그레이몬 시트로 정렬했다. 필드 아구몬과 전투 두 형태에 적용하고 판정 크기와 표시 그림을 분리했다. 위쪽 슬롯은 실제 뒷모습이 없어 측면으로 임시 표시한다.
- 검증: `npm run test` 96파일 194/194, `npm run build` 통과, `npm run art:partner-check` 통과. 독립 Chrome 640×360 논리 화면/1280×720 창에서 캠프 방향 변경→필드→첫 전투→승리→재전투 그레이몬 전환을 조작·캡처했고 페이지 예외 0건이다. `docs/refinement/evidence/day-06-*.png` 다섯 장. 초기 의존성 누락·필드 방향 테스트 실패·화면 경로 오류는 수정 후 재검증했다.
- 남은 문제: 위쪽 실제 뒷모습, 동작 프레임, 두 작가 화풍 정리, 흑/백 배경 시각 검수와 원작 캐릭터 사용 권한 확인이 필요하다. 다른 7파트너와 인간 조작 인물도 임시 그래픽이다. Day 04·05의 그래픽·숲 문제도 유지한다. **정식 Day 06 완료로 표시하지 않는다.**

## Refinement Day 05 — 부분 완료 / 숲 맵 화면 검수 (2026-12-03)

- 변경 파일: `public/assets/backgrounds/file-island-forest-v1.png`, `public/assets/maps/sample-grove.json`, `scripts/generate-demo-forest.mjs`, `src/game/scenes/PrototypeScene.ts`, 맵 통합 테스트·화면 검증 스크립트, `public/assets/licenses.csv`, `docs/refinement/day-05.md`와 화면 캡처.
- 구현: 40×26셀 숲 맵에 고밀도 픽셀 배경을 연결하고 그림의 길에 맞춰 충돌을 생성했다. 숲 입구·연못 샛길·NPC·순찰 적·잠긴 동쪽 길을 ID 객체로 배치했다. 동쪽 통로를 같은 맵으로 재시작하는 잘못된 출구에서 조사 가능한 랜드마크로 바꾸고 React 화면 안내를 연결했다. 충돌 레이어가 화면에 회색 타일로 그려지던 문제와 Phaser 디버그 문구를 제거했다. Day 04의 저밀도 코드 생성 지형은 숲에서 사용하지 않는다.
- 검증: `npm run test` 96파일 193/193, `npm run build` 성공(1,833.64 kB 청크 경고), `npm run test:screen` 성공. Chrome 1280×720·1920×1080에서 숲 입장, 길·연못 접근, 필드 복귀, 일반전·저장 회귀를 조작·캡처했다. 스크롤·페이지 예외 0건. 수정 중 랜드마크 관련 테스트 2건이 먼저 실패했고 입력·계약을 바로잡아 전체 테스트를 재실행했다. 화면 증거는 `docs/refinement/evidence/day-05-forest-*.png`.
- 남은 문제: 배경은 정적 한 장이라 수관 전경 가림·숲 물 애니메이션이 없다. 플레이어/동료/NPC/적은 여전히 임시 그래픽이다. 동쪽 통로 조사 이벤트는 단위 테스트만 확인했고 해당 위치에서의 화면 검증과 해제 사건, NPC 대화·지도 전 영역의 조작 검수는 남았다. Day 04의 숲·초원·해변 범용 타일 품질도 별도 차단 항목이다. Day 05를 정식 완료로 표시하지 않는다.

## Refinement Day 04 — 부분 완료 / 그래픽 품질 검수 대기 (2026-12-03)

- 변경 파일: `scripts/generate-environment-tiles.mjs`, `scripts/environment-art-check.mjs`, `public/assets/tiles/environment-*.png`, `environment-atlas.json`, 샘플 맵 JSON 3개, `public/assets/licenses.csv`, `src/game/scenes/PrototypeScene.ts`, `src/game/systems/waterAnimation.ts`, 관련 테스트, `package.json`·`package-lock.json`, `docs/02-art.md`, `docs/refinement/day-04.md` 및 캡처.
- 구현 내용: 원본 32×32 숲·초원·해변 지형 144셀과 투명 오브젝트 32셀, 메타데이터·라이선스 기록, 샘플 맵 PNG 타일 연결과 나무·덤불·바위 및 물 4프레임 표시. 구형 `field-tiles.svg`는 실제 맵 로더에서 사용하지 않는다.
- 자동 검증: 첫 `npm run test`는 기존 SVG 계약·Phaser 테스트 모형 때문에 7개 실패했다. 테스트를 새 타일 로더와 맵 계약에 맞춘 후 96파일 191/191 통과. `npm run build` 성공(JS 1,832.35 kB 청크 크기 경고), `npm run art:environment-check` 셀·알파·물 4프레임·3×3 경계 통과, `npm run test:screen` 통과.
- 화면 검증: Chrome에서 1280×720·1920×1080 캠프·샘플 필드의 새 PNG 지형과 전경 나무·덤불·바위를 확인했다. 물 프레임 시간차 캡처에서 필드 물 영역 3,200픽셀이 변했다. 캠프→필드→전투 승리→복귀·저장 복원 회귀 경로와 페이지 예외 0건 확인. `docs/refinement/evidence/day-04-*.png` 캡처.
- 그래픽 시각 판정: 기본 타일 3×3 반복 경계는 수치·캡처상 이음새가 작지만, 실제 필드에서 큰 면적의 바닥 무늬가 반복돼 단조롭다. 나무·바위 등 오브젝트는 작고 드물다. 초원·해변 전이, 전경 가림·충돌 가독성은 실제 플레이 검수 전이다. 생성 이미지와 검토한 공개 리소스는 셀 정렬/화풍 조건에 맞지 않아 포함하지 않았다. **정식 고품질 타일셋 완료로 보고하지 않는다.**
- 1999년판 원작 대조: 공식 1·2화 회차와 작은 스틸을 확인하고 `docs/refinement/ANIME-REFERENCES.md`에 근거·관찰·장소별 적용 후보를 분리해 기록했다. 숲의 큰 잎 전경, 절벽·급류·해안 전화 부스는 현재 게임 화면에 없으므로 미구현이다. 애니 시청자가 알아볼 만한 배경을 실제로 보여 주기 전까지 원작 배경 재현은 완료로 판정하지 않는다.

## Refinement Day 03 — 생성·저장 경로 완료 (2026-12-03)

- 변경 파일: `src/App.tsx`, `src/components/TitleScreen.tsx`, `SaveSlotSelect.tsx`, `NewGameFlow.tsx`, `PartnerSelect.tsx`, `DialoguePanel.tsx`, `GameHost.tsx`, 관련 테스트, `src/styles/main.scss`, `scripts/refinement-screen-check.mjs`, `docs/refinement/day-03.md` 및 화면 증거.
- 구현 내용: 타이틀 새 게임/이어하기 분리, 슬롯 덮어쓰기 확인, 난이도→이름→8파트너→확인, 역할 대체 요약과 플레이어 대화 화자 이름 표시. 저장 스키마·역할 매핑·마이그레이션 코드는 유지했다.
- 자동 검증: `npm run test` 96파일 191/191 통과, `npm run build` 성공(JS 1,831.75 kB 청크 크기 경고), `npm run test:screen` 통과.
- 화면 검증: Chrome에서 빈 슬롯, 무효 이름 차단, 뒤로/취소, 8파트너 선택, 아구몬 용기/태일 대체 저장과 프롤로그 이름, 일반전 승리 후 불러오기, 파피몬 우정/매튜 대체로 슬롯 덮어쓰기와 복원, 저장소 사용 불가 오류를 직접 조작했다. 1280×720·1920×1080 화면 캡처 9개, 페이지 예외 0건.
- 남은 문제: 파트너 초상화는 명시적 자리 표시자이며 정식 에셋·라이선스 검수 전이다. 8파트너 전체 스토리 장시간 플레이와 손상 슬롯 백업 복원·레거시 이관의 화면 검증은 남아 있다. 기존 빌드 청크 크기 경고도 남아 있다.

## Refinement Day 02 — 화면 셸 범위 완료 (2026-12-03)

- 변경 파일: `src/App.tsx`, `src/components/GameHost.tsx`, `TitleScreen.tsx`, `ScreenFrame.tsx`, `GameMenu.tsx`, 인벤토리·도감·지도·접근성 패널, `src/styles/main.scss`, `src/vite-env.d.ts`, `scripts/refinement-screen-check.mjs`, `package.json`, `package-lock.json`, `docs/refinement/day-02.md` 및 화면 증거.
- 구현 내용: 브라우저 전체 영역의 타이틀·슬롯·새 게임·필드 화면, 게임 안 모험 메뉴와 일시정지, 개발 빌드 전용 디버그 정보. 기존 Phaser 월드·전투와 순수 TS 규칙 및 저장 방식을 유지했다.
- 자동 검증: `npm run test` 96파일 191/191, `npm run build` 성공(1,828.71 kB JS 청크 크기 경고), `npm run art:check` 임시 샘플 2개, `npm run test:screen` 성공.
- 화면 검증: 독립 Chrome에서 1280×720·1920×1080 타이틀과 게임의 전체 영역·문서 스크롤 없음 확인. 타이틀↔슬롯, 새 게임, 캠프→필드→일반전 승리→복귀→불러오기, 모험 메뉴 설정/I/M·Escape, 일시정지·재개, 개발자 정보 열고 닫기를 조작했다. 화면 예외 0건. `docs/refinement/evidence/day-02-*.png` 5개 캡처.
- 남은 문제: 정식 타이틀·필드·캐릭터·전투 그래픽이 없고 Phaser 전투 정보가 아직 디버그형 텍스트다. Fullscreen API·해상도 선택, 7파트너 경로·보스·첫 진화 연결은 미구현 또는 미검증. 정식 게임 그래픽 완료로 보고하지 않는다.

## Refinement Day 01 — 감사 범위 완료 (2026-12-03)

- 변경 파일: `AGENTS.md`, `docs/AUDIT.md`, `docs/PROGRESS.md`, `docs/refinement/README.md`, `docs/refinement/ART-REQUESTS.md`, `docs/refinement/day-01.md`~`day-18.md`.
- 구현 내용: Day 001~123 문서·진행 기록과 현재 소스/에셋의 기능별 상태를 분류했다. 정식 그래픽 부재, UI/전투 디버그 표현, 쿠가몬/첫 진화 흐름 미구현, 기존 규칙/저장 재사용 후보를 기록했다. Day 15~18을 추가해 보스·저장·최종 플레이 검증을 분리했다.
- 자동 검증: `npm run test` 96파일 191/191 통과, `npm run build` 성공(빌드 JS 청크의 500 kB 경고), `npm run art:check` 임시 샘플 2개 통과.
- 화면 검증: 연결 브라우저와 Windows Chrome 직접 조작은 실패했으나, 독립 Playwright Chrome에서 사용자 입력을 재현했다. 타이틀→아구몬 새 게임→캠프 대화 3단계→출구→샘플 필드→일반 적 접촉→별도 전투 승리(XP +25, Lv2)→필드 복귀→새로고침·슬롯 불러오기까지 확인했다. 캡처: `docs/refinement/evidence/day-01-battle-1280.png`, `day-01-battle-result-1280.png`. 페이지 예외 0건.
- 그래픽 생성 도구: `image_gen` 호출과 숲 그림 미리보기 생성 성공. 출력이 32×32 반복 타일·투명 아틀라스 규격을 만족하지 않아 게임에 도입하지 않았다. 정식 에셋 권리·프레임 검수는 미완료.
- 남은 문제: 17단계 데모 전체, 나머지 7파트너 경로, 쿠가몬/진화, 정식 에셋은 미검증·미완료다. Day 01 완료는 감사와 위 샘플 플레이 검증 범위에 한정한다.

| Day | 상태 | 변경 파일 | 테스트 결과 | 수동 검증 | 남은 문제 |
|---|---|---|---|---|---|
| 001 | 완료 | `package.json`, `package-lock.json`, `README.md`, `docs/00-overview.md`, `docs/01-architecture.md`, `docs/03-story.md`, `docs/04-data.md`, `docs/05-roadmap.md`, 관련 `docs/days/day-*.md` 45개, `docs/PROGRESS.md` | `npx tsc --noEmit` 통과; `npm run test` 2/2 통과; `npm run build` 통과; 최종 설치 감사 취약점 0건 | 개발 서버 `127.0.0.1:5173` 시작 및 HTTP 200 확인; `--strictPort` 중복 포트 실패 재현. 브라우저 화면·이동은 미검증 | 빌드 청크 크기 경고, 브라우저 접근 호스트 불가 |
| 002 | 완료 | `src/App.tsx`, `src/domain/difficulty.ts`, `src/domain/difficulty.test.ts`, `src/game/createGame.ts`, `src/game/scenes/PrototypeScene.ts`, `docs/01-architecture.md`, `README.md`, `docs/PROGRESS.md` | `npm run test` 4/4 통과; `npm run build` 통과(타입 검사 포함) | 개발 서버 시작 및 HTTP 200 확인. 브라우저 화면·WASD 이동은 미검증 | 브라우저 접근 호스트 불가, Vite 청크 크기 경고 |
| 003 | 완료 | `AGENTS.md`, `src/game/scenes/PrototypeScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `docs/01-architecture.md`, `docs/days/day-003.md`, `docs/PROGRESS.md` | `npm run test` 6/6 통과; `npm run build` 통과(타입 검사 포함) | 개발 서버 시작 및 HTTP 200 확인. 브라우저의 Scene 재시작·이동은 미검증 | 브라우저 접근 호스트 불가, Vite 청크 크기 경고 |
| 004 | 완료 | `src/components/GameHost.tsx`, `src/App.tsx`, `src/game/gameBridge.ts`, `src/game/gameBridge.test.ts`, `src/game/createGame.ts`, `src/game/scenes/PrototypeScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `docs/01-architecture.md`, `docs/days/day-004.md`, `docs/PROGRESS.md` | `npm run test` 8/8 통과; `npm run build` 통과(타입 검사 포함) | 개발 서버 및 게임 호스트 모듈 HTTP 200 확인. 화면·버튼 직접 조작은 미검증 | 브라우저 접근 호스트 불가, Vite 청크 크기 경고 |
| 005 | 완료 | `src/domain/inputActions.ts`, `src/domain/inputActions.test.ts`, `src/game/systems/movementInput.ts`, `src/game/scenes/PrototypeScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `docs/01-architecture.md`, `docs/days/day-005.md`, `docs/PROGRESS.md` | `npm run test` 10/10 통과; `npm run build` 통과(타입 검사 포함) | 개발 서버 HTTP 200 확인. 브라우저 이동 조작은 미검증 | 브라우저 접근 호스트 불가, Vite 청크 크기 경고 |
| 006 | 완료 | `src/App.tsx`, `src/components/GameHost.tsx`, `src/components/KeyBindings.tsx`, `src/domain/inputActions.ts`, `src/domain/keyBindings.ts`, `src/domain/keyBindings.test.ts`, `src/game/createGame.ts`, `src/game/gameBridge.ts`, `src/game/scenes/PrototypeScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `src/game/systems/movementInput.ts`, `src/state/settings.ts`, `src/styles/main.scss`, `docs/01-architecture.md`, `docs/days/day-006.md`, `docs/PROGRESS.md` | `npm run test` 15/15 통과; `npm run build` 통과(타입 검사 포함) | 개발 서버 기동 및 HTTP 200 확인. 실제 브라우저 키 설정·이동 조작은 미검증 | 브라우저 통합 검증 미완료, Vite 청크 크기 경고. 설정 저장은 Day 007 범위 |
| 007 | 완료 | `src/App.tsx`, `src/components/SettingsPersistenceStatus.tsx`, `src/domain/keyBindings.ts`, `src/domain/settingsData.ts`, `src/domain/settingsData.test.ts`, `src/state/settings.ts`, `src/storage/settingsStorage.ts`, `src/storage/settingsStorage.test.ts`, `README.md`, `docs/01-architecture.md`, `docs/days/day-007.md`, `docs/PROGRESS.md` | `npm run test` 24/24 통과; `npm run build` 통과(타입 검사 포함) | 개발 서버 기동 및 HTTP 200 확인. 브라우저 자동화 호스트 접근 실패, 사용자의 Chrome 입력 감지로 실제 선택·새로고침 검증은 미실시 | 실제 브라우저 설정 복원 통합 검증 미완료, Vite 청크 크기 경고. 게임 진행 저장은 후속 Day 범위 |
| 008 | 완료 | `src/components/GameHost.tsx`, `src/game/createGame.ts`, `src/game/systems/pixelScale.ts`, `src/game/systems/pixelScale.test.ts`, `src/styles/main.scss`, `docs/01-architecture.md`, `docs/02-art.md`, `docs/days/day-008.md`, `docs/PROGRESS.md` | `npm run test` 27/27 통과; `npm run build` 통과(타입 검사 포함) | 개발 서버 기동 및 HTTP 200 확인. 실제 브라우저와 디스플레이 배율별 시각 검증은 미실시 | 픽셀 번짐의 실화면 검증 미완료, Vite 청크 크기 경고 |
| 009 | 완료 | `package.json`, `.github/workflows/verify.yml`, `docs/06-quality-gates.md`, `README.md`, `docs/days/day-009.md`, `docs/PROGRESS.md` | `npm ci --no-audit --no-fund` 통과; `npm run verify`에서 `npm run test` 27/27 및 `npm run build` 통과; 실패 경로 2건 종료 코드 1 확인; 첫 원격 CI 성공 | 개발 서버 기동 및 HTTP 200 확인. 브라우저 수동 조작은 미검증 | Vite 청크 크기 경고, 기존 화면 시각 검증 미완료 |
| 010 | 완료(임시 샘플 검수) | `public/assets/samples/grass-tile-32.svg`, `public/assets/samples/explorer-48x64.svg`, `public/assets/licenses.csv`, `public/art-samples.html`, `scripts/art-sample-check.mjs`, `scripts/art-sample-check.test.js`, `package.json`, `docs/art-sample-review.png`, `docs/07-art-sample-review.md`, `docs/02-art.md`, `docs/days/day-010.md`, `docs/PROGRESS.md` | `npm run art:check` 2개 샘플 통과; `npm run test` 30/30 통과; `npm run build` 통과 | 로컬 Chromium 1280×950 캡처 확인: 픽셀 경계·투명 배경·지형 대비 양호, 3×3 타일 반복 무늬는 뚜렷함. 루트·검수 페이지·SVG 2개 HTTP 200. 실제 Phaser 화면은 미검증 | 정식 아트 승인 보류: 타일 변형, 3/4 시점·4방향·애니메이션 필요. Vite 청크 경고 |
| 011 | 완료 | `src/game/scenes/PrototypeScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `public/assets/maps/sample-field.json`, `public/assets/tiles/field-tiles.svg`, `public/assets/licenses.csv`, `docs/PROGRESS.md` | `npm run test` 31/31 통과; `npm run build` 통과 | Chrome 헤드리스 화면에서 Tiled ground 레이어와 플레이어 표시 확인. ground 레이어 누락 실패 테스트. JSON·SVG HTTP 200 | 충돌 레이어는 데이터만 존재하고 충돌 반영은 Day 012. 맵 스크롤은 Day 014. Vite 청크 경고 |
| 012 | 완료 | `src/game/scenes/PrototypeScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `docs/PROGRESS.md` | `npm run test` 33/33 통과; `npm run build` 통과 | 충돌 타일 접근 시 이동 차단, 벽을 따라 이동, collision 레이어 누락 오류를 테스트에서 확인. 실제 브라우저 벽 접촉 조작은 미검증 | 전체 맵 탐색 시 카메라 추적은 Day 014. Vite 청크 경고 |
| 013 | 완료 | `src/game/systems/playerMovement.ts`, `src/game/systems/playerMovement.test.ts`, `src/game/scenes/PrototypeScene.ts`, `docs/PROGRESS.md` | `npm run test` 35/35 통과; `npm run build` 통과 | 대각선과 직선 속도 일치, 반대키 상쇄, 충돌 시 축별 이동, 프레임 지연 상한과 음수 delta 경계를 자동 검증. 브라우저 대각선 조작은 미검증 | 카메라 추적은 Day 014. Vite 청크 경고 |
| 014 | 완료 | `src/game/scenes/PrototypeScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `src/game/systems/playerMovement.ts`, `src/game/systems/playerMovement.test.ts`, `docs/PROGRESS.md` | `npm run test` 36/36 통과; 첫 `npm run build`는 테스트 모형 타입 오류로 실패 후 수정·재실행 성공 | 카메라의 맵 크기 경계·추적을 자동 확인. 브라우저 재시작 검수에서 종료 시 카메라 접근 예외가 발견돼 Day 015 중 정리 코드를 수정했다. 실제 브라우저에서 맵 끝까지 이동하는 조작은 미검증 | Vite 청크 경고 |
| 015 | 완료 | `src/game/scenes/PrototypeScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `public/assets/sprites/explorer-temp.png`, `public/assets/licenses.csv`, `docs/PROGRESS.md` | `npm run test` 37/37 통과; 첫 `npm run build`는 테스트 모형 타입 오류로 실패 후 수정·재실행 성공 | Chrome 헤드리스에서 임시 스프라이트 표시, 재시작 후 이동, 키 변경·저장·새로고침 확인. 방향별 이동·정지 프레임은 테스트에서 확인 | 정식 캐릭터 아트 미승인, 모니터 배율별 시각 검증 및 모든 방향 브라우저 조작 미검증, Vite 청크 경고 |
| 016 | 완료 | `src/game/scenes/PrototypeScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `public/assets/maps/sample-field.json`, `docs/PROGRESS.md` | `npm run test` 38/38 통과; `npm run build` 통과 | Tiled foreground 객체와 플레이어 발 위치를 깊이에 반영. 누락 레이어 오류와 이동 후 깊이 변경 자동 확인. Chrome에서 재시작·이동 회귀 확인 | 전경 오브젝트는 임시 단색 사각형. Vite 청크 경고 |
| 017 | 완료 | `src/game/scenes/PrototypeScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `public/assets/maps/sample-field.json`, `public/assets/maps/sample-grove.json`, `docs/PROGRESS.md` | `npm run test` 40/40 통과; 첫 `npm run build`는 Tiled 속성 콜백 타입 오류로 실패 후 수정·재실행 통과 | Chrome에서 출입구 진입 뒤 두 번째 맵의 다른 타일 무늬와 안전한 생성 위치 확인. 잘못된 대상 ID 무시, triggers 레이어 누락 오류 자동 검증 | 출입구는 임시 위치·표식. Vite 청크 경고 |
| 018 | 완료(임시 프로필 계약) | `src/domain/characterResolver.ts`, `src/domain/characterResolver.test.ts`, `src/game/scenes/PrototypeScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `src/game/gameBridge.ts`, `src/components/GameHost.tsx`, Tiled 맵 2개, `public/assets/licenses.csv`, `docs/PROGRESS.md` | `npm run test` 44/44 통과; 첫 `npm run build` 타입 오류 수정 후 통과 | 8개 시작 파트너 각각 대체 팀 제외·나머지 7팀 산출 테스트, 합류 조건 및 잘못된 ID 거부, 누락 actors 레이어 오류 확인. Chrome에서 가까운 동료에게 T 키로 상호작용 메시지 표시·재시작 회귀 확인 | 실제 프로필 선택·스토리 합류 상태·영속 ID는 Day 102~103 범위. 화면은 임시로 아구몬 경로와 전체 합류 플래그를 사용. NPC 임시 그래픽, Vite 청크 경고 |
| 019 | 완료 | `src/game/systems/monsterPatrol.ts`, `src/game/systems/monsterPatrol.test.ts`, `src/game/scenes/PrototypeScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, Tiled 맵 2개, `docs/PROGRESS.md` | `npm run test` 46/46 통과; `npm run build` 통과 | Tiled monsters 레이어의 ID·순찰 범위를 읽어 임시 몬스터를 움직인다. 양끝 반전·긴 프레임·음수 delta와 레이어 누락 오류를 테스트 확인. 실제 브라우저 순찰 시각 검증은 미실시 | 몬스터는 임시 사각형. 접촉 이벤트는 Day 020 범위. Vite 청크 경고 |
| 020 | 완료(임시 접촉 이벤트) | `src/game/systems/encounterContact.ts`, `src/game/systems/encounterContact.test.ts`, `src/game/scenes/PrototypeScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `src/game/gameBridge.ts`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | `npm run test` 48/48 통과; 첫 실행에서 테스트 모형의 `setDepth` 반환 오류로 1개 실패 후 수정·재실행 통과. `npm run build` 통과 | Chrome에서 몬스터 접촉 메시지 확인. 재접촉 1500ms 유예·만료, Scene 이벤트 전달을 자동 검증 | BattleContext 및 전투 전환은 Day 026. Vite 청크 경고 |

| 021 | 완료 | `src/domain/fieldSnapshot.ts`, `src/domain/fieldSnapshot.test.ts`, `src/game/gameBridge.ts`, `src/game/scenes/PrototypeScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `docs/PROGRESS.md` | `npm run test` 49/49 통과; `npm run build` 통과 | 접촉 경계에서 버전 1 스냅샷의 맵·위치·방향·몬스터 위치·재접촉 유예를 생성해 브리지 이벤트에 전달하는 경로와 손상·미지원 버전 거부를 자동 확인. 브라우저 스냅샷 복원은 미검증 | 전투 후 복원은 Day 044, 영속 저장은 Day 104~109 범위. Vite 청크 경고 |

| 022 | 완료 | `public/assets/tiles/field-tiles.svg`, Tiled 맵 2개, `src/game/systems/waterAnimation.ts`, `src/game/systems/waterAnimation.test.ts`, `src/game/scenes/PrototypeScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `docs/PROGRESS.md` | 첫 `npm run test`는 기존 충돌 레이어 모형이 새 물 레이어를 빠뜨려 1개 실패, 수정 후 51/51 통과; `npm run build` 통과 | Chrome에서 맵·NPC·접촉·재시작 회귀 확인. 물 타일의 300ms 프레임 전환과 누락 레이어 오류를 자동 검증. 물의 실제 프레임별 시각 비교는 미검증 | 임시 2프레임 타일, Vite 청크 경고 |

| 023 | 완료 | `src/game/systems/ambientParticles.ts`, `src/game/systems/ambientParticles.test.ts`, `src/game/scenes/PrototypeScene.ts`, `docs/PROGRESS.md` | `npm run test` 52/52 통과; `npm run build` 통과 | 물가의 자체 제작 2×2 사각형 6개가 delta 기준으로 떠다니며 수명 끝에 재순환. 음수·긴 프레임 경계 테스트, Chrome에서 기존 조작·재시작 회귀 확인. 입자 움직임의 프레임별 시각 비교는 미검증 | 임시 효과, Vite 청크 경고 |

| 024 | 완료 | Tiled 맵 2개, `src/game/scenes/PrototypeScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `docs/PROGRESS.md` | `npm run test` 53/53 통과; `npm run build` 통과 | Tiled lighting 객체를 반투명 광원으로 표시하고 플레이어 발 위치를 따라가는 그림자를 추가했다. 누락 레이어와 이동·깊이 추적을 자동 확인. Chrome 캡처에서 광원·그림자·재시작 확인 | 조명은 임시 단색 타원. 브라우저 접촉 테스트 경로는 몬스터 순찰 위치에 따라 재현 불안정. Vite 청크 경고 |

| 025 | 완료 | `src/game/systems/fieldIntegration.test.js`, `docs/PROGRESS.md` | 첫 `npm run build`는 테스트 파일의 `node:fs` TypeScript 선언 부재로 실패, 테스트를 JS로 옮긴 뒤 `npm run test` 55/55 및 `npm run build` 통과 | 맵 2개의 레이어·타일 수·출입구 대상·8개 역할 ID 일관성과 누락 레이어 실패 사례 확인. Chrome에서 필드 렌더링·NPC·재시작·이동·설정 복원 확인 | 몬스터 접촉 브라우저 자동 경로는 순찰 위치에 따라 불안정하고 전투 전환은 Day 026. Vite 청크 경고 |

| 026 | 완료(전투 시제품 전환) | `src/domain/battleContext.ts`, `src/domain/battleContext.test.ts`, `src/game/scenes/BattleScene.ts`, `src/game/scenes/PrototypeScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `src/game/gameBridge.ts`, `src/game/createGame.ts`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | `npm run test` 57/57 통과; `npm run build` 통과 | 몬스터 접촉 시 난이도·필드 스냅샷을 BattleContext에 넣고 월드를 pause한 뒤 Battle Scene을 launch. 손상 문맥 거부 테스트와 Chrome 실제 전투 화면 전환·오류 없음 확인 | 아레나 장애물·공격·전투 종료·필드 복귀는 후속 Day 범위. Vite 청크 경고 |

| 027 | 완료 | `src/domain/arena.ts`, `src/domain/arena.test.ts`, `src/game/scenes/BattleScene.ts`, `docs/PROGRESS.md` | `npm run test` 58/58 통과; `npm run build` 통과 | 640×360 아레나와 ID 기반 장애물 2개의 배치, 열린 위치·벽·장애물·비정상 좌표 판정을 테스트. Chrome에서 장애물 화면·전투 전환 확인 | 전투 중 이동은 Day 028. 임시 아레나 그래픽, Vite 청크 경고 |

| 028 | 완료 | `src/game/scenes/BattleScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `src/game/createGame.ts`, `src/game/gameBridge.ts`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | `npm run test` 58/58 통과; `npm run build` 통과 | 기존 이동 액션·재설정 입력을 Battle Scene에서 재사용해 아레나 경계·장애물 판정과 연결했다. 종료 후 키 해제·갱신 중단 테스트, Chrome에서 전투 중 D 이동 화면 변화 확인 | 공격·조준은 후속 Day, 임시 그래픽과 Vite 청크 경고 |

| 029 | 완료 | `src/game/systems/battleAim.ts`, `src/game/systems/battleAim.test.ts`, `src/game/scenes/BattleScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `docs/PROGRESS.md` | `npm run test` 59/59 통과; `npm run build` 통과 | Phaser 포인터 월드 좌표를 플레이어 기준 단위 벡터로 변환하고 조준 표식을 옮긴다. 영벡터·NaN 경계 테스트와 Chrome 포인터 이동 화면 변화 확인 | 조준 표시 임시 그래픽, 공격 판정은 Day 030. Vite 청크 경고 |

| 030 | 완료(명중 판정) | `src/game/systems/meleeAttack.ts`, `src/game/systems/meleeAttack.test.ts`, `src/game/scenes/BattleScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `docs/PROGRESS.md` | `npm run test` 60/60 통과; `npm run build` 통과 | 좌클릭 상승 에지에서 거리 64·전방 부채꼴 명중 판정. 사거리 밖·뒤쪽·영거리 테스트. Chrome에서 적 색 변화와 HITS 1 표시 확인 | 실제 HP·피해 수식은 Day 033, 임시 그래픽과 Vite 청크 경고 |

| 031 | 완료(명중 판정) | `src/game/systems/projectile.ts`, `src/game/systems/projectile.test.ts`, `src/game/scenes/BattleScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `docs/PROGRESS.md` | `npm run test` 61/61 통과; `npm run build` 통과 | 우클릭 투사체가 조준 방향으로 이동하고 적·수명 종료 시 정리된다. 거리 명중·900ms 수명·음수 delta 경계 테스트. Chrome에서 근접 1회 뒤 우클릭으로 HITS 2 확인 | HP·피해는 Day 033, 임시 그래픽과 Vite 청크 경고 |

| 032 | 완료 | `src/game/systems/hitWindow.ts`, `src/game/systems/hitWindow.test.ts`, `src/game/scenes/BattleScene.ts`, `docs/PROGRESS.md` | `npm run test` 62/62 통과; `npm run build` 통과 | 적 피격에 350ms 무적 창을 적용하고 근접·투사체 명중 중복을 차단. 음수 delta·만료 경계 테스트. Chrome에서 연속 우클릭은 HITS 1 유지, 유예 후 다시 HITS 2 확인 | 체력·피해는 Day 033, Vite 청크 경고 |

| 033 | 완료 | `src/domain/combatStats.ts`, `src/domain/combatStats.test.ts`, `src/game/scenes/BattleScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `docs/PROGRESS.md` | `npm run test` 63/63 통과; `npm run build` 통과 | 방어 차감·배율·0 하한 피해와 체력 0 하한을 순수 규칙으로 정의. 전투 난이도 스냅샷으로 적 최대 HP를 정하고 근접·투사체 명중 시 감소. Chrome에서 HITS 2, ENEMY HP 18/30 확인 | 플레이어 피격 및 승패는 후속 Day, Vite 청크 경고 |

| 034 | 완료 | `src/domain/attributes.ts`, `src/domain/attributes.test.ts`, `src/data/combatants.ts`, `src/game/scenes/BattleScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `docs/PROGRESS.md` | `npm run test` 64/64 통과; `npm run build` 통과 | 백신·바이러스·데이터 상성 순환과 프리 중립을 순수 규칙으로 정의, ID 기반 전투원 속성 데이터에 연결. Chrome에서 같은 2회 명중 뒤 ENEMY HP 15/30 확인 | 현재 샘플 전투원 2종만 연결, Vite 청크 경고 |

| 035 | 완료 | `src/data/skills.ts`, `src/domain/skillCatalog.ts`, `src/domain/skillCatalog.test.ts`, `src/game/scenes/BattleScene.ts`, `docs/PROGRESS.md` | `npm run test` 65/65 통과; `npm run build` 통과 | ID 기반 샘플 스킬 3종의 피해·사거리·시전·쿨타임·효과 ID를 로드하고 중복·NaN·잘못된 목록을 거부. 전투 Scene 시작에서 카탈로그를 검증. 스킬 발동 수동 조작은 Day 036 범위 | 스킬은 임시 데이터이며 캐스팅·쿨타임 미연결, Vite 청크 경고 |

| 036 | 완료 | `src/domain/skillTiming.ts`, `src/domain/skillTiming.test.ts`, `src/game/scenes/BattleScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `src/game/gameBridge.ts`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | `npm run test` 66/66 통과; `npm run build` 통과 | Q/E/R 스킬 입력을 시전·쿨타임과 연결하고 완료 시 현재 조준 대상에 데이터 기반 피해를 적용. 중복 시전·유예 만료 테스트. Chrome에서 Q 시전 완료 메시지와 적 HP 5/30 확인 | 스킬별 정식 연출·발사체 표현은 추후 작업, Vite 청크 경고 |

| 037 | 완료 | `src/game/systems/playerMovement.ts`, `src/game/systems/dodgeDash.ts`, `src/game/systems/dodgeDash.test.ts`, `src/game/scenes/BattleScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `docs/PROGRESS.md` | `npm run test` 67/67 통과; `npm run build` 통과 | SPACE 회피가 이동 방향 또는 조준 방향으로 최대 64px 이동하고 800ms 유예·250ms 피격 보호를 부여. 장애물 앞 정지·영방향 테스트. Chrome에서 회피 전후 화면 변화 확인 | 회피 중 적 공격 회피의 실제 연동은 Day 039 이후, Vite 청크 경고 |

| 038 | 완료 | `src/game/systems/enemyChase.ts`, `src/game/systems/enemyChase.test.ts`, `src/game/scenes/BattleScene.ts`, `docs/PROGRESS.md` | `npm run test` 68/68 통과; `npm run build` 통과 | 적이 장애물 경계를 지키며 40px 공격 거리까지 추적한다. 벽·정지 거리·비정상 좌표·긴 프레임 경계 테스트. Chrome에서 이동하는 적에게 접근·3회 명중 후 HP 5/30 회귀 확인 | 적 공격은 Day 039~040. Vite 청크 경고 |

| 039 | 완료 | `src/game/systems/enemyTelegraph.ts`, `src/game/systems/enemyTelegraph.test.ts`, `src/game/scenes/BattleScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `docs/PROGRESS.md` | `npm run test` 69/69 통과; `npm run build` 통과 | 적이 90px 이내에서 600ms 공격을 예고하고 이탈 시 취소, 재사용 1200ms 유예. 테스트에서 시작·발사 경계·취소 확인. Chrome에서 적 주변 붉은 예고 영역 표시 확인 | 실제 원거리 발사·피격은 Day 040, 임시 원형 연출과 Vite 청크 경고 |

| 040 | 완료 | `src/game/scenes/BattleScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `docs/PROGRESS.md` | 첫 `npm run test`는 HUD 테스트 인덱스, 두 번째는 hard 난이도 기대 피해 수치가 맞지 않아 실패. 수정 후 69/69 통과; `npm run build` 통과 | 예고 종료 시 플레이어 방향으로 적 투사체 발사, 적 난이도 공격 배율과 회피 무적 창 적용. hard 난이도 9피해 테스트. Chrome에서 PLAYER HP 88/100과 전투 오류 없음 확인 | 보스 페이즈·패배 처리는 후속 Day, Vite 청크 경고 |
| 041 | 완료 | `src/data/encounters.ts`, `src/data/combatants.ts`, `src/domain/battleContext.ts`, `src/domain/bossPhase.ts`, `src/domain/bossPhase.test.ts`, `src/game/scenes/BattleScene.ts`, `src/game/gameBridge.ts`, `src/components/GameHost.tsx`, `public/assets/maps/sample-grove.json`, `docs/PROGRESS.md` | `npm run test` 70/70 통과; 첫 `npm run build`는 전투원 타입 오류로 실패, 수정 후 통과 | 보스 체력 75%·40% 경계와 잘못된 최대 체력 자동 검증. 실제 보스 접촉·페이즈 화면 조작은 미검증 | 보스는 임시 사각형. 승패 판정은 Day 042, Vite 청크 경고 |
| 042 | 완료 | `src/domain/battleOutcome.ts`, `src/domain/battleOutcome.test.ts`, `src/game/gameBridge.ts`, `src/game/scenes/BattleScene.ts`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | `npm run test` 71/71 통과; `npm run build` 통과 | 승리·패배·동시 0HP 우선순위와 전투 종료 뒤 입력 중단을 자동 검증. 실제 승패 화면은 미검증 | 결과 화면과 필드 복귀는 Day 044·058, Vite 청크 경고 |
| 043 | 완료(실행 중 중복 방지) | `src/data/battleRewards.ts`, `src/domain/rewardClaim.ts`, `src/domain/rewardClaim.test.ts`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | `npm run test` 72/72 통과; `npm run build` 통과 | 조우 ID별 최초 지급·재지급 차단·잘못된 보상 거부 자동 검증. 재전투 실화면은 미검증 | 새로고침 후 보상 기록은 아직 유지되지 않음. 영속 저장은 Day 049 연결 대상, Vite 청크 경고 |
| 044 | 완료 | `src/game/gameBridge.ts`, `src/game/scenes/BattleScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | `npm run test` 72/72 통과; `npm run build` 통과 | 전투 중 도주·종료 후 복귀 명령 경계와 Scene 정지·필드 재개를 자동 확인. 브라우저 클릭은 Day 045 검수 예정 | 필드는 접촉 직전 위치에서 1.5초 재접촉 유예. Vite 청크 경고 |
| 045 | 완료 | `src/game/scenes/PrototypeScene.test.ts`, `docs/PROGRESS.md` | 첫 `npm run test`는 보스 속성 상성에 따른 기대 피해 오류로 1개 실패, 수정 후 73/73 통과; `npm run build` 통과 | Chrome에서 필드 접촉→전투→승리·경험치 +25→필드 복귀 및 별도 도주→필드 복귀 확인. 브라우저 예외 0건 | 보스 실화면 진입·패배 경로는 미검증, Vite 청크 경고 |
| 046 | 완료(샘플 곡선) | `src/domain/experience.ts`, `src/domain/experience.test.ts`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | `npm run test` 74/74 통과; `npm run build` 통과 | Lv2 경계 20XP·Lv60 상한·음수 입력 자동 검증. 실화면 Lv 표시는 Day 050 최종 검수 예정 | 현재 20×(Lv−1)²는 시제품 곡선이며 정식 밸런스 미확정. Vite 청크 경고 |
| 047 | 완료 | `src/domain/levelStats.ts`, `src/domain/levelStats.test.ts`, `src/game/gameBridge.ts`, `src/game/scenes/BattleScene.ts`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | `npm run test` 75/75 통과; `npm run build` 통과 | Lv1·Lv2 HP/공격/방어 수치와 상한 외 입력 자동 검증. 다음 전투 시작 시 레벨 능력치 반영 코드 연결, 실화면은 최종 검수 예정 | 성장 능력치 수치는 샘플 밸런스, Vite 청크 경고 |
| 048 | 완료(샘플 사건) | `src/data/evolutions.ts`, `src/domain/evolutionCondition.ts`, `src/domain/evolutionCondition.test.ts`, `docs/PROGRESS.md` | `npm run test` 76/76 통과; `npm run build` 통과 | 용기 역할·문장, Lv2, roamer-defeated 플래그의 충족·미충족과 플레이어/NPC 주체 구분 자동 검증 | 실제 프로필 선택·스토리 이벤트는 후속 Day. 현재 아구몬 경로 임시 프로필, Vite 청크 경고 |
| 049 | 완료(시제품 로컬 저장) | `src/domain/progressData.ts`, `src/domain/progressData.test.ts`, `src/storage/progressStorage.ts`, `src/storage/progressStorage.test.ts`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | 첫 `npm run build`는 unknown 타입 오류로 실패, 수정 후 `npm run test` 78/78·`npm run build` 통과 | Chrome에서 승리 후 경험치 +25·Lv2·그레이몬 해금 표시와 필드 복귀 확인. 저장 손상·v0→v1 이행·중복 동료 거부 자동 검증 | 브라우저 새로고침 후 해금 지속은 Day 050 실화면 검수 예정. 시제품 localStorage 사용, 정식 저장 슬롯은 후속 Day. Vite 청크 경고 |
| 050 | 완료(시제품) | `src/data/forms.ts`, `src/data/evolutions.ts`, `src/data/skills.ts`, `src/domain/formSwitch.ts`, `src/domain/formSwitch.test.ts`, `src/domain/skillCatalog.test.ts`, `src/game/gameBridge.ts`, `src/game/scenes/BattleScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `src/components/GameHost.tsx`, `src/App.tsx`, `docs/MANUAL-TEST-CHECKLIST.md`, `README.md`, `docs/PROGRESS.md` | 첫 `npm run test`는 신규 스킬 목록 기대값으로 1개 실패, 수정 후 79/79 통과; `npm run build` 통과 | Chrome에서 일반 몬스터 승리·Lv2·그레이몬 해금, 재진입 F/G 전환, Q mega-claw, 새로고침 후 XP·형태 보존, 보스 진입·1페이즈, 일반 전투 패배·필드 복귀 확인. 브라우저 예외 0건 | 보스 2·3페이즈·승리의 실화면 조작은 미검증(자동 테스트 통과). 에너지·퇴화 비용·정식 진화 연출은 Day 051~052. 임시 그래픽, Vite 청크 경고 |
| 051 | 완료(시제품 수치) | `src/domain/progressData.ts`, `src/domain/progressData.test.ts`, `src/domain/formSwitch.ts`, `src/domain/formSwitch.test.ts`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | `npm run test` 79/79 통과; `npm run build` 통과; `git diff --check` 통과 | 진화 시 40 소모, 39 이하 거절, 퇴화 무료, 전투 종료 시 20 회복, 100 상한 및 v0/v1 저장 이행을 자동 테스트로 확인. 브라우저 직접 조작은 미검증 | 에너지 수치는 시제품이며 플레이 밸런스 미확정. 진화 연출은 Day 052. Vite 청크 경고 |
| 052 | 완료(임시 연출) | `src/game/scenes/BattleScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `docs/PROGRESS.md` | `npm run test` 79/79 통과; `npm run build` 통과 | Phaser 임시 타원형 파동을 F/G 형태 전환에 연결. 동일 형태 재명령 무시, 연속 전환 시 이전 Tween 중단, Scene 종료 정리를 자동 테스트로 확인. 브라우저 시각 품질은 미검증 | 정식 캐릭터 애니메이션·에셋은 미제작. Vite 청크 경고 |
| 053 | 완료 | `src/components/DifficultySelect.tsx`, `src/components/DifficultySelect.test.tsx`, `src/App.tsx`, `src/styles/main.scss`, `docs/PROGRESS.md` | 첫 `npm run test`는 HTML 속성 순서에 의존한 기대값으로 1개 실패, 수정 후 80/80 통과; `npm run build` 통과 | 세 난이도 라디오, 선택 상태 하나, 다음 전투 적용 설명을 서버 렌더 결과로 확인. 키보드 포커스 스타일 추가. 실제 브라우저 키보드 조작·시각 검증은 미실시 | 전투 수치 연결은 Day 054. Vite 청크 경고 |
| 054 | 완료(경험치 배율) | `src/domain/difficulty.ts`, `src/domain/difficulty.test.ts`, `src/game/gameBridge.ts`, `src/game/scenes/BattleScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | 첫 `npm run test`는 확장된 이벤트 기대값 불일치로 1개 실패, 수정 후 81/81 통과; `npm run build` 통과 | 전투 시작 시 고정된 난이도를 보상에 전달하고 쉬움 25→33, 보통·어려움 25→25 XP와 잘못된 ID/보상 거절을 자동 확인. 적 HP·공격 배율 기존 연결 회귀 통과. 브라우저 보상 조작은 미검증 | 회복 기능이 없어 healing 배율은 미연결. Vite 청크 경고 |
| 055 | 완료(시제품 AI) | `src/domain/enemyAiPattern.ts`, `src/game/systems/enemyTelegraph.ts`, `src/game/systems/enemyTelegraph.test.ts`, `src/game/scenes/BattleScene.ts`, `docs/PROGRESS.md` | `npm run test` 82/82 통과; `npm run build` 통과 | 쉬움/보통/어려움별 추적 속도, 공격 거리, 예고·재사용 시간을 연결. 어려움 100px 예고 450ms·발사·900ms 유예 및 쉬움 100px 비진입을 자동 확인. 실제 브라우저 난이도 체감은 미검증 | AI 경로 탐색은 단순 추적이며 수치는 시제품. Vite 청크 경고 |
| 056 | 완료 | `src/state/settings.ts`, `src/components/GameHost.tsx`, `src/components/DifficultySelect.tsx`, `src/components/DifficultySelect.test.tsx`, `src/App.tsx`, `src/storage/settingsStorage.test.ts`, `docs/PROGRESS.md` | `npm run test` 83/83 통과; `npm run build` 통과 | 전투 시작/종료에 난이도 선택 잠금·해제를 연결. 전투 중 변경 거절과 저장 미변경, 필드 복귀 후 변경 및 잠금 상태 비영속성을 자동 확인. 브라우저 UI 조작은 미검증 | 전투 중 비정상 종료 후 잠금 해제는 호스트 정리 경로에 의존. Vite 청크 경고 |
| 057 | 완료 | `src/domain/experience.ts`, `src/domain/experience.test.ts`, `src/components/GrowthHud.tsx`, `src/components/GrowthHud.test.tsx`, `src/components/GameHost.tsx`, `src/styles/main.scss`, `docs/PROGRESS.md` | `npm run test` 85/85 통과; `npm run build` 통과 | 레벨·현재 형태·다음 레벨까지의 XP와 진화 에너지를 분리된 HUD에 표시. XP 0/10/20 및 Lv60 상한, 진행도·에너지 meter 렌더를 자동 확인. 실제 브라우저 시각 검증은 미실시 | 성장 곡선·HUD 미술은 시제품. Vite 청크 경고 |
| 058 | 완료 | `src/components/BattleResult.tsx`, `src/components/BattleResult.test.tsx`, `src/components/GameHost.tsx`, `src/styles/main.scss`, `docs/PROGRESS.md` | `npm run test` 86/86 통과; `npm run build` 통과 | 승리 보상·현재 레벨·새 형태 해금, 중복 보상 메시지, 패배 시 보상 숨김과 필드 복귀 버튼을 결과 컴포넌트에 연결. 서버 렌더 검증. 브라우저 실제 승패 화면은 미검증 | 임시 UI와 Vite 청크 경고 |
| 059 | 완료 | `src/domain/growthJourney.test.ts`, `docs/PROGRESS.md` | `npm run test` 88/88 통과; `npm run build` 통과 | 쉬움 승리 보상→Lv2→그레이몬 해금→진화 에너지 소비→전투 후 회복→저장·복원→중복 보상 차단과 에너지 부족·회복 경계를 통합 테스트로 확인. 실제 브라우저 전 과정은 미검증 | 성장 수치는 시제품. Vite 청크 경고 |
| 060 | 완료(시제품 수치 검수) | `src/domain/balanceAudit.test.ts`, `docs/08-balance-review.md`, `docs/MANUAL-TEST-CHECKLIST.md`, `docs/PROGRESS.md` | `npm run test` 90/90 통과; `npm run build` 통과; 개발 서버 HTTP 200 | Lv2 기본 공격·적 피해·격파 타격·보상 XP를 난이도별 계산표로 확인하고 난이도 순서 회귀 테스트 추가. 최신 성장 HUD·전투 결과·에너지 동작에 맞게 수동 체크리스트 수정. 실제 브라우저 반복 플레이는 미검증 | 어려움 보스 21회 기본 타격 등 실전 소요 시간과 체감 난이도 측정 필요. 회복 배율 미연결, Vite 청크 경고 |
| 061 | 완료(시제품 계약) | `src/data/dialogues.ts`, `src/domain/dialogue.ts`, `src/domain/dialogue.test.ts`, `docs/PROGRESS.md` | `npm run test` 92/92 통과; `npm run build` 통과 | 역할 ID 화자, 플레이어 이름·파트너 토큰, 플래그 조건 및 플레이어 역할 대체를 자동 확인. 중복 라인·알 수 없는 역할/토큰·빈 프로필 거절 확인. 실제 UI·브라우저 대화는 Day 062 범위 | 프로필 입력은 Day 102 이후. 현재 표시 이름은 Day 062에서 임시 값 사용 예정. Vite 청크 경고 |
| 062 | 완료(시제품 UI) | `src/data/dialogues.ts`, `src/components/DialoguePanel.tsx`, `src/components/DialoguePanel.test.tsx`, `src/components/GameHost.tsx`, `src/game/gameBridge.ts`, `src/game/scenes/PrototypeScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `src/styles/main.scss`, `docs/PROGRESS.md` | `npm run test` 93/93 통과; `npm run build` 통과 | 우정 역할 NPC 상호작용 시 ID 기반 대화 패널 표시, 다음·닫기, 마지막 종료, 대화 중 필드 갱신 중지와 종료 후 재개를 자동 확인. 실제 브라우저 클릭은 미검증 | 플레이어 이름 ‘모험가’는 프로필 구현 전 임시값. 다른 NPC 대화 콘텐츠는 미작성. Vite 청크 경고 |
| 063 | 완료(임시 초상화) | `src/data/dialogues.ts`, `src/domain/dialogue.ts`, `src/domain/dialogue.test.ts`, `src/components/DialoguePortrait.tsx`, `src/components/DialoguePanel.tsx`, `src/components/DialoguePanel.test.tsx`, `src/styles/main.scss`, `public/assets/portraits/placeholder-*.svg`, `public/assets/licenses.csv`, `docs/PROGRESS.md` | `npm run test` 93/93 통과; `npm run build` 통과; SVG 3개 XML 파싱 통과 | 역할 해석 후 화자 ID로 플레이어/동료 초상화를 구분하고 중립·호기심·기쁨 표정 이미지를 연결. 대체된 우정 역할에서 NPC 초상화가 보이지 않는 경우와 알 수 없는 표정 거절 확인. 브라우저 시각 검수는 미실시 | 자체 제작 48px 임시 그래픽. 정식 캐릭터 아트 및 실제 브라우저 검수는 후속. Vite 청크 경고 |
| 064 | 완료 | `src/domain/dialogueTyping.ts`, `src/domain/dialogueTyping.test.ts`, `src/components/DialoguePanel.tsx`, `src/components/DialoguePanel.test.tsx`, `docs/PROGRESS.md` | `npm run test` 94/94 통과; `npm run build` 통과 | 35ms 간격 문장 표시, 타이핑 건너뛰기, 이후 다음/종료 동작, 문장 전환·닫기 타이머 정리와 감소된 동작 선호 대응. 한국어·이모지와 음수 입력 경계를 자동 확인. 실제 브라우저 타이밍 조작은 미검증 | 조합형 문자 grapheme 단위는 후속 국제화 검토. Vite 청크 경고 |
| 065 | 완료(공통 이벤트) | `src/data/storyEvents.ts`, `src/domain/storyEvent.ts`, `src/domain/storyEvent.test.ts`, `src/data/dialogues.ts`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | `npm run test` 96/96 통과; `npm run build` 통과. 커밋 검사에서 파일 끝 빈 줄이 보고돼 `fix:대화 데이터 끝 공백 정리` 별도 커밋 후 재검사 통과 | 역할·플래그 조건 검증, 대화 시작·플래그 설정 명령 실행, 대체 우정 역할은 플레이어 수행 주체로 해석. 우정 NPC 상호작용을 실행기에 연결하고 `friendship-met` 저장. 미충족 조건·잘못된 대화 ID 거절 자동 확인. 브라우저 상호작용은 미검증 | 이동·카메라·화면 전환 명령은 Day 066~068 범위. Vite 청크 경고 |
| 066 | 완료(시제품 이동) | `src/game/systems/storyActorMovement.ts`, `src/game/systems/storyActorMovement.test.ts`, `src/domain/storyEvent.ts`, `src/domain/storyEvent.test.ts`, `src/data/storyEvents.ts`, `src/game/gameBridge.ts`, `src/game/scenes/PrototypeScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `src/game/createGame.ts`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | `npm run test` 98/98 통과; `npm run build` 통과 | 우정 이벤트의 NPC 이동 명령, 대체 역할은 플레이어 이동 대상 해석, 활성 팀에 없는 NPC 명령 거절. 50ms 프레임 이동 상한·충돌·잘못된 좌표, 실제 Scene의 NPC 이동·대체 NPC 미생성을 자동 확인. 브라우저 이동 연출은 미검증 | 이동 경로 탐색은 없고 장애물에 닿으면 정지. Vite 청크 경고 |
| 067 | 완료(시제품 컷신) | `src/domain/storyEvent.ts`, `src/domain/storyEvent.test.ts`, `src/data/storyEvents.ts`, `src/game/gameBridge.ts`, `src/game/scenes/PrototypeScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | `npm run test` 98/98 통과; `npm run build` 통과 | 활성 역할 대상 카메라 초점 명령, 650ms 팬·450ms 유지 후 플레이어 추적 복귀. 대체 역할은 플레이어 좌표로 해석, 비활성 NPC와 잘못된 시간 거절, Scene 종료 예약 타이머 정리를 자동 확인. 브라우저 컷신 시각 검수는 미실시 | 임시 팬 연출이며 컷신 건너뛰기·연속 이벤트 UX는 후속 검토. Vite 청크 경고 |
| 068 | 완료(임시 페이드) | `src/domain/storyEvent.ts`, `src/domain/storyEvent.test.ts`, `src/data/storyEvents.ts`, `src/game/gameBridge.ts`, `src/game/scenes/PrototypeScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | `npm run test` 98/98 통과; `npm run build` 통과 | 공통 이벤트의 검정/흰색 페이드 명령과 100~2000ms 유효 범위, Phaser fadeOut→fadeIn 연결 및 반복 실행·Scene 종료 타이머 정리를 자동 확인. 실제 브라우저 전환 품질은 미검증 | 페이드 화면 전환만 구현한 임시 연출. Vite 청크 경고 |
| 069 | 완료(시제품 퀘스트) | `src/data/quests.ts`, `src/domain/questState.ts`, `src/domain/questState.test.ts`, `src/domain/progressData.ts`, `src/domain/progressData.test.ts`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | `npm run test` 100/100 통과; `npm run build` 통과 | `first-contact` 퀘스트의 ID 기반 대기→진행→완료, 단계 순서·중복 방지·완료 플래그를 구현. 일반 몬스터 승리와 우정 NPC 상호작용에 연결. 저장 v3와 v0~v2 이행·잘못된 퀘스트 상태 거절 확인. 브라우저 퀘스트 전 과정은 미검증 | 우정 역할을 대체한 플레이어의 단계 자동 해석은 Day 070에서 검수. Vite 청크 경고 |
| 070 | 완료(8경로 검증) | `src/domain/questCondition.ts`, `src/domain/questCondition.test.ts`, `src/domain/questState.ts`, `src/domain/questState.test.ts`, `src/components/GameHost.tsx`, `docs/09-story-system-review.md`, `docs/MANUAL-TEST-CHECKLIST.md`, `docs/PROGRESS.md` | `npm run test` 102/102 통과; `npm run build` 통과; 개발 서버 루트·임시 초상화 3개 HTTP 200 | 8개 파트너 경로에서 역할 목표를 해석하고 우정 역할 대체 시 자기 NPC 대화를 요구하지 않도록 자동 완료. 알 수 없는 역할·조우 ID, 비활성 NPC, 잘못된 신호 거절. 새 스토리 검수 및 수동 체크리스트 기록. 실제 브라우저 조작은 미검증 | 프로필 UI가 없어 파피몬 경로는 순수 TS 검증. NPC 이동 경로·컷신 시각 품질 및 Vite 청크 경고 남음 |
| 071 | 완료 | `src/data/quests.ts`, `src/domain/questCondition.ts`, `src/domain/questState.ts`, `src/domain/questState.test.ts`, `src/domain/progressData.test.ts`, `docs/PROGRESS.md` | 첫 빌드에서 `count` 추론 타입 오류, 수정 후 `npm run test` 103/103·`npm run build` 통과 | 처치 횟수 목표의 부분 진행·완료 전환, 다른 단계 신호 무시와 저장 수치 경계를 자동 확인. 기존 첫 처치 목표는 1회로 명시. 브라우저 반복 처치는 미검증 | 반복 처치 퀘스트 콘텐츠는 후속 작성. Vite 청크 경고 |
| 072 | 완료(임시 수집물) | `src/data/items.ts`, `src/data/quests.ts`, `src/domain/itemCollection.ts`, `src/domain/itemCollection.test.ts`, `src/domain/questCondition.ts`, `src/domain/questState.ts`, `src/domain/progressData.ts`, `src/domain/progressData.test.ts`, `src/game/gameBridge.ts`, `src/game/createGame.ts`, `src/game/scenes/PrototypeScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | 첫 `npm run test`는 기존 NPC 테스트가 새 수집물에 먼저 반응하여 실패, 테스트 환경 수정 후 105/105 통과; `npm run build` 통과 | 필드의 임시 사각형 아이템을 T로 획득해 `field-research` 수집 퀘스트 완료, 같은 아이템 재획득 방지와 새로고침 시 미표시. 저장 v4 및 v3 이하 이행·잘못된 아이템/수량 거절을 자동 확인. 브라우저 실제 수집은 미검증 | 수집물은 임시 그래픽. Vite 청크 경고 |
| 073 | 완료 | `src/data/quests.ts`, `src/domain/questCondition.ts`, `src/domain/explorationQuest.test.ts`, `src/game/gameBridge.ts`, `src/game/scenes/PrototypeScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | 첫 빌드에서 중복 import 오류 후 수정, 최종 `npm run test` 106/106·`npm run build` 통과 | 숲 맵 Scene 준비 이벤트로 `grove-survey` 탐험 목표 완료, 다른 맵·중복 진입은 무시, 잘못된 맵 ID 거절과 저장 복원 자동 확인. 실제 맵 이동 조작은 미검증 | 탐험 목표는 맵 진입 단위. Vite 청크 경고 |
| 074 | 완료 | `src/data/quests.ts`, `src/domain/questCondition.ts`, `src/domain/questReward.ts`, `src/domain/questReward.test.ts`, `src/domain/questState.test.ts`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | 첫 빌드에서 테스트 fixture에 새 보상 필드가 빠져 실패, 수정 후 `npm run test` 108/108·`npm run build` 통과 | 완료 퀘스트별 XP·에너지 보상과 수령 플래그를 연결. 미완료·중복 수령 거절, 에너지 상한·XP 오버플로·저장 복원 자동 확인. 실제 브라우저 보상 표시와 재전투 흐름은 미검증 | 퀘스트 보상 수치는 시제품. Vite 청크 경고 |
| 075 | 완료 | `src/data/quests.ts`, `src/components/QuestTracker.tsx`, `src/components/QuestTracker.test.tsx`, `src/components/GameHost.tsx`, `src/styles/main.scss`, `docs/PROGRESS.md` | `npm run test` 109/109 통과; `npm run build` 통과 | 세 퀘스트의 제목·현재 목표·처치/수집 진행 수치·완료 상태를 저장 상태 기반 HUD로 표시. 대기·진행·완료 렌더 자동 확인. 브라우저 레이아웃은 미검증 | HUD는 임시 스타일. Vite 청크 경고 |
| 076 | 완료 | `src/data/storyFlags.ts`, `src/domain/storyFlag.ts`, `src/domain/storyFlag.test.ts`, `src/domain/storyEvent.ts`, `src/domain/questCondition.ts`, `src/domain/questState.ts`, `src/domain/questReward.ts`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | `npm run test` 110/110 통과; `npm run build` 통과 | 전투·이벤트·퀘스트 플래그 ID를 등록하고 새 기록 시 알 수 없는 ID 거절과 중복 방지 적용. 저장된 기존 플래그 읽기 정책은 유지. 브라우저 전체 진행은 미검증 | 기존 저장의 임의 플래그는 호환을 위해 보존. Vite 청크 경고 |
| 077 | 완료(역할 분기) | `src/data/dialogues.ts`, `src/domain/dialogue.ts`, `src/domain/dialogue.test.ts`, `src/domain/partnerBranch.test.ts`, `docs/PROGRESS.md` | `npm run test` 112/112 통과; `npm run build` 통과 | 공통 우정 대화 ID에서 플레이어 역할 포함/제외 조건으로 문장 선택. 8파트너 경로에서 인사 분기 하나만 선택, 우정 역할 대체 시 플레이어 화자와 NPC 제거 확인. 실제 프로필 UI 분기 체험은 미검증 | 프로필 선택은 후속 Day, 자체 작성 샘플 대화만 존재. Vite 청크 경고 |
| 078 | 완료 | `src/data/checkpoints.ts`, `src/domain/checkpoint.ts`, `src/domain/checkpoint.test.ts`, `src/domain/progressData.ts`, `src/domain/progressData.test.ts`, `src/game/createGame.ts`, `src/game/scenes/PrototypeScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | `npm run test` 114/114 통과; `npm run build` 통과 | 필드·숲 맵 진입 시 체크포인트 ID 저장, 새 게임 시작 시 해당 맵·좌표 복원, 출구 전환 좌표 우선 적용. 저장 v5와 v4 이하 이행, 알 수 없는 ID 거절 자동 확인. 브라우저 새로고침 검증은 미실시 | 샘플 맵당 체크포인트 한 곳. Vite 청크 경고 |
| 079 | 완료(샘플 일지) | `src/data/journalEntries.ts`, `src/domain/storyJournal.ts`, `src/domain/storyJournal.test.ts`, `src/components/StoryJournal.tsx`, `src/components/StoryJournal.test.tsx`, `src/components/GameHost.tsx`, `src/styles/main.scss`, `docs/PROGRESS.md` | `npm run test` 117/117 통과; `npm run build` 통과 | 스토리 플래그 조건을 만족한 자체 작성 요약만 일지에 표시. ID 중복·알 수 없는 플래그 거절, 빈 일지와 잠긴 항목 비표시 렌더 확인. 브라우저 시각 검증은 미실시 | 일지 내용은 시제품 4항목. Vite 청크 경고 |
| 080 | 완료(도메인 통합 검증) | `src/domain/storyIntegration.test.tsx`, `docs/09-story-system-review.md`, `docs/MANUAL-TEST-CHECKLIST.md`, `docs/PROGRESS.md` | `npm run test` 119/119 통과; `npm run build` 통과 | 8개 파트너별 역할 해석→전투 보상→이벤트 수행 주체·대화 분기→퀘스트 3종·보상→진화 해금→체크포인트·일지·HUD→저장 복원을 통합 테스트로 확인. 미충족 이벤트와 잘못된 저장은 거절. 개발 서버 루트·호스트 모듈·맵 HTTP 200 확인. 브라우저 실제 조작은 미검증 | 실제 프로필 선택 UI가 없어 파피몬 경로는 도메인 검증만 수행. 브라우저 연속 플레이 미검증, Vite 청크 경고 |
| 081 | 완료(동료 데이터 계약) | `src/data/companionTeams.ts`, `src/domain/companionTeams.ts`, `src/domain/companionTeams.test.ts`, `docs/PROGRESS.md` | `npm run test` 121/121 통과; `npm run build` 통과 | 기존 고정 역할·인물·파트너 조합에 전투 행동 스타일을 역할 ID로 연결. 8경로에서 플레이어 팀 제외·7팀 후보, 합류 역할 필터, 잘못된 파트너 거절을 자동 확인. 동료 UI는 없어 수동 조작 미검증 | 동료 상태와 실제 필드 생성은 후속 Day. 임시 행동 스타일 수치 미정, Vite 청크 경고 |
| 082 | 완료(합류·이탈 규칙) | `src/data/companionTeams.ts`, `src/data/storyFlags.ts`, `src/domain/companionMembership.ts`, `src/domain/companionMembership.test.ts`, `src/domain/progressData.ts`, `src/domain/progressData.test.ts`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | `npm run test` 123/123 통과; `npm run build` 통과 | NPC 상호작용 시 역할별 접촉 플래그와 합류 ID를 저장하고, 순수 규칙으로 이탈·재합류 및 중복 방지 확인. 플레이어 대체 팀·미접촉 합류 거절, 저장 v6 검증과 v5 우정 접촉 이행 자동 확인. 브라우저 상호작용은 미검증 | 이탈을 일으키는 스토리 이벤트는 미작성. 필드 동료 표현은 Day 083, Vite 청크 경고 |
| 083 | 완료(임시 필드 동료) | `src/game/systems/fieldCompanionFollow.ts`, `src/game/systems/fieldCompanionFollow.test.ts`, `src/game/scenes/PrototypeScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `src/game/gameBridge.ts`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | `npm run test` 126/126 통과; `npm run build` 통과 | 합류 역할을 Scene 준비·NPC 상호작용 경계에서 전달해 파트너 동료 임시 사각형 생성·이탈 시 제거. 플레이어 팀 제외, 선두와 거리 유지, 긴/음수 delta·막힌 위치, Scene 종료를 자동 확인. 실제 브라우저 추종 조작은 미검증 | 임시 Phaser 사각형으로 표현하며 캐릭터 아트 없음. 복잡한 경로 탐색·동료 간 회피는 미구현, Vite 청크 경고 |
| 084 | 완료(기본 충돌 회피) | `src/game/systems/fieldCompanionFollow.ts`, `src/game/systems/fieldCompanionFollow.test.ts`, `src/game/scenes/PrototypeScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `docs/PROGRESS.md` | `npm run test` 127/127 통과; `npm run build` 통과 | 동료 후보 위치에 대해 타일·플레이어·NPC·다른 동료 간격을 검사하고 직선이 막히면 축별 이동을 시도. 겹침·막힘·비정상 좌표 경계를 자동 확인. 실제 브라우저 좁은 통로 조작은 미검증 | 축별 회피는 복잡한 장애물의 경로 탐색을 대체하지 못함. 임시 그래픽, Vite 청크 경고 |
| 085 | 완료(임시 전투 파티) | `src/domain/battleParty.ts`, `src/domain/battleParty.test.ts`, `src/domain/battleContext.ts`, `src/domain/battleContext.test.ts`, `src/game/scenes/PrototypeScene.ts`, `src/game/scenes/BattleScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `docs/PROGRESS.md` | 첫 빌드에서 v1 파서 타입 비교 오류로 실패, 입력 타입 수정 후 `npm run test` 130/130·`npm run build` 통과 | 합류 7팀 중 역할 순서대로 최대 2팀을 전투 컨텍스트 v2에 담고 플레이어 팀·중복·초과·알 수 없는 역할 거절. v1 컨텍스트 이행, 전투 Scene 임시 파티 사각형 2개 생성 자동 확인. 브라우저 전투는 미검증 | 동료 공격 AI는 Day 086~090 범위. 임시 그래픽, Vite 청크 경고 |
| 086 | 완료(타겟 규칙) | `src/domain/companionTarget.ts`, `src/domain/companionTarget.test.ts`, `src/game/scenes/BattleScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `docs/PROGRESS.md` | `npm run test` 132/132 통과; `npm run build` 통과 | 동료 좌표 기준 가장 가까운 생존 적을 ID 동점 순서로 선택하고 전투 Scene의 파티 타겟에 반영. 사망·잘못된 적 좌표/HP·잘못된 동료 좌표는 거절. 브라우저 전투 확인은 미실시 | 현재 샘플 전투의 적은 한 개. 동료 공격 행동은 후속 Day, Vite 청크 경고 |
| 087 | 완료(임시 근접 AI) | `src/game/systems/meleeCompanionAi.ts`, `src/game/systems/meleeCompanionAi.test.ts`, `src/game/scenes/BattleScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `docs/PROGRESS.md` | 첫 테스트에서 쿨타임 반복 횟수 기대값 오류로 1개 실패, 수정 후 `npm run test` 135/135·`npm run build` 통과 | 근접형 동료가 타겟에 접근하고 사거리 36·900ms 재사용 시간에 따라 공격. 동료 피해에서 플레이어 성장 보너스를 분리, 막힌 위치·잘못된 타겟·중복 공격을 자동 확인. 실제 브라우저 전투는 미검증 | 공격 수치는 시제품. 충돌 경로 탐색·개별 애니메이션 없음, Vite 청크 경고 |
| 088 | 완료(임시 원거리 AI) | `src/game/systems/rangedCompanionAi.ts`, `src/game/systems/rangedCompanionAi.test.ts`, `src/game/scenes/BattleScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `docs/PROGRESS.md` | `npm run test` 138/138 통과; `npm run build` 통과 | 원거리형 동료가 170 이내로 접근해 1100ms 간격으로 조준 투사체를 발사하고 적 명중 시 동료 피해를 적용. 막힌 경로·없는/잘못된 타겟·쿨타임을 자동 확인. 브라우저 전투 조작은 미검증 | 투사체는 임시 사각형, 사거리·피해 수치는 시제품. Vite 청크 경고 |
| 089 | 완료(임시 지원 AI) | `src/domain/combatStats.ts`, `src/game/systems/supportCompanionAi.ts`, `src/game/systems/supportCompanionAi.test.ts`, `src/game/scenes/BattleScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `docs/PROGRESS.md` | `npm run test` 141/141 통과; `npm run build` 통과 | 지원형 동료가 플레이어를 따라가며 110 거리에서 체력 8을 회복하고 1500ms 쿨타임 적용. 최대 HP 상한, 패배 상태 부활 금지, 가득 찬 체력·무효 대상·연속 회복 차단 자동 확인. 브라우저 전투는 미검증 | 회복량·거리 수치는 시제품. 지원 효과 그래픽 없음, Vite 청크 경고 |
| 090 | 완료(이동 회피 시제품) | `src/game/systems/companionDodge.ts`, `src/game/systems/companionDodge.test.ts`, `src/game/scenes/BattleScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `docs/MANUAL-TEST-CHECKLIST.md`, `docs/10-companion-system-review.md`, `docs/PROGRESS.md` | `npm run test` 144/144 통과; `npm run build` 통과 | 적 투사체가 48 이내일 때 24 거리 회피, 900ms 재사용 시간·막힌 방향의 측면 후보·플레이어/동료 간격을 자동 확인. 개발 서버 루트·호스트·전투 Scene·맵 HTTP 200. 실제 브라우저 연속 플레이는 미검증 | 동료 HP·피격 판정이 없어 시각적 회피 이동만 구현. 임시 그래픽, Vite 청크 경고 |
| 091 | 완료(시제품 명령) | `src/domain/companionTarget.ts`, `src/domain/companionTarget.test.ts`, `src/game/gameBridge.ts`, `src/game/scenes/BattleScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | `npm run test` 145/145 통과; `npm run build` 통과 | 전투의 집중 공격 버튼→Scene 대상 ID 지정 이벤트, 다중 적 중 지정 대상 우선·사망 시 근접 대상 복귀를 자동 확인. 브라우저 클릭은 미검증 | 샘플 전투 적은 1명이라 타겟 변경의 실화면 차이는 없음. 임시 UI, Vite 청크 경고 |
| 092 | 완료(시제품 명령) | `src/domain/companionOrder.ts`, `src/domain/companionOrder.test.ts`, `src/game/gameBridge.ts`, `src/game/scenes/BattleScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | `npm run test` 146/146 통과; `npm run build` 통과 | 방어 100 거리 경계·집결 공격 중단, Scene 대상 해제와 명령 이벤트를 자동 확인. 실제 브라우저 버튼 조작은 미검증 | 적 1명인 임시 전투에서 방어 행동의 체감 효과는 제한적. Vite 청크 경고 |
| 093 | 완료(임시 체력 HUD) | `src/data/companionTeams.ts`, `src/game/gameBridge.ts`, `src/game/scenes/BattleScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `src/components/CompanionHealthHud.tsx`, `src/components/CompanionHealthHud.test.tsx`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | `npm run test` 148/148 통과; `npm run build` 통과 | 동료별 시작 HP·투사체 피격 감소·HUD meter와 접근성 라벨, 회피 선처리 경로를 자동 확인. 브라우저 시각 검수는 미실시 | HP 0 동료 행동 중단은 Day 094. 임시 그래픽·Vite 청크 경고 |
| 094 | 완료 | `src/domain/companionStatus.ts`, `src/domain/companionStatus.test.ts`, `src/game/scenes/BattleScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `src/components/CompanionHealthHud.tsx`, `src/components/CompanionHealthHud.test.tsx`, `docs/PROGRESS.md` | `npm run test` 150/150 통과; `npm run build` 통과 | HP 0에서 동료 타겟·이동·공격·회피 중단, 회색 임시 표시와 HUD 전투불능 문구를 자동 확인. 브라우저 장시간 피격은 미검증 | 전투 후 부활 정책은 후속 콘텐츠에서 결정. Vite 청크 경고 |
| 095 | 완료(샘플 마일스톤) | `src/data/companionGrowth.ts`, `src/domain/companionGrowth.ts`, `src/domain/companionGrowth.test.ts`, `src/game/gameBridge.ts`, `src/game/scenes/BattleScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `src/components/CompanionHealthHud.tsx`, `src/components/CompanionHealthHud.test.tsx`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | `npm run test` 152/152 통과; `npm run build` 통과 | 첫 만남·숲 탐험·보스 플래그에 따른 동료 레벨, HP, 공격 보너스와 Scene 반영을 자동 확인. 브라우저 성장 HUD 조작은 미검증 | 스토리 마일스톤과 성장 수치는 시제품. Vite 청크 경고 |
| 096 | 완료(우정 샘플) | `src/data/evolutions.ts`, `src/domain/companionEvolution.ts`, `src/domain/companionEvolution.test.ts`, `src/game/gameBridge.ts`, `src/game/scenes/BattleScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `src/components/CompanionHealthHud.tsx`, `src/components/CompanionHealthHud.test.tsx`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | `npm run test` 153/153 통과; `npm run build` 통과 | 첫 만남 완료·합류 동료·역할/문장 조건에서 gabumon→garurumon 해금, 저장 분리·중복 차단·전투 형태 표시를 자동 확인. 브라우저 반복 상호작용은 미검증 | 실제 NPC 진화 연출은 임시 색 변화와 HUD 표시. 프로필 선택은 Day 103 범위, Vite 청크 경고 |
| 097 | 완료(저장 v7) | `src/domain/companionAffinity.ts`, `src/domain/companionAffinity.test.ts`, `src/domain/companionMembership.ts`, `src/domain/companionMembership.test.ts`, `src/domain/progressData.ts`, `src/domain/progressData.test.ts`, `docs/PROGRESS.md` | `npm run test` 154/154 통과; `npm run build` 통과 | 동료별 0~100 친밀도, 첫 합류 +10·재합류 중복 차단, 플레이어 팀 제외, v6→v7 이행 및 손상 저장 거부를 자동 확인. 브라우저 저장 복원은 미검증 | 친밀도 보상·표시는 Day 098. Vite 청크 경고 |
| 098 | 완료(선택 보너스) | `src/domain/companionAffinity.ts`, `src/domain/companionAffinity.test.ts`, `src/game/gameBridge.ts`, `src/game/scenes/BattleScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `src/components/CompanionHealthHud.tsx`, `src/components/CompanionHealthHud.test.tsx`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | `npm run test` 155/155 통과; `npm run build` 통과 | 첫 승리 때 참여 동료 친밀도 +10, 20/50/80 경계의 공격·회복 보너스와 Scene 명중 수치를 자동 확인. 브라우저 반복 승리 검수는 미실시 | 동일 조우 ID의 재승리는 친밀도도 재지급하지 않음. 시제품 수치·Vite 청크 경고 |
| 099 | 완료(우정 공동 퀘스트 샘플) | `src/data/quests.ts`, `src/data/storyFlags.ts`, `src/domain/companionQuest.ts`, `src/domain/companionQuest.test.ts`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | `npm run test` 156/156 통과; `npm run build` 통과 | 우정 동료 합류→순찰 몬스터 처치 순서, 기본 보상 기수령 뒤 목표 달성, 퀘스트 XP/에너지·친밀도 1회 지급과 역순/중복 거부를 자동 확인. 브라우저 전체 동선은 미검증 | 샘플 공동 퀘스트 1개만 작성. 파피몬 플레이어 경로에서는 동료 퀘스트로 생성하지 않음. Vite 청크 경고 |
| 100 | 완료(동료 통합 검증) | `src/domain/companionJourney.test.ts`, `docs/11-companion-day100-review.md`, `docs/MANUAL-TEST-CHECKLIST.md`, `docs/PROGRESS.md` | `npm run test` 78파일 158/158 통과; `npm run build` 통과 | 8개 파트너의 후보 7팀·최대 2팀 파티·대체 팀 제외·동료 진화·저장 복원 자동 검증. Chrome에서 우정 NPC 합류→동료 명령→공동 퀘스트 완료→친밀도 40→첫 만남 완료→가루루몬 해금→새로고침→다음 전투 Lv2/70HP 표시 확인, 브라우저 예외 0건 | 실제 UI에서 8개 파트너 선택은 Day 103 범위. 동료 전투불능 실화면·보스 동료 AI·정식 아트는 미검증. Vite 청크 경고 |
| 101 | 완료 | `src/components/TitleScreen.tsx`, `src/components/TitleScreen.test.tsx`, `src/App.tsx`, `src/styles/main.scss`, `docs/PROGRESS.md` | `npm run test` 159/159 통과; `npm run build` 통과 | Chrome 헤드리스에서 타이틀 표시→게임 시작 버튼→640×360 Phaser 화면 준비, 브라우저 예외 0건 확인. 최초 자동 조작은 페이지 로드 대기 누락으로 실패했고 대기 후 재실행 통과 | 새 게임 입력 순서는 Day 102~103. Vite 청크 경고 |
| 102 | 완료(임시 파트너) | `src/domain/playerName.ts`, `src/domain/playerName.test.ts`, `src/components/NewGameFlow.tsx`, `src/App.tsx`, `docs/PROGRESS.md` | `npm run test` 160/160 통과; `npm run build` 통과 | Chrome에서 타이틀→난이도→이름 공백 거부→한글·영문 이름→임시 파트너→확인→필드 진입, 브라우저 예외 0건 확인 | 파트너는 Day 103 전까지 아구몬 임시값. 이름·ID의 영속 프로필 저장은 Day 104, Vite 청크 경고 |
| 103 | 완료(임시 전투 수치) | `src/data/starterPartners.ts`, `src/data/starterPartners.test.ts`, `src/components/NewGameFlow.tsx`, `src/App.tsx`, `src/components/GameHost.tsx`, `src/data/combatants.ts`, `src/game/scenes/BattleScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `docs/PROGRESS.md` | `npm run test` 162/162 통과; `npm run build` 통과 | Chrome에서 파피몬 선택→확인→필드 진입, 저장 진행의 `player.partnerId=gabumon`, 브라우저 예외 0건 확인. 선택 팀 NPC 제외·중립 속성 전투 자동 검증 | 7종 신규 파트너 전투 수치는 임시값. 프로필 영속화는 Day 104, Vite 청크 경고 |
| 104 | 완료 | `src/domain/saveData.ts`, `src/domain/saveData.test.ts`, `src/storage/saveDataStorage.ts`, `src/App.tsx`, `docs/PROGRESS.md` | `npm run test` 164/164 통과; `npm run build` 통과 | Chrome에서 파피몬 새 게임 생성 후 저장 프로필의 UUID·이름·파트너·매튜·우정·난이도 일치, 진행 스냅샷에 파트너 중복 없음, 예외 0건 확인. 불일치 문장·빈 이름 거부 자동 검증 | 기존 진행 데이터와 새 스냅샷 저장 키는 병행 중이며 지속 갱신·로드는 Day 105~107 범위. Vite 청크 경고 |
| 105 | 완료 | `src/storage/indexedDbSaveStorage.ts`, `src/storage/indexedDbSaveStorage.test.ts`, `docs/PROGRESS.md` | `npm run test` 165/165 통과; `npm run build` 통과 | Chrome IndexedDB에서 2번 슬롯 저장→조회·목록→삭제→빈 슬롯 확인. 범위 밖 ID·저장소 미지원 거부 자동 검증 | 앱의 슬롯 UI와 자동 저장 연결은 Day 106~107 범위. Vite 청크 경고 |
| 106 | 완료 | `src/components/SaveSlotSelect.tsx`, `src/App.tsx`, `src/styles/main.scss`, `docs/PROGRESS.md` | `npm run test` 165/165 통과; `npm run build` 통과 | Chrome에서 타이틀→3개 빈 슬롯 표시→1번 선택→파피몬 새 게임→IndexedDB 슬롯 1 프로필 저장 확인, 예외 0건. 최초 자동화는 로딩 중 버튼 선택 오류로 실패, 슬롯 로드 대기 후 재실행 통과 | 슬롯 기존 저장 불러오기는 Day 107, 진행 자동 저장도 아직 미연결. Vite 청크 경고 |
| 107 | 완료 | `src/components/SaveSlotSelect.tsx`, `src/App.tsx`, `src/components/GameHost.tsx`, `docs/PROGRESS.md` | `npm run test` 165/165 통과; `npm run build` 통과 | Chrome에서 파피몬·한글 Hero 1번 슬롯 생성→새로고침→슬롯 이름 표시→불러오기→동일 이름·파트너 복원, 예외 0건. 진행 변경 시 로컬 스냅샷과 IndexedDB 슬롯에 순서대로 저장하도록 연결 | 전투·퀘스트 후 IndexedDB 자동 저장의 실플레이 검증은 미실시. 오래된 버전 마이그레이션은 Day 108, Vite 청크 경고 |
| 108 | 완료(이전 이름 임시값) | `src/domain/legacySaveMigration.ts`, `src/domain/legacySaveMigration.test.ts`, `src/components/SaveSlotSelect.tsx`, `src/App.tsx`, `docs/PROGRESS.md` | `npm run test` 167/167 통과; `npm run build` 통과 | Chrome에서 기존 파피몬 진행만 남기고 IndexedDB 슬롯·프로필 스냅샷 삭제→이전 진행 가져오기→이름 `모험가`, 파피몬·우정 역할 복원, 예외 0건. 역할을 알 수 없는 v0·미지 파트너 거부 자동 검증 | v1~v7 구형 진행에는 이름·UUID가 없어 가져오기 시 새 UUID와 `모험가` 이름을 부여한다. 손상 데이터 안내·백업은 Day 109, Vite 청크 경고 |
| 109 | 완료 | `src/storage/indexedDbSaveStorage.ts`, `src/components/SaveSlotSelect.tsx`, `src/App.tsx`, `src/domain/saveData.ts`, `src/domain/saveData.test.ts`, `docs/PROGRESS.md` | `npm run test` 167/167 통과; `npm run build` 통과 | Chrome에서 슬롯 저장→다시 저장해 백업 생성→주 슬롯 JSON 고의 손상→재시작 시 손상 안내·백업 복원 버튼→프로필 복원, 예외 0건. 파트너 불일치 인코딩 거부 자동 검증 | 백업은 IndexedDB 내 최근 유효 저장 1개이며 브라우저 저장소 전체 삭제에는 대응하지 못함. Vite 청크 경고 |
| 110 | 완료(회복 바이트 데이터 계약) | `src/data/inventoryItems.ts`, `src/data/items.ts`, `src/domain/inventoryData.ts`, `src/domain/inventoryData.test.ts`, `src/domain/itemCollection.ts`, `src/domain/progressData.ts`, `docs/MANUAL-TEST-CHECKLIST.md`, `docs/PROGRESS.md` | `npm run test` 169/169 통과; 첫 `npm run build`는 `Object.entries` 타입 좁히기 오류로 실패, 수정 후 재실행 통과 | Chrome에서 파피몬 슬롯에 회복 바이트 4개를 데이터 API로 넣고 IndexedDB 저장→새로고침→슬롯 불러오기 후 수량 4 복원, 예외 0건. 5개 상한·미지 ID·열쇠 아이템 제거 금지 자동 검증 | 회복 바이트 획득·사용 UI는 아직 없음. 사용자가 실제 화면에서 확인할 항목은 체크리스트에 기록. Vite 청크 경고 |
| 111 | 완료 | `src/data/items.ts`, `src/domain/itemUse.ts`, `src/domain/itemUse.test.ts`, `src/components/GameHost.tsx`, `docs/MANUAL-TEST-CHECKLIST.md`, `docs/PROGRESS.md` | `npm run test` 171/171 통과; `npm run build` 통과 | Chrome에서 파피몬 슬롯에 회복 바이트 1개·에너지 40을 넣고 불러온 뒤 사용 버튼 클릭→에너지 70·수량 0·메시지 확인, 예외 0건. 가득 찬 에너지·재고 없음·열쇠 아이템 거부 자동 검증 | 필드 수집물 위치까지의 실제 키보드 이동과 전투 후 에너지 감소 경로는 미검증. 인벤토리 목록 UI는 Day 112, Vite 청크 경고 |
| 112 | 완료 | `src/components/InventoryPanel.tsx`, `src/components/InventoryPanel.test.tsx`, `src/components/GameHost.tsx`, `src/styles/main.scss`, `docs/MANUAL-TEST-CHECKLIST.md`, `docs/PROGRESS.md` | `npm run test` 172/172 통과; `npm run build` 통과 | Chrome에서 슬롯 불러오기→인벤토리 열기→회복 바이트 수량 1 확인→사용→에너지 70·수량 0, 예외 0건. 빈 패널·열쇠 아이템·키보드 I 동작은 실제 브라우저 조작 미검증 | 인벤토리 목록은 현재 소지 아이템만 표시하며 정식 아이콘 없음. Vite 청크 경고 |
| 113 | 완료 | `src/data/codexEntries.ts`, `src/domain/codexData.ts`, `src/domain/codexData.test.ts`, `src/domain/progressData.ts`, `src/domain/progressData.test.ts`, `src/domain/legacySaveMigration.ts`, `src/domain/legacySaveMigration.test.ts`, `src/components/GameHost.tsx`, `docs/04-data.md`, `docs/MANUAL-TEST-CHECKLIST.md`, `docs/PROGRESS.md` | 첫 `npm run test` 3개 회귀 실패(버전 8 역직렬화가 발견 목록을 자동 확장해 객체 동등성 변화); v8 목록 보존·구형만 파생하도록 수정 후 174/174 통과; `npm run build` 통과 | Chrome에서 파피몬 새 게임의 진행 버전 8·발견 ID `gabumon` 저장·불러오기, 예외 0건. v7 전투 보상에서 적 발견 이전 및 미지 ID 거부 자동 검증 | 실제 브라우저 전투 접촉 후 적 발견 기록은 미검증. 도감 화면은 Day 114, Vite 청크 경고 |
| 114 | 완료 | `src/components/CodexPanel.tsx`, `src/components/CodexPanel.test.tsx`, `src/components/GameHost.tsx`, `src/styles/main.scss`, `docs/MANUAL-TEST-CHECKLIST.md`, `docs/PROGRESS.md` | `npm run test` 175/175 통과; `npm run build` 통과 | Chrome에서 파피몬 새 게임→도감 열기→발견 1/12·파피몬 표시·미발견 항목 마스킹, 새로고침 후 슬롯 불러오기, 예외 0건 | 브라우저에서 실제 적을 만난 뒤 발견 수가 오르는 장면은 미검증. 정식 도감 아트 없음, Vite 청크 경고 |
| 115 | 완료 | `src/data/worldMapRegions.ts`, `src/domain/worldMapView.ts`, `src/domain/worldMapView.test.ts`, `src/components/WorldMapPanel.tsx`, `src/components/GameHost.tsx`, `src/styles/main.scss`, `docs/MANUAL-TEST-CHECKLIST.md`, `docs/PROGRESS.md` | `npm run test` 176/176 통과; `npm run build` 통과 | Chrome에서 새 게임 월드맵의 현재 시작 들판·숲 미방문 표시, 새로고침 후 슬롯 복원, 예외 0건. 첫 자동화는 슬롯 로딩 전 버튼 선택으로 실패, 대기 조건 수정 후 통과. 체크포인트·퀘스트 완료로 숲 방문 유지 자동 검증 | 실제 출입구 이동 뒤 월드맵 변화의 브라우저 조작은 미검증. 정식 지도 그래픽 없음, Vite 청크 경고 |
| 116 | 완료(미리 듣기 신호음) | `src/domain/settingsData.ts`, `src/domain/settingsData.test.ts`, `src/storage/settingsStorage.ts`, `src/storage/settingsStorage.test.ts`, `src/state/settings.ts`, `src/components/AudioSettingsPanel.tsx`, `src/App.tsx`, `src/styles/main.scss`, `docs/MANUAL-TEST-CHECKLIST.md`, `docs/PROGRESS.md` | `npm run test` 177/177 통과; `npm run build` 통과 | Chrome에서 음소거 선택→설정 버전 2 저장→새로고침·슬롯 불러오기 후 체크 상태 유지, 예외 0건. v1 설정 이전·음량 범위 초과 거부 자동 검증 | 실제 소리 청취는 헤드리스 환경에서 미검증. 현재 게임 효과음은 없고 미리 듣기 신호음만 제공. Vite 청크 경고 |
| 117 | 완료 | `src/components/PausePanel.tsx`, `src/components/PausePanel.test.tsx`, `src/components/GameHost.tsx`, `src/styles/main.scss`, `docs/MANUAL-TEST-CHECKLIST.md`, `docs/PROGRESS.md` | `npm run test` 178/178 통과; `npm run build` 통과 | Chrome에서 필드 일시정지 버튼→대화상자 표시→재개 후 대화상자 제거·새로고침 복원, 예외 0건. Esc·재설정 문자·숫자 키 매핑 자동 검증 | 필드 이동·전투 적 행동이 실제로 멈추는 장면의 연속 프레임 비교는 미검증. Vite 청크 경고 |
| 118 | 완료 | `src/domain/settingsData.ts`, `src/domain/settingsData.test.ts`, `src/domain/keyboardCode.ts`, `src/storage/settingsStorage.ts`, `src/storage/settingsStorage.test.ts`, `src/state/settings.ts`, `src/components/AccessibilitySettingsPanel.tsx`, `src/components/KeyBindings.tsx`, `src/components/InventoryPanel.tsx`, `src/components/WorldMapPanel.tsx`, `src/components/PausePanel.tsx`, `src/components/PausePanel.test.tsx`, `src/components/GameHost.tsx`, `src/App.tsx`, `src/styles/main.scss`, `docs/MANUAL-TEST-CHECKLIST.md`, `docs/PROGRESS.md` | `npm run test` 179/179 통과; `npm run build` 통과 | Chrome에서 큰 글자·높은 대비·인벤토리 J 재설정→설정 버전 3 저장→새로고침·슬롯 불러오기→클래스 유지·J로 패널 열기, 예외 0건. v2 설정 이전·기본 키 복원 자동 검증 | 실제 스크린리더 음성 및 다양한 화면 배율의 시각 검수는 미실시. Vite 청크 경고 |
| 119 | 완료 | `src/domain/saveRegression.test.ts`, `docs/MANUAL-TEST-CHECKLIST.md`, `docs/PROGRESS.md` | `npm run test` 181/181 통과; `npm run build` 통과 | Chrome에서 8개 파트너 각각 새 게임→프로필 이름·파트너·대체 인물·역할·문장·진행 버전 8 확인→새로고침→슬롯 불러오기 성공, 브라우저 예외 0건. 8경로 분기 플래그·발견·아이템·대체 팀 NPC 제외와 손상 저장 거부 자동 검증 | 브라우저에서 각 경로의 전체 스토리 분기·전투 후 저장을 끝까지 플레이한 것은 미검증. Vite 청크 경고 |
| 120 | 완료(시제품 범위) | `docs/12-core-day120-review.md`, `docs/MANUAL-TEST-CHECKLIST.md`, `docs/04-data.md`, `README.md`, `docs/PROGRESS.md` | `npm run art:check` 임시 샘플 2개 통과; `npm run test` 181/181 통과; `npm run build` 통과 | Chrome에서 8경로 생성·불러오기(119일차), 필드·전투 일시정지, 일반 전투 승리 XP 25·Lv2·그레이몬 해금, 필드 복귀, IndexedDB XP·도감 발견 저장→새로고침 복원, 브라우저 예외 0건. 기존 조준 좌표와 WebGL 캔버스 직렬화 검사는 실패 후 화면 좌표·캡처 방식으로 바꿔 재검증 통과 | 정식 프롤로그·아트·게임 오디오 없음. 7종 비아구몬 전투 수치 임시, 보스 후반·8경로 전체 스토리·동료 전투불능 실플레이·접근성 실기기 미검증. Vite 청크 경고 |
| 121 | 완료(데이터 계약) | `src/data/dialogues.ts`, `src/data/storyFlags.ts`, `src/data/summerCamp.ts`, `src/data/summerCamp.test.ts`, `docs/13-summer-camp-story.md`, `docs/PROGRESS.md` | 첫 `npm run build` 역할 필터 타입 오류로 실패 후 수정; `npm run test` 184/184 통과; `npm run build` 재실행 통과; `git diff --check` 통과 | 공식 1화 사건 순서와 히카리 캠프 불참 근거를 확인. 8개 파트너 경로의 NPC 중복·대사 치환·가트몬 별도 도입부를 자동 검증. 개발 서버 5174 포트에서 HTTP 200 확인; 5173은 기존 프로세스 점유. 브라우저 프롤로그 플레이는 아직 연결 전이라 미검증 | 프롤로그 퀘스트는 아직 HUD/저장/Phaser 진행에 미연결. 가트몬 경로의 `camp-party-arrived` 발생 경로와 늦은 합류 장면은 후속 이벤트 구현 필요. 임시 대사·Vite 청크 경고 |
| 122 | 완료(맵·임시 리소스 계약) | `public/assets/maps/summer-camp.json`, `public/assets/sprites/camp-tent-temp.svg`, `public/assets/licenses.csv`, `src/game/systems/summerCampMap.test.js`, `docs/14-summer-camp-map.md`, `docs/PROGRESS.md` | 첫 `npm run build`는 Node 내장 모듈을 TS 테스트에서 가져온 타입 오류로 실패; 테스트를 기존 맵 테스트와 같은 JS 형식으로 변경 후 `npm run test` 187/187 통과, `npm run build` 통과, `npm run art:check` 샘플 2개 통과 | Tiled 레이어·NPC 7명·충돌·출입구 플래그·텐트 파일 경로 자동 확인. 개발 서버에서 캠프 JSON 200(application/json), 텐트 SVG 200(image/svg+xml) 확인. Phaser에 미연결이므로 실제 캠프 화면과 이동 조작은 미검증 | 캠프 맵 로드·텐트 렌더·출입구 잠금은 Day 123 연결 대상. 역할별 NPC/적 정식 픽셀 스프라이트 미확보. Vite 청크 경고 |
| 123 | 완료(캠프 이벤트 연결) | `src/domain/summerCampFlow.ts`, `src/domain/summerCampFlow.test.ts`, `src/components/PrologueTracker.tsx`, `src/components/PrologueTracker.test.tsx`, `src/components/GameHost.tsx`, `src/game/scenes/PrototypeScene.ts`, `src/game/scenes/PrototypeScene.test.ts`, `src/game/createGame.ts`, `src/game/gameBridge.ts`, `src/domain/fieldSnapshot.ts`, `src/domain/questCondition.ts`, `src/domain/worldMapView.ts`, `src/domain/worldMapView.test.ts`, `src/data/checkpoints.ts`, `src/data/worldMapRegions.ts`, `docs/13-summer-camp-story.md`, `docs/14-summer-camp-map.md`, `docs/PROGRESS.md` | 첫 테스트·빌드는 Scene 괄호 누락으로 실패, 수정 후 확장된 맵 ID가 퀘스트·월드맵 타입에 빠져 빌드 실패, 수정 후 `npm run test` 191/191·`npm run build` 통과 | 캠프 진입·역할별 NPC 제외·텐트 렌더·대화 순서·출구 잠금/이동을 자동 검증. 가트몬은 기존 필드 위의 집 도입 대화로 분리. 개발 서버 루트·캠프 JSON·텐트 SVG·호스트 모듈 HTTP 200 확인. 실제 브라우저 플레이는 미검증 | 캠프에는 전투가 없어 대화로 처리. 가트몬 집 맵·늦은 합류 장면과 정식 캐릭터 아트 미확보. Vite 청크 경고 |

## 저장 동기화 오류 수정 (Day 110 후)

- 필드에서 난이도를 바꿨을 때 프로필·로컬 스냅샷·IndexedDB 슬롯에 새 난이도를 함께 기록한다. 구형 진행 가져오기에서는 유효한 프로필 스냅샷과 같은 파트너의 최신 진행 데이터를 합친다.
- `npm run test` 169/169 통과, `npm run build` 통과. Chrome에서 보통→어려움 변경→새로고침→슬롯 불러오기 후 어려움 선택과 저장 프로필 `difficulty=hard`를 확인했다. 브라우저 예외 0건.
- 남은 검증: 전투·퀘스트 후 IndexedDB 자동 저장의 장시간 실플레이와 실제 화면의 8개 파트너 전체 경로는 사용자가 체크리스트로 확인해야 한다.

## Day 046~050 주차 검수 (2026-12-02)

- 각 Day에서 `npm run test`와 `npm run build`를 실행했다. 최종 39파일 79/79 통과, 프로덕션 빌드 성공. Day 049 타입 오류와 Day 050 스킬 목록 테스트 실패는 수정 후 재실행했다.
- Chrome 헤드리스에서 첫 승리 보상·Lv2 해금, 다음 전투 F/G 전환과 Q 스킬 변경, 새로고침 후 XP·형태 복원, 보스 진입·1페이즈, 일반 전투 패배·복귀를 확인했다. 브라우저 예외는 없었다.
- 사용자가 직접 조작할 체크리스트는 [Day 050 플레이 검수](MANUAL-TEST-CHECKLIST.md)에 기록했다. 보스 후반 페이즈·승리, 여러 난이도, 실제 모니터의 픽셀 선명도는 직접 검증하지 못했다.

## Day 041~045 주차 검수 (2026-12-02)

- 각 Day에서 테스트와 빌드를 실행했고 최종 73/73 통과, 빌드 성공. 보스 페이즈, 승패, 보상 중복 방지, 도주·필드 복귀를 연결했다.
- Chrome 헤드리스에서 일반 몬스터 승리 보상과 필드 복귀, 도주 복귀를 직접 확인했다. 보스 실화면·패배·새로고침 후 보상 유지는 검증하지 못했다.

## Day 036~040 주차 검수 (2026-12-02)

- Day별 테스트·빌드를 실행해 최종 30파일 69/69 통과, 빌드 성공. 시전·쿨타임, 회피·장애물, 추적, 예고·취소, 적 투사체·피해 경로를 확인했다.
- Chrome 헤드리스에서 Q 시전 완료, SPACE 회피 화면 변화, 붉은 예고 범위, 적 투사체 피격 뒤 PLAYER HP 감소를 확인했다. 정식 연출·모든 난이도 실화면 검증은 남아 있다.

## Day 031~035 주차 검수 (2026-12-01)

- Day마다 테스트·빌드를 실행했고 최종 26파일 65/65 통과, 빌드 성공. 투사체, 무적 시간, HP 수식, 속성 상성, 스킬 로더의 정상·실패 경로를 확인했다.
- Chrome 헤드리스에서 투사체 명중, 무적 시간 전후의 명중 횟수, 속성 상성 적용 후 적 HP 15/30을 확인했다. 스킬 데이터는 로드만 하며 실제 시전은 Day 036에서 검증한다.

## Day 026~030 주차 검수 (2026-12-01)

- 각 Day 테스트·빌드 통과, 최종 21파일 60/60 테스트와 프로덕션 빌드 성공. BattleContext 검증, 아레나 경계, 이동, 조준, 근접 명중의 정상·경계 경로를 확인했다.
- Chrome 헤드리스에서 필드 접촉→Battle Scene, 이동, 포인터 조준, 좌클릭 근접 명중과 HITS 1 표시를 확인했다. 체력·피해·승패·복귀는 후속 Day 범위다.

## Day 021~025 주차 검수 (2026-12-01)

- Day별 테스트·빌드 실행 결과는 위 표에 기록했다. 최종 17파일 55/55 테스트와 TypeScript 포함 빌드가 통과했다. 맵 데이터 계약과 손상 스냅샷·레이어 누락 경로를 확인했다.
- Chrome 헤드리스에서 필드 화면, NPC 상호작용, 이동, Scene 재시작, 키 설정 복원을 확인했다. 물·입자의 프레임별 시각 비교와 몬스터 접촉의 일정한 브라우저 재현은 추가 검증이 필요하다.

## Day 016~020 주차 검수 (2026-12-01)

- 각 Day 뒤 `npm run test`와 `npm run build`를 실행했다. 최종 13파일 48/48 테스트와 빌드가 통과했다. Day 017·018 빌드 실패와 Day 020 테스트 실패는 원인 수정 후 재실행했고 각 행에 기록했다.
- Chrome 헤드리스에서 NPC T키 상호작용, 출입구를 통한 두 번째 맵 진입, 몬스터 접촉 메시지, Scene 재시작, 기존 키 재설정·저장 복원을 확인했다. 몬스터가 실제 전투로 넘어가는 경로는 Day 026 구현 전이다.
- 임시 캐릭터·몬스터는 직접 만든 사각형과 스프라이트다. 프로필 선택과 역할 ID 확정은 Day 102~103 범위다. 두 맵 JSON의 자체 제작 라이선스를 `public/assets/licenses.csv`에 기록했다.

## Day 011~015 주차 검수 (2026-12-01)

- Day 011~015를 각각 순서대로 구현하고 해당 시점마다 `npm run test`와 `npm run build`를 실행했다. 최종 10파일 37/37 테스트와 빌드가 통과했다. 충돌·대각선 정규화·카메라 경계·방향 애니메이션 경로를 검증했다.
- 로컬 Chrome 헤드리스에서 맵·임시 스프라이트를 확인하고, Scene 재시작 뒤 이동, 키 충돌 거부, 키 재지정 및 새로고침 후 설정 복원을 확인했다. Day 014 종료 정리 경로의 브라우저 예외를 발견하고 Day 015에 수정·재검증했다.
- 맵의 끝까지 이동한 카메라 화면과 정식 아트의 픽셀 선명도는 검증하지 않았다. 임시 타일·스프라이트의 라이선스는 `public/assets/licenses.csv`에 기록했다.

## 현행 버전 재실행 점검 (2026-12-01)

- 대상은 `main`의 Day 010 커밋 `31215a9`이다. `npm ci`는 성공했으며 Node.js `v22.11.0`에서 Vitest의 엔진 요구 범위 경고가 표시됐다. `npm run test` 9개 파일 30/30 통과, `npm run build` 통과(기존 Vite 500 kB 초과 청크 경고), `npm run art:check` 임시 샘플 2개 통과.
- 개발 서버 `127.0.0.1:5173`에서 게임 화면을 로컬 Chrome 헤드리스로 실행하고 캡처를 육안 확인했다. 브라우저 자동 조작으로 Phaser 640×360 캔버스와 시제품 재시작, `D`와 왼쪽 방향키 이동, 키 충돌 거부, 재지정한 `L`로 이동, 새로고침 후 난이도와 키 설정 복원을 확인했다. 아트 검수 페이지는 HTTP 200을 확인했다.
- 실제 모니터에서의 배율별 픽셀 선명도와 전체 키 조합은 이번 점검에서 확인하지 않았다. 다음 작업은 Day 011 Tiled 샘플 맵 로딩이다.

## Day 010 상세 기록 (2026-12-01)
- 선행 확인: Day 009 테스트 27/27·빌드 통과 후 `824ca71`로 `main`에 커밋·푸시했다. 해당 GitHub Actions `Verify` 실행은 성공으로 완료됐다.
- 구현·검수: 자체 제작 임시 SVG 지형·탐험가 샘플, 확대·반복·합성 페이지, 검수 스크립트, 라이선스 표를 추가했다. 기존 시제품 그래픽과 정식 콘텐츠는 변경하지 않았다. 세부 판정은 [아트 샘플 검수](07-art-sample-review.md)에 기록했다.
- 자동 검증: `npm run art:check` 2개 파일 통과. `npm run test` 9개 파일 30/30 통과. 크기·픽셀 좌표 실패 사례를 확인했다. `npm run build` 통과(TypeScript 검사 포함), 기존 Vite 500 kB 초과 청크 경고 출력.
- 수동 검증: 로컬 Chromium 헤드리스에서 검수 페이지를 1280×950으로 캡처하고 직접 확인했다. 픽셀 경계·투명 배경·캐릭터 대비는 임시 용도에 충분하다. 3×3 잔디 타일 반복은 무늬가 눈에 띄며 정식 타일로 승인하지 않았다. 개발 서버 루트·검수 페이지·SVG 2개 경로가 모두 HTTP 200이었다. 실제 Phaser 화면·모니터 배율별 시각 검증은 수행하지 못했다.
- 다음 Day: [Day 011](days/day-011.md) Tiled 샘플 맵 로딩. 사용자 확인 전 진행하지 않는다.

## Day 009 상세 기록 (2026-12-01)
- 선행 확인: Day 008 테스트 27/27 및 빌드 통과 후 `e7a01ed`로 `main`에 커밋·푸시했다.
- 기준: Node.js 22와 잠금 파일 기반 설치, Vitest 전부 통과, TypeScript `strict` 검사 포함 Vite 프로덕션 빌드 성공을 필수 게이트로 정했다. 로컬 `npm run verify`와 `main` 대상 GitHub Actions가 같은 명령을 실행한다. 500 kB 청크 경고는 현재 실패 게이트가 아니며 기록한다.
- 검증: `npm ci --no-audit --no-fund` 통과. `npm run verify`가 `npm run test` 8개 파일 27/27 통과와 `npm run build` 통과를 순서대로 실행했다. `npm run test -- src/__no_such_test__.test.ts`는 테스트 0개로 종료 코드 1, `npm run build -- --config __missing_vite_config__.ts`는 설정 파일 불명으로 종료 코드 1이었다. 개발 서버 `127.0.0.1:5173` 준비 및 HTTP 200 확인.
- 남은 문제: 새 GitHub Actions 워크플로의 실제 원격 결과는 아직 확인할 수 없다. 기존 브라우저 화면 조작 및 디스플레이 배율별 시각 검증이 남아 있다. Vite의 500 kB 초과 청크 경고가 출력된다.
- 다음 Day: [Day 010](days/day-010.md) 아트 기준 샘플 검수. 사용자 확인 전 진행하지 않는다.

## Day 010 HUD 쿨다운 보완 (2026-12-08)
- 구현: 전투 HUD 브리지에 각 스킬의 기준 쿨다운을 함께 전달해 아이콘 어둡기 오버레이가 잔여 비율에 맞춰 줄어들게 했다. 완료 시 가림막이 사라지며 기존 숫자 타이머를 유지한다.
- 검증: `npm run test` 105개 파일·224개 테스트 통과. `npm run build` 통과(TypeScript 포함), Vite 번들 500 kB 경고는 남는다. 화면 자동화에서 일반 전투 진입/쿨다운/종료와 640×360 HUD 캡처를 확인했다. 보스 미리보기는 지원 회복 표시를 기다리는 단계에서 8초 시간 초과로 스크립트가 실패했다.
- 수동 검수: 사용자가 직접 조작하는 게임 화면 검수는 미완료다. HUD 오버레이 진행 및 640×360 가독성을 사용자 확인 대기로 둔다. Day 04~09의 선행 수동/그래픽 검수 잔여도 유지한다.
- 상태: 부분 완료. Day 11은 시작하지 않는다.

## Day 008 상세 기록 (2026-12-01)
- 선행 확인: Day 007 테스트 24/24 및 빌드 통과 후 `021c644`로 `main`에 커밋·푸시했다.
- 구현: Phaser 논리 캔버스 640×360을 유지하고, 표시 영역에 들어갈 때 최대 정수 zoom을 사용한다. 더 작은 화면에서는 잘림 방지를 위해 축소한다. 호스트가 표시 영역 크기 변경을 관찰하고 게임 종료 시 관찰을 해제한다. 기존 `pixelArt`·`roundPixels`와 CSS 픽셀 렌더링 속성을 유지한다.
- 검증: `npm run test` 8개 파일 27/27 통과. 정수·축소·비정상 크기, Phaser 부팅 전 알림·크기 변경·정리 후 알림을 확인했다. `npm run build` 통과(TypeScript 검사 포함). 개발 서버 `127.0.0.1:5173` 준비 및 HTTP 200 확인. 실제 브라우저에서 확대·축소·운영체제 디스플레이 배율별 픽셀 번짐은 확인하지 못했다.
- 남은 문제: 실제 화면에서 픽셀 선명도 확인이 필요하다. Vite 500 kB 초과 청크 경고는 계속 출력된다. 정식 에셋은 아직 없고 시제품 그래픽만 있다.
- 다음 Day: [Day 009](days/day-009.md) 테스트 및 빌드 기준 확정. 사용자 확인 전 진행하지 않는다.

## Day 007 상세 기록 (2026-12-01)
- 선행 확인: Day 006 테스트 15/15 및 빌드 통과 후 `9575da8`로 `main`에 커밋·푸시했다.
- 구현: 버전 1 설정 레코드에 난이도와 키 바인딩을 저장한다. 로드 시 ID·슬롯·장치·키·충돌을 검증하고, 버전 0 난이도 전용 레코드를 기본 키와 결합해 버전 1로 변환한다. 잘못된 데이터는 읽을 때 덮어쓰지 않고 기본값을 사용한다. 저장소 읽기·쓰기 실패는 화면 메시지로 알리며 현재 탭의 설정 변경은 유지한다.
- 검증: `npm run test` 7개 파일 24/24 통과. `npm run build` 통과(TypeScript 검사 포함). 개발 서버 `127.0.0.1:5173` 준비 및 HTTP 200 확인. 브라우저 자동화 호스트가 접근 불가 상태였고 Chrome 창에서 사용자 입력이 감지되어 화면 상호작용을 멈췄다. 실제 Chrome의 설정 선택·새로고침 복원은 직접 확인하지 못했다.
- 남은 문제: 브라우저 통합 검증과 Vite 500 kB 초과 청크 경고. 설정은 현재 브라우저의 `localStorage`에만 보존된다. 게임 진행 저장은 구현하지 않았다.
- 다음 Day: [Day 008](days/day-008.md) 픽셀 렌더링 해상도 검증. 사용자 확인 전 진행하지 않는다.

## Day 006 상세 기록 (2026-12-01)
- 선행 확인: Day 005 테스트 10/10 및 빌드 통과 상태를 확인하고 `a2449cc`로 `main`에 커밋·푸시했다.
- 구현: 키보드 키 목록과 액션별 현재 바인딩을 분리했다. 동일 입력 맥락에서 키 충돌을 거절하고, 맥락이 다른 액션의 재사용은 허용한다. React 설정 컴포넌트의 변경을 브리지 명령으로 Phaser에 전달한다. 실행 중 교체한 이동 키는 Scene 재시작 후에도 유지하고, 키 등록은 Scene 종료 시 해제한다. 저장·복원은 아직 구현하지 않았다.
- 검증: `npm run test` 5개 파일 15/15 통과. 첫 `npm run build`는 바인딩 맵 타입 캐스팅과 중복 import 오류로 실패했고 수정 후 재실행은 통과했다. 개발 서버 `127.0.0.1:5173` 준비 및 HTTP 200 확인. 실제 브라우저에서 키 선택, 충돌 표시, 이동 변경은 직접 확인하지 못했다.
- 남은 문제: 브라우저 상호작용 통합 검증이 남아 있다. Vite의 500 kB 초과 청크 경고가 계속 출력된다. 설정은 새로고침 후 유지되지 않으며 Day 007에서 다룬다.
- 다음 Day: [Day 007](days/day-007.md) 설정 저장 및 복원. 사용자 확인 전 진행하지 않는다.

## Day 005 상세 기록 (2026-12-01)
- 선행 확인: Day 004 테스트 8/8·빌드 통과, 원격 `main` 반영 완료. 브라우저 통합 검증은 미검증으로 남아 있다.
- 구현: 순수 TS `inputActions`에 월드·전투·메뉴 액션 ID, 사용 맥락, 키보드·포인터 기본 바인딩을 정의했다. 이동은 월드와 전투에서 같은 4개 ID를 공유하고 WASD·방향키를 대체 입력으로 사용한다. Phaser `movementInput` 어댑터가 기본 키를 등록·판독하며 시제품 Scene은 이동 액션만 소비한다. 달리기·상호작용·조준·공격·스킬·진화·회피·메뉴 액션은 계약만 정의했다. 저장 데이터와 새 에셋은 없다.
- 검증: `npm run test` 4파일 10/10 통과. 액션 맥락·바인딩, 포인터 조준·공격 기본값, WASD·방향키 이동, 반대 방향 동시 입력 상쇄, Scene 종료·재시작 회귀를 확인했다. `npm run build` 성공(TypeScript 검사 포함). 기존 Vite 500 kB 청크 크기 경고가 남는다.
- 실행·수동 검증: `npm run dev -- --host 127.0.0.1` 준비 완료 및 루트 HTTP 200 확인. 브라우저 자동화 호스트가 `The browser access host is unavailable`을 반환해 실제 화면에서 WASD·방향키 이동은 확인하지 못했다. 시제품의 사각형·타일은 개발용 임시 그래픽이다.
- 남은 문제: 브라우저 통합 동작은 미검증. 키 재설정·중복 검사·설정 저장·비이동 액션 실행은 아직 구현 전이며 각각 후속 Day 범위다.
- 다음 Day: [Day 006](days/day-006.md) 키 재설정 및 중복 검사. 사용자 확인 후 진행.

## Day 004 상세 기록 (2026-12-01)
- 선행 확인: Day 003은 테스트 6/6·빌드 통과 상태로 `a226077`을 `main`에 push했다. 브라우저 통합 검증은 계속 미검증이다.
- 구현: `GameHost` 컴포넌트가 Phaser 부모 요소와 게임 인스턴스를 소유하고 Scene 상태·개발용 재시작 버튼을 표시한다. React `StrictMode`의 즉시 정리 경로에서는 예약된 게임 생성을 취소한다. 순수 TS `GameBridge`가 `Prototype` Scene의 시작·종료 이벤트와 재시작 명령을 전달하며, 호스트와 Scene이 각자 구독을 정리한다. 프레임마다 Zustand를 갱신하지 않는다. 콘텐츠 ID·저장 데이터·에셋은 추가하지 않았다.
- 자동 검증: `npm run test` 3파일 8/8 통과. 브리지 전달·구독 해제·폐기 후 무시, Scene 시작·종료·재시작 명령과 이전 이동 회귀를 확인했다. `npm run build` 성공(TypeScript 검사 포함). JS 청크 1,714.37 kB로 기존 Vite 크기 경고가 출력됐다.
- 수동·실행 검증: `npm run dev -- --host 127.0.0.1` 준비 완료. 루트와 `src/components/GameHost.tsx` 응답이 각각 HTTP 200이었다. 브라우저 자동화 호스트가 `The browser access host is unavailable`을 반환해 화면 렌더링, 재시작 버튼, `StrictMode` 실제 마운트·언마운트는 직접 검증하지 못했다. 기존 사각형·타일은 개발용 임시 그래픽이다.
- 남은 문제: 실제 브라우저 통합 검증과 Vite 청크 크기 경고. 전투·퀘스트·저장 메시지, 입력 액션 및 키 재설정은 후속 Day 범위다.
- 다음 Day: [Day 005](days/day-005.md) 입력 액션 정의. 사용자 확인 후 진행.

## Day 003 상세 기록 (2026-12-01)
- 선행 확인: Day 002 테스트·빌드는 통과했고 브라우저 화면 검증만 미검증으로 남아 있었다.
- 구현: `PrototypeScene`이 생성마다 임시 맵·캐릭터·이동 키를 새로 연결한다. `SHUTDOWN` 또는 `DESTROY`에서 Scene 필드 참조와 자체 수명주기 리스너를 해제한다. 화면 객체와 키 객체의 파괴는 Phaser 기본 DisplayList·KeyboardPlugin에 맡긴다. 종료 뒤 `update` 또는 키보드 부재 시 이동을 건너뛴다. 기존 화면과 이동 규칙은 유지했다.
- 유지보수 기준: 사용자의 지시에 따라 재사용 React UI는 별도 컴포넌트, Phaser 공통 동작은 게임 시스템으로 분리한다는 원칙을 `AGENTS.md`에 추가했다. 이번 Day에는 재사용 UI가 없어 새 컴포넌트는 만들지 않았다.
- 검증: 첫 실행에서 테스트용 Phaser 모형의 `keys` 필드가 Scene의 private 필드와 충돌해 `npm run test` 1/6 실패, `npm run build` 타입 검사 실패. 모형 필드를 `addedKeys`로 고친 뒤 `npm run test` 6/6 통과, `npm run build` 통과. 테스트는 이동→종료 후 정지→재시작 후 새 객체 이동, 키보드 부재 및 직접 파괴 경로를 검증한다. 새 콘텐츠 ID는 없다.
- 실행·수동 검증: `npm run dev -- --host 127.0.0.1` 준비 완료, HTTP 200 응답 확인. 브라우저 자동화 호스트가 `The browser access host is unavailable`을 반환해 실제 Phaser 화면과 Scene 재시작·WASD 이동은 확인하지 못했다. 새 에셋은 없으며 화면의 사각형·타일은 개발용 임시 그래픽이다.
- 남은 문제: 실제 브라우저 통합 동작은 미검증. Vite의 500 kB 청크 크기 경고가 남는다. React 게임 호스트·이벤트 브리지, 입력 액션·키 재설정은 후속 Day 범위다.
- 다음 Day: [Day 004](days/day-004.md) React 게임 호스트 및 이벤트 브리지. 사용자 확인 후 진행.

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
