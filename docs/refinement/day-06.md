# Refinement Day 06 — 아구몬과 그레이몬 그래픽

상태: **부분 완료 / 인간 그래픽·동작·권리 확인 대기**. 사람 플레이어와 뒤따르는 아구몬을 캠프·Day 05 숲에서, 아구몬/그레이몬을 전투에서 확인했다. 그레이몬 뒤쪽 시안은 추가했으나 사용자 직접 플레이·시각 승인은 받지 않았다. 최초에 만든 추상적 파충류 도트는 사용자 피드백을 받고 버렸으며 최종 커밋에는 포함하지 않았다. Day 04 환경 타일 품질과 Day 05 숲 전경 검수도 미완료다.

선행: Day 04 규격. 수정 후보: `public/assets/sprites/`, `licenses.csv`, `PrototypeScene.ts`, `BattleScene.ts`, 스프라이트 로더/메타데이터.

- 구현 범위: 아구몬 필드·전투와 그레이몬 전투의 정식 스프라이트를 로딩하고 현재 도형/탐험가 대체 표현을 제거한다. 형태별 발 피벗·충돌체를 그림과 분리한다.
- 그래픽 요구: [ART-REQUESTS.md](ART-REQUESTS.md) 성장기 64×64, 성숙기 96×96, 4방향, 투명 알파, 권리 기록. 이 일차는 최소 대기/방향 시트를 인수하며 애니메이션 동작은 Day 07.
- 수동 플레이: 필드 아구몬과 전투 아구몬/그레이몬의 크기·깊이·그림자·피벗을 640×360에서 확인.
- 완료 조건: 세 위치에서 실제 픽셀 스프라이트 표시, 검은/흰 배경 알파 오류 없음, 라이선스와 테스트/빌드/캡처 완료.

## 그림 출처와 사용 범위 (2026-12-03)

