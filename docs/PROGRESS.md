# 진행 기록
현재: Day 086 동료 타겟 선정 완료. 다음 작업은 Day 087. 직접 플레이 체크리스트는 `docs/MANUAL-TEST-CHECKLIST.md`.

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
