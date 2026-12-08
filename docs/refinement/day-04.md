# Refinement Day 04 — 정식 환경 타일셋

상태: **부분 완료 / 그래픽 품질 검수 대기**. 32×32 원본 PNG 아틀라스를 게임에 적용했으나 고품질 정식 타일셋 인수 조건은 아직 충족하지 못했다. Day 05 착수 전 이 차단 항목을 해결한다.

현재 화면 구현 주의: `sample-field`에서는 Tiled `ground`와 `water` 레이어가 보이고, 초원 지형은 0.4 불투명도로 지역 페인팅 위에 합성된다. `sample-grove`는 충돌이 있는 지형 셀에만 Tiled 숲 질감을 0.28 불투명도로 겹쳐 걷는 길의 페인팅을 보존한다. 캠프는 전용 페인팅을 사용하며 Tiled 바닥을 숨긴다. 캡처는 해당 맵에 직접 진입한 화면만 근거로 삼는다.

선행: Day 01 권리·규격 검수. 수정 후보: `public/assets/tiles/`, `public/assets/sprites/`, `public/assets/licenses.csv`, `docs/02-art.md`, 타일 로더/메타데이터.

- 구현 범위: 숲을 우선, 초원·해변의 최소 반복/전이 타일과 나무·바위·풀·물 오브젝트 아틀라스를 제작·등록한다. 샘플 맵 렌더에 정식 타일 일부를 연결해 사용 증거를 만든다.
- 그래픽 요구: [ART-REQUESTS.md](ART-REQUESTS.md)의 32×32 정수 셀, 3×3 이음새, 팔레트, 투명도, 광원, 라이선스 기록. 생성 초안은 수작업 정리 후 인수한다.
- 수동 플레이: 실제 Phaser 맵에서 반복 경계/전경 가림/물 프레임/충돌 가독성을 여러 배율로 캡처.
- 완료 조건: 실제 타일이 게임에 렌더되고 샘플 SVG가 정식 그래픽으로 표시되지 않는다. 소스·권리·시각 검수 및 테스트/빌드 통과.

## 구현·검증 기록 (2026-12-03)

