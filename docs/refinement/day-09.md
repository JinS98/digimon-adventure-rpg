# Refinement Day 09 — 전투 전용 맵

선행: Day 04~08. 수정 후보: `src/domain/arena.ts`, `BattleScene.ts`, `public/assets/maps/` 또는 전투 타일 아틀라스, `licenses.csv`.

- 구현 범위: 필드 접촉 시 별도 숲 아레나로 전환하고 장애물/경계/스폰을 데이터화한다. 전투 후 필드 스냅샷 복귀를 유지한다.
- 그래픽 요구: 640×360 숲 아레나, 바닥·깊이 오브젝트·장애물·그림자, 플레이어/적 대비. 단색 아레나를 일반 모드에서 제거.
- 수동 플레이: 접촉→전환→이동/장애물/카메라→승리/도주/패배→원위치 복귀, 재접촉 유예 확인.
- 완료 조건: 실제 전투 배경이 렌더되고 이동/충돌/복귀 규칙이 유지됨. 테스트/빌드·화면 검수 통과.

## 구현·검수 기록 (2026-12-04)

상태: **완료(전용 숲 아레나 범위)**. 선행 Day 04~08의 캐릭터 동작·에셋 권리·필드 그래픽 미완료는 유지한다. 기존 전투 Context의 `sample-arena` ID는 저장·전투 계약을 깨지 않도록 유지했다.

- Day 05 파일섬 숲 배경을 색감·픽셀 밀도 참고로 삼아 **새로운** 열대 숲 전투장과 투명 전경 수풀을 `imagegen`으로 제작했다. 기존 숲 그림의 연못·길·바위 배치를 복사하지 않고 열린 흙 빈터와 상·하 바위 두 개로 장면을 구성했다. 원본 두 장, 640×360 최근접 크기 정렬본 두 장, 재생성 스크립트를 보관하고 `public/assets/licenses.csv`에 출처를 기록했다. 원작 화면이나 게임 에셋은 사용하지 않았다.
- `sampleArena`에 배경·전경 파일, 640×360 화면, 이동 가능한 빈터 경계, 두 바위의 충돌 상자, 플레이어·적·동료 스폰을 모았다. 배경 그림의 바위와 충돌 좌표를 맞추고 중앙 전투 통로를 비워 뒀다. `BattleScene`은 단색 바닥·사각 바위 표시를 제거하고 숲 배경을 뒤에, 투명 수풀을 캐릭터 앞에 그린다. 카메라를 아레나 크기에 고정했다. 전투 수식, 적 AI, 필드 스냅샷·재접촉 유예 규칙과 저장 스키마는 유지했다.

### 검증과 화면 증거

- `npm run test`: 97파일 200/200 통과. `npm run build`: 통과(1,839.80 kB JS 청크 경고). `npm run art:forest-battle-check`: 640×360 불투명 배경·중앙의 두 바위·빈 스폰 지점·투명 전경 중앙·권리 기록 확인.
- `node scripts/refinement-day09-screen.mjs`: Chrome 1280×720에서 새 게임→캠프→기본 필드→**Day 05 숲**→가즈몬 접촉→숲 아레나 진입을 실제 입력했다. 바위 왼쪽 접근 차단, 열린 중앙 통로, 전경 수풀과 가장자리, 카메라 고정, 도주·승리·패배 뒤 숲 복귀, 도주 직후 0.5초 재접촉 유예를 확인했다. 결과 화면에서 승리·패배를 각각 확인했고 페이지 예외는 0건이었다.
- 캡처: [접촉 전 실제 숲](evidence/day-09-forest-contact-before.png), [전투장 진입](evidence/day-09-arena-entry.png), [바위 충돌](evidence/day-09-arena-rock-collision.png), [중앙 통로](evidence/day-09-arena-open-lane.png), [가장자리 수풀](evidence/day-09-arena-forest-edge.png), [도주 복귀](evidence/day-09-return-after-flee.png), [승리](evidence/day-09-arena-victory.png), [승리 복귀](evidence/day-09-return-after-victory.png), [패배](evidence/day-09-arena-defeat.png), [패배 복귀](evidence/day-09-return-after-defeat.png).

### 남은 문제

- 전투 HUD는 기존 임시 텍스트와 React 패널이 겹쳐 보인다. 스킬·게이지·쿨타임의 시각적 정리는 Day 10 범위다. 디지몬의 정지 자세, 공격·피격 효과, 서로 겹치는 실루엣은 Day 07~08/11의 미완료 항목이다.
- 전투장 바깥 수풀은 정적 전경이며 숲 필드 전체의 동적 수관 가림이나 보스 전용 아레나를 뜻하지 않는다. 다른 해상도·모바일 화면의 시각 검수는 Day 18에서 진행한다.
