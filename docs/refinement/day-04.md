# Refinement Day 04 — 정식 환경 타일셋

상태: **부분 완료 / 그래픽 품질 검수 대기**. 32×32 원본 PNG 아틀라스를 게임에 적용했으나 고품질 정식 타일셋 인수 조건은 아직 충족하지 못했다. Day 05 착수 전 이 차단 항목을 해결한다.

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