- `scripts/generate-environment-tiles.mjs`가 팔레트와 좌상단 광원을 고정하고 숲·초원·해변의 48셀씩 144개 지형, 투명 배경 환경 오브젝트 32개를 32×32 정수 픽셀 PNG로 생성한다. 타일 순서·물 4프레임·오브젝트 ID는 `public/assets/tiles/environment-atlas.json`에 기록했다. 제작 스크립트와 결과물의 권리는 `public/assets/licenses.csv`에 기록했다.
- `sample-field`, `sample-grove`, `summer-camp` Tiled 맵이 PNG 아틀라스를 참조한다. Phaser에서 구형 `field-tiles.svg` 대신 PNG를 로드하고, 샘플 필드의 나무·덤불·바위, 4프레임 물을 렌더한다. 원래 충돌 데이터와 플레이 흐름은 유지했다.
- `npm run art:generate`로 원본을 재생성하고 `npm run art:environment-check`에서 셀 크기·알파·프레임·기본 타일 3×3 반복을 확인했다. 반복 경계 평균 채널 차이는 숲 7.6, 초원 10.4, 해변 14.6이다. 3×3 화면은 `evidence/day-04-repeat-*.png`에 있다.
- `npm run test` 96파일 191/191, `npm run build`, `npm run test:screen` 통과. Chrome 1280×720에서 캠프→필드→전투 승리→복귀·저장 복원을 조작했다. `evidence/day-04-camp-1280.png`, `day-04-field-1280.png`, `day-04-field-water-next-1280.png`, `day-04-field-1920.png`에서 실제 맵을 확인했다. 필드 물 영역의 시간차 캡처에서 3,200픽셀 이상 변화했다.
- 생성 도구는 사용 가능했지만 산출물이 셀 정렬·반복 경계를 만족하지 않아 도입하지 않았다. [Redshrike의 숲 타일](https://opengameart.org/content/32x32-and-16x16-rpg-tiles-forest-and-some-interior-tiles), [Vomdrache의 숲 맵](https://opengameart.org/content/forest-tilemap), [Matiaan의 해변 타일](https://lpc.opengameart.org/content/top-down-grass-beach-and-water-tileset) 등 공개 리소스도 화풍·셀 정렬을 검토했으며 이번 아틀라스에 혼합하지 않았다.
- **미완료:** 실화면에서 지형 반복 무늬가 강하고 전경 나무·바위가 작고 드물다. 초원·해변 전이 타일은 아틀라스에 있으나 실제 지역 맵에 배치·시각 검수하지 않았다. 전경 가림과 물가 경계, 충돌 가독성, 다양한 배율에서의 픽셀 선명도도 충분히 확인하지 못했다. 이 품질 문제를 해결하기 전에는 정식 고품질 그래픽 완료로 처리하지 않는다.
- **원작 대조:** [1999년판 공식 1·2화 자료와 적용 목록](ANIME-REFERENCES.md)을 만들었다. 1화 스틸의 겹친 큰 잎과 2화 스틸의 절벽·푸른 물 대비, 줄거리의 해안 전화 부스를 확인했다. 현 숲은 일반적인 작은 수목/풀 표현에 머물고 해당 장면을 떠올릴 큰 잎 전경이 없다. 절벽·급류·전화 부스는 제작하거나 게임에 배치하지 않았다. 이 항목은 계획과 미완료 기록이며 적용·시각 검증으로 계산하지 않는다.

## 2026-12-08 추가 보완 — 초원·물 타일의 필드 렌더 적용

- 첫 필드에서 Tiled 초원 기본 타일 3종을 넓은 패치 단위로 섞어 페인팅 배경 위에 낮은 불투명도로 합성하고, 물 레이어를 함께 표시한다. 기존 페인팅은 그대로 남겨 맵의 숲·바위·초목 연출을 유지하며 캠프와 숲 맵 렌더는 변경하지 않았다.
- 필드 물 타일이 메도우 영역 GID 51~54를 사용하도록 애니메이션 교체 범위를 정렬했다. 이전의 숲 영역 GID 2~5를 찾던 교체는 필드 데이터의 GID와 맞지 않았다.
- `PrototypeScene.test.ts`에서 초원·물 레이어 가시성/알파, 충돌 레이어 비가시성, 300ms 뒤 물 GID 51→52를 검증한다. `npm run art:environment-check`, `npm run test` 105파일 223/223, `npm run build` 통과(1,870.17 kB JS 청크 경고), `node scripts/opening-background-screen.mjs` Chrome 경로 통과·페이지 오류 0건.
- 실제 게임 맵 진입 캡처는 `evidence/opening-field-v2.png`다. 첫 확인에서 배경을 완전히 가리면 필드가 비어 보여 해당 상태는 폐기했다. 현재 타일 합성은 미세한 보조 질감이며 사용자 직접 플레이·다중 배율 시각 승인은 남아 있어 Day 04는 부분 완료다.

## 2026-12-08 추가 보완 — 반복 경계와 맵 지역 GID

- 셀마다 네모 격자처럼 보이던 고주파 해시 음영을 주기형 스무스 노이즈로 바꾸고, 지역별 초원 기본 타일을 같은 외곽 질감과 다른 잔디 디테일을 가진 3종으로 만들었다. 3×3 단일 반복과 3×3 혼합 변형 미리보기를 `evidence/day-04-repeat-*-variants.png`에 저장한다.
- `sample-field` 지형/물은 초원 GID 49/51, 캠프 지면/돌은 49/50으로 맞췄고, 숲은 숲 GID 1을 유지한다. `npm run art:maps-align`으로 다시 적용할 수 있다.
- `npm run art:generate`, `npm run art:maps-align`, `npm run art:environment-check` 통과. 기본 타일과 잔디 변형의 3×3 경계 차이는 모두 2.1 이하, 혼합 타일 변형 경계도 기준 이하다. `npm run test` 105파일 222/222, `npm run build` 통과(1,869.97 kB JS 청크 경고), `node scripts/opening-background-screen.mjs` Chrome 1280×720 통과(캠프→첫 필드→숲, 페이지 예외 0건).
- 게임 화면 검수는 기존 페인팅 배경의 맵 진입·이동 회귀를 확인했다. **새 타일 아틀라스는 기본 플레이 화면에서 여전히 보이지 않는다.** Tiled 지형/물 레이어를 숨기는 현재 렌더링과 작은 32px 환경 오브젝트, 초원·해변 전이 화면 부재가 남아 있어 Day 04는 부분 완료다. 새 맵에 타일을 켜기 전 실제 장면에서 아트와 충돌을 다시 검수해야 한다.

## 2026-12-08 추가 보완 — 첫 필드 초원 질감 가시성

- 초원 `ground` 레이어 불투명도를 0.28에서 0.4로 조정해 아틀라스 질감이 페인팅 위에서 조금 더 읽히게 했다. 물 레이어·애니메이션과 캠프·숲 화면은 유지했다.
- `PrototypeScene.test.ts`가 레이어 불투명도 계약을 확인한다. `npm run test` 105파일 223/223, `npm run build` 통과(1,870.17 kB JS 청크 경고), `node scripts/opening-background-screen.mjs` Chrome 캠프→필드→숲 경로 통과·페이지 오류 0건. `evidence/opening-field-v2.png`는 첫 필드에 직접 진입한 1280×720 화면이다.
- 화면에서 초원 타일은 보조 질감으로 보이며, 정식 지형 반복과 물가 전이·오브젝트 크기/밀도, 다중 배율 검수는 남아 있다. 사용자 직접 플레이 검수 전까지 Day 04는 부분 완료다.

## 2026-12-08 추가 보완 — 첫 필드 연못 가장자리 전이

- 첫 필드 Tiled 연못 주변의 바닥 타일을 아틀라스 8방향 물가 전이 GID로 맞췄다. `npm run art:maps-align`을 다시 실행해도 18개 경계 셀이 동일하게 재생성된다. 연못 셀의 초원 바닥과 별도 애니메이션 물 레이어는 유지했다.
- `npm run art:environment-check`가 연못 셀의 방향별 전이와 나머지 초원 GID, 18개 전이 링 및 타일 이음새를 검사한다. `npm run test` 105파일 223/223, `npm run build` 통과(1,870.17 kB JS 청크 경고), Chrome `node scripts/opening-background-screen.mjs` 경로 통과·페이지 오류 0건. `evidence/opening-field-v2.png`는 연못이 있는 첫 필드에 직접 진입한 화면이다.
- 캡처에서 연못 가장자리는 초원과 더 부드럽게 연결된다. 색·형상은 자체 제작 창작이며 원작의 정확한 물가 디자인으로 주장하지 않는다. 다중 배율·사용자 직접 조작 검수와 해변/절벽 지형은 남아 있어 Day 04는 부분 완료다.

## 2026-12-08 추가 보완 — 숲 막힌 지형에 타일 질감 적용

- 숲 맵의 Tiled 바닥을 실제로 렌더하고, 충돌 레이어가 막힌 것으로 표시한 셀에만 3종 숲 바닥 변형을 배치했다. 걷는 길 셀은 Tiled 타일을 비워 페인팅 질감을 유지한다. 숲 타일 레이어는 0.28 불투명도다.
- `npm run art:maps-align` 반복 실행 시 같은 배치가 나오며 `npm run art:environment-check`가 숲 타일 GID·충돌 마스크·초원 물가 전이를 확인한다. `npm run test` 105파일 224/224, `npm run build` 통과(1,870.23 kB JS 청크 경고), Chrome 캠프→필드→숲 경로 통과·페이지 오류 0건. 직접 진입 캡처는 `evidence/opening-grove-v2.png`다.
- 같은 경로에서 1920×1080 화면도 캡처했다. 초원·숲 지도 구도와 배경 픽셀 경계가 확대 화면에서도 유지된다. 증거는 `evidence/opening-field-1920-v2.png`, `evidence/opening-grove-1920-v2.png`다.
- 화면에서 숲 바닥 질감은 차단 지형 위 보조 레이어로만 보이며, 큰 잎 전경은 여전히 배경 페인팅에만 있다. 사용자 직접 조작과 실제 모니터의 다중 배율 검수 전까지 Day 04는 부분 완료다.
