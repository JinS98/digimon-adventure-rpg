# 아키텍처
src/domain: 전투 수식, 성장, 퀘스트 조건, 난이도와 캐릭터 역할 해석의 순수 함수. src/game/scenes: Boot, World, Battle, Evolution, Result. src/game/systems: 입력, 이동, AI, 충돌, 연출. src/state: React 메뉴/HUD 상태. src/data: ID 기반 콘텐츠. src/storage: IndexedDB 어댑터. public/assets: 승인된 리소스. 프레임마다 Zustand를 갱신하지 않는다.
World → BattleContext 생성(맵 ID, 위치, 방향, encounter ID, 적 목록, 난이도 스냅샷) → World pause → Battle → BattleResult 생성 → 보상 트랜잭션 1회 적용 → World resume. 패배는 체크포인트 복귀. 도주는 보상 없음 및 재접촉 유예. Scene 종료 시 이벤트/타이머 해제.
게임 시간은 delta 기반, 일시정지 시 시뮬레이션 정지. 입력 포커스 및 창 이탈 처리. 저장은 안전한 필드 상태에서만, 버전/검증/백업 지원. Electron은 웹 빌드 안정화 이후 도입.

## 캐릭터 역할 해석 경계 (설계, 미구현)
새 게임 확정 시 고유 플레이어 ID, 입력 이름, 파트너 ID, 대체 인물 ID, 스토리 역할 ID, 문장 ID, 난이도를 묶은 프로필을 생성한다. 이름은 표시 데이터이며 식별자나 참조 키로 사용하지 않는다. `src/domain`의 CharacterResolver에 해당하는 순수 규칙이 파트너→역할 대응과 활성 동료 7팀을 한 번 결정한다. 필드 NPC, 대화, 퀘스트, 컷신, 초상화, 합류·이탈, 공동 전투, 진화, 일지와 엔딩은 같은 결과를 참조한다. 선택한 파트너는 플레이어 소유이며 동료 팀으로 다시 생성하지 않는다. 적·야생 개체는 별개다.
스토리는 공통 이벤트와 역할·플래그 조건으로 구성하고 참여자, 관계, 대화 참조를 해석한다. 이름 문자열 치환이나 개별 퀘스트의 파트너별 조건문 복제를 피한다. 원작 인물 관계가 달라지는 장면은 역할별 관계 데이터와 별도 문맥으로 해결한다. Phaser는 해석된 장면을 렌더링하고 React는 메뉴/HUD를 표시한다. 저장 시 프로필과 분기 플래그를 버전이 있는 순수 데이터로 보존·검증·마이그레이션한다.

## 현재 스타터 타입 경계 (Day 002)
난이도 ID의 단일 정의는 `src/domain/difficulty.ts`의 `difficultyProfiles`이며, React `<select>`가 주는 문자열은 `isDifficulty`로 검증한 뒤 Zustand 설정 상태에 전달한다. UI가 임의 문자열을 `Difficulty`로 단언하지 않는다. 현재 설정은 메모리에만 있고 저장·복원은 Day 007 범위다.
React의 게임 호스트는 `HTMLElement`를 `createGame`에 전달하고 `Phaser.Game` 인스턴스를 받아 정리한다. Phaser 시제품 Scene은 필요한 이동 키만 명시적으로 등록하고 키보드 입력 객체가 없으면 이동 갱신을 건너뛴다. Scene 수명주기는 아래 Day 003 계약을 따르고, 입력 액션/키 재설정은 Day 005~006에서 다룬다. 지금은 저장 프로필·캐릭터 ID·콘텐츠 로더가 없으므로 해당 경계는 위 설계 계약이며 구현 완료로 보지 않는다.

## 시제품 Scene 수명주기 (Day 003)
`PrototypeScene.create`는 시작할 때마다 화면 객체와 이동 키 참조를 새로 연결하고, Scene의 `SHUTDOWN` 또는 `DESTROY`가 발생하면 소유한 필드 참조와 수명주기 리스너를 해제한다. 화면 객체와 키 객체의 실제 파괴는 Phaser의 DisplayList·KeyboardPlugin에 맡긴다. 종료 후 `update`가 호출되거나 키보드 입력이 없는 경우에는 이동을 수행하지 않는다. 재시작하면 새 화면 객체와 이동 키를 연결한다. React의 게임 호스트와 Scene 사이 이벤트 브리지는 Day 004 범위다.