[Digimon Pixels의 Adventure 중형 갤러리](https://thejeneral.wixsite.com/dgmnpixels/adv-ms)는 갤러리의 팬 제작 픽셀을 웹사이트·프로젝트 등에 사용할 수 있다고 밝히고 제작자 표기와 링크를 요청한다. 원작 캐릭터의 권리는 별도임을 같은 페이지에 명시한다. 원본 GIF의 첫 프레임을 투명 PNG로 변환해 보관했다. 상업적·공식 라이선스를 확보했다는 뜻은 아니다.

| 게임 슬롯 | 픽셀 그림 제작자 | 원본 |
|---|---|---|
| 아구몬 정면 | Talia | [Agumon3.gif](https://static.wixstatic.com/media/4f6f87_0e387a4e958c4608870ba19cf0eecc6d~mv2.gif) |
| 아구몬 측면 | Fenrir | [agugif.gif](https://static.wixstatic.com/media/4f6f87_f8c42c044876432795c1437378a264a7~mv2.gif) |
| 그레이몬 3/4 정면 | Koji | [greymon.gif](https://static.wixstatic.com/media/4f6f87_f9ebc5fe623b4b4ebe42e1680be6a75d~mv2.gif) |
| 그레이몬 측면 | Fenrir | [greygif.gif](https://static.wixstatic.com/media/4f6f87_5746da90996442698153e9e6dbb82603~mv2.gif) |

[1999년판 도에이 아구몬 소개](https://www.toei-anim.co.jp/tv/dejimon/chara/agumon.html)의 두 발로 걷는 파충류형 외형과 [그레이몬 소개](https://www.toei-anim.co.jp/tv/dejimon/chara/gureimon.html)의 머리 갑각을 비교 기준으로 사용했다. 공식 그림·게임 스프라이트를 추출하지 않았다.

## 적용·검증

- `scripts/generate-partner-sprites.mjs`가 출처가 기록된 PNG 네 개를 64×64 아구몬·96×96 그레이몬 시트에 맞춰 최근접 화소로 정렬한다. 아래쪽은 정면/3/4, 좌우는 측면과 반전이다. **위쪽은 별도 뒷모습이 없어 측면을 임시로 표시한다.** `src/data/partnerSprites.ts`가 이 제한과 발 피벗·별도 24×28 전투 판정을 기록한다.
- 첫 적용에서는 필드의 조작 가능한 인간 탐험가를 아구몬 이미지로 잘못 대체했다. 사용자 지적 후 사람 `explorer-temp`를 조작 주체로 복구하고 아구몬을 별도 필드 이미지로 만들어 사람을 뒤따르게 했다. 전투는 기존 판정 사각형을 숨기고 디지몬 그림만 따로 좌표·조준 방향·그레이몬 진화에 맞춰 갱신한다. 다른 파트너와 인간 플레이어의 필드 그림은 그대로 임시 상태다. 정식 애니메이션 동작은 Day 07 범위다.
- `public/assets/licenses.csv`에 원본 PNG 네 개와 합성 시트 두 개의 작가·출처·프로젝트 사용 안내·원작 권리 분리를 기록했다. 최초 자체 생성 도형 시트와 그 제작 코드는 교체했으며 커밋 대상에서 제외했다.
- `npm run test` 96파일 194/194, `npm run build` 통과(JS 1,835.71 kB 청크 경고), `npm run art:partner-check`가 셀·이진 알파·피벗·출처 기록을 확인했다. `scripts/refinement-day06-screen.mjs`는 독립 Chrome에서 640×360 논리 화면을 1280×720 창으로 실행했다. 캠프 정면/오른쪽, 첫 전투 아구몬, 승리 후 재전투의 그레이몬 진화와 에너지 60/100을 직접 조작·캡처했고 페이지 예외는 0건이었다. 화면 증거는 `evidence/day-06-*.png` 다섯 장이다.
- 최초 단위 테스트는 필드 방향 갱신 순서 오류로 1개 실패했고 수정 후 전체 통과했다. 화면 검수는 처음에 출구 좌표를 벗어나 타임아웃이 났고 경로를 바로잡았다. 재전투 진입도 한 차례 불안정해 재접근 검사를 넣었다. 사용자 피드백 후 기존 이미지와 제작 스크립트를 교체하고 전체 검증을 재실행했다.

## 남은 문제

위쪽 실제 뒷모습, 상태별 움직임, 두 작가의 화풍 차이, 실제 흑/백 배경 합성 시각 검수는 남았다. PNG 알파는 이진으로 확인했고 게임의 숲색·어두운 전투 배경에서만 시각 확인했다. 팬 픽셀 사용 안내와 원작 캐릭터의 별도 권리 사이의 허가 범위도 확인이 필요하다. 정식 Day 06 완료로 표시하지 않으며 Day 07의 완성 애니메이션 인수는 이 자산 문제가 해결된 후에 판단한다.

## 사용자 지적 후 필드 교정 (2026-12-03)

- 원인: Day 05의 고화질 숲 배경은 `sample-grove`에서만 렌더되는데, 앞선 Day 06 필드 증거는 `summer-camp`와 `sample-field`에서 찍었다. 그 화면을 숲 그래픽의 검수 결과처럼 제시한 것은 잘못이었다. 또한 조작 가능한 인간을 아구몬으로 바꾸어 원래의 사람+파트너 동행 구도를 깨뜨렸다.
- 수정: Phaser의 조작 캐릭터와 카메라 추적 대상을 인간으로 되돌리고, 아구몬을 독립 필드 개체로 생성했다. 이동 중 방향·발 깊이·그림자를 갱신하고 기존 동료 추적 시스템에 파트너 속도를 전달한다. 기존 동료는 아구몬 뒤를 따른다. 맵/전투 규칙·저장 스키마는 바꾸지 않았다.
- 재검수: `scripts/refinement-day06-field-review.mjs`로 새 게임→캠프→필드→**Day 05 숲 진입**→숲길 이동을 Chrome 1280×720에서 조작하고 `evidence/day-06-human-partner-*.png` 세 장을 캡처했다. `scripts/refinement-day06-screen.mjs`의 캠프·필드·전투·진화 회귀도 재실행해 두 스크립트 모두 페이지 예외 0건이었다. 사람과 아구몬이 별도 개체로 보이고 숲 배경은 실제 숲에서 확인했다. `npm run test` 96파일 195/195, `npm run build`, `npm run art:partner-check`가 통과했다.
- 남은 문제: 인간 `explorer-temp`는 매우 작은 임시 도트이며 아구몬과 크기·화풍이 맞지 않는다. 캠프·기본 필드 타일과 보라색 NPC 사각형도 품질 미달이다. 다른 7파트너에는 동행 그림이 아직 없다. 숲의 앞쪽 수관 가림·건물·기술 이펙트는 별도 미완료 범위다. 목표와 공식/게임 참고 자료는 [프로젝트 제작 기준](PROJECT-VISION.md)에 고정했다.

## 2026-12-08 보완 — 그레이몬 네 방향 시트

- `image_gen`으로 프로젝트용 4방향 그레이몬 시안을 만들었다. 원본은 [greymon-adventure-ai-v1.png](../../public/assets/sprites/source/greymon-adventure-ai-v1.png), 런타임 시트는 [greymon-adventure-views-v1.png](../../public/assets/sprites/greymon-adventure-views-v1.png)이며 96×96 셀 네 장(정면·후면·좌측면·우측면)이다. 기존 아구몬 시트는 스타일 참고, 이전 그레이몬 시트는 캐릭터 식별 참고로만 사용했다. 프레임·피벗·불투명 알파 정리는 `scripts/generate-day06-greymon.mjs`가 재생성한다. 처음에는 생성 원본의 검은 매트가 게임에 보였고, 생성기에서 외부 검은 매트를 제거한 뒤 화면으로 다시 확인했다.
- `partnerSpriteSheets.greymon`을 새 시트로 연결하고 옛 팬 픽셀 시트는 보관 자산이라고 라이선스 표기에 수정했다. 원본 생성물과 파생 시트의 제작/도구/참조 범위를 `public/assets/licenses.csv`에 기록했다. 디지몬 캐릭터 IP의 별도 사용 권한은 확보한 것으로 보지 않는다.
- `npm run art:day06-greymon-generate`, `npm run art:partner-check`, `node scripts/refinement-day06-screen.mjs` 통과. Chrome 검수는 캠프→첫 필드→숲→순찰 적 전투까지 재현한 후 그레이몬 시트를 전투에 직접 적용해 `partner-greymon-adventure` 텍스처와 투명 배경을 캡처했다. 테스트 조우 위치는 검수용으로 지정했으며 실제 사용자 플레이로 인정하지 않는다. 증거: `evidence/day-06-battle-greymon-1280.png`, `day-06-first-field-agumon-1280.png`, `day-06-forest-agumon-1280.png`.
- **남은 문제:** 사용자의 직접 조작 및 흑/백 배경 시각 확인, 아구몬과 그레이몬의 프레임 밀도·크기 일치, 사람 플레이어 정식 그래픽, 애니메이션 상태별 프레임과 Digimon 캐릭터 IP 사용 권리는 남아 있다. 따라서 Day 06은 부분 완료다.