## React 호스트와 이벤트 브리지 (Day 004)
`GameHost`가 Phaser 부모 요소, 게임 인스턴스의 생성·파괴, 시제품 상태 표시를 소유한다. React `StrictMode`의 첫 effect가 즉시 정리될 수 있으므로 게임 생성은 마이크로태스크로 예약하고 정리된 effect에서는 생성하지 않는다. `GameBridge`는 단일 시제품 Scene ID와 구분된 이벤트(`scene-ready`, `scene-stopped`)·명령(`restart-scene`)을 타입으로 정의한다. Scene은 생성 시 명령을 구독하고 종료·파괴 시 해제한다. 호스트는 구독을 해제하고 브리지를 폐기한 뒤 게임을 파괴한다. 브리지 폐기 후 메시지는 전달되지 않는다.
React 상태는 Scene 시작·종료 같은 경계 이벤트에서만 변경하며 프레임 위치를 Zustand에 전달하지 않는다. 현재 재시작 버튼은 브리지 왕복을 확인하기 위한 개발용 제어다. 전투·퀘스트·저장 이벤트와 일반화된 메시지 계약은 해당 Day에서 추가한다.

## 입력 액션 계약 (Day 005)
`src/domain/inputActions.ts`가 조작 의미를 안정적인 액션 ID로 정의한다. 각 액션에는 사용 맥락(`world`, `battle`, `menu`)과 키보드·포인터 기본 바인딩이 있다. 월드와 전투 이동은 같은 `moveUp`·`moveDown`·`moveLeft`·`moveRight` ID를 공유하며, WASD와 방향키를 기본 대체 입력으로 둔다. `aim`은 포인터 위치 입력이고 공격은 좌·우 버튼이다. `src/game/systems/movementInput.ts`가 Phaser 키 코드를 해석하여 시제품 Scene에 이동 액션의 눌림 상태만 전달한다. Scene은 구체적인 키 이름을 알 필요가 없다.
이번 Day의 나머지 액션은 계약과 기본값만 정의했다. 커스텀 바인딩, 중복 검사, 저장, 입력 포커스 정책은 후속 Day에서 다룬다. 해당 기능을 구현할 때 액션 ID와 바인딩 데이터를 분리한 채 프로필 버전을 유지한다.

## 키 재설정과 충돌 검사 (Day 006)
`src/domain/keyBindings.ts`가 액션 ID별 현재 바인딩을 기본 정의에서 복사하고 변경 결과를 새 객체로 반환한다. 키보드 키 목록, 슬롯 유효성, 사용 맥락의 교집합을 기준으로 중복을 검사한다. 동일 액션의 보조 키 중복도 거절하며 맥락이 분리된 액션은 같은 키를 쓸 수 있다. React `KeyBindings`는 설정 UI와 오류 표시를 맡고 Zustand는 세션의 현재 바인딩을 보관한다. `GameBridge`의 `set-bindings` 명령이 Phaser로 변경을 전달하며, Scene은 이동 입력 키를 교체하고 종료 시 해당 등록을 해제한다. Scene 시작 시 최신 설정을 다시 전달한다. 저장과 복원은 Day 007에서 구현한다.

## 설정 저장 및 복원 (Day 007)
`src/domain/settingsData.ts`가 난이도와 액션 ID별 바인딩을 버전 1 순수 데이터로 인코딩·검증한다. `keyBindings`의 런타임 검증은 모든 액션·슬롯·장치·키와 사용 맥락 내 중복을 확인한다. 버전 0의 난이도 전용 레코드는 기본 바인딩을 추가해 버전 1로 마이그레이션한다. 알 수 없는 버전과 손상 데이터는 기본값으로 돌아가며 읽기 과정에서 원본을 덮어쓰지 않는다. `src/storage/settingsStorage.ts`는 브라우저 `localStorage` 읽기·쓰기 실패를 결과 상태로 변환한다. Zustand 설정 스토어는 시작할 때 복원하고 변경 직후 저장한다. React 상태 컴포넌트는 저장·복원·오류 상태를 알린다. 이 데이터는 설정 전용이며 게임 진행 저장 스키마 및 IndexedDB 어댑터와 구분한다.

## 픽셀 렌더링 해상도 (Day 008)
`src/game/systems/pixelScale.ts`가 표시 영역과 640×360 논리 해상도에서 최대 정수 배율을 계산한다. 더 작은 영역은 잘림을 막기 위해 축소 배율을 사용한다. Phaser 캔버스의 논리 크기는 고정하고 `NONE` 모드의 zoom으로 표시 크기만 조정한다. `pixelArt`, `roundPixels`, CSS `image-rendering: pixelated`가 픽셀 보간과 좌표 처리를 제어한다. `ResizeObserver`는 컨테이너 크기 변경 시 zoom을 갱신하고 호스트 정리 시 해제된다. 정식 픽셀 에셋과 모니터 배율별 시각 검수는 후속 작업에 남아 있다.
