# 여름 캠프 맵·리소스 (Day 122)

## 맵 계약

`assets/maps/summer-camp.json`은 Tiled 형식의 24×16칸, 32px 맵이다. `ground`, `water`, `collision`, `foreground`, `triggers`, `actors`, `monsters`, `lighting` 레이어를 포함한다. 현재 화면 배경은 `assets/backgrounds/summer-camp-v2.png`이며 옛 지면 타일과 임시 텐트 SVG는 표시하지 않는다. 충돌 타일과 이벤트 객체는 유지하며 그림의 양쪽 텐트·외곽에 맞춰 충돌을 조정했다. 플레이어 시작 좌표는 (400, 368)이고 북쪽 길의 (384, 64)에 디지털 월드로 나가는 출입구가 있다. 출입구는 `camp-party-arrived`를 요구하고 `first-encounter`로 이어지며, 다음 필드의 생성 좌표는 (320, 180)이다.

## 역할·적 배치

`actors`에는 캠프에 참석한 `courage`, `friendship`, `love`, `knowledge`, `purity`, `sincerity`, `hope`만 있다. 121일차의 `resolveSummerCampRoute`가 선택 역할을 플레이어로 대체하므로 런타임에서 해당 NPC 한 명을 제거해야 한다. `light`는 캠프에 배치하지 않는다. 캠프의 `monsters`는 빈 목록이다. 디지몬과 첫 전투는 이동 후의 사건이므로 쿠와가몬 등 적 배치는 후속 Day에서 정의한다.

## 리소스 목록과 상태

| 용도 | 파일·상태 | 출처 |
|---|---|---|
| 땅·길·충돌 | `assets/backgrounds/summer-camp-v2.png` 화면 표시, 타일 충돌만 사용 | 프로젝트 제작, `public/assets/licenses.csv` |
| 텐트 | 배경에 그린 두 텐트 사용. `camp-tent-temp.svg`는 표시하지 않음 | 프로젝트 제작, `public/assets/licenses.csv` |
| 플레이어·캠프 NPC | 역할별 4방향 플레이어 시트·고유 NPC 앞모습 사용 | 프로젝트 제작, `public/assets/licenses.csv` |
| 적 | 캠프 구간 배치 없음. 다음 첫 조우의 적 스프라이트 미확보 | 추후 제작·기록 필요 |

맵의 텐트 객체에는 `spritePath`를 기록했다. Day 123에서 Phaser가 캠프 맵과 텐트 SVG를 로드하고, 캠프 역할 NPC 중 플레이어가 대체한 팀을 제외한다. 출입구는 `camp-party-arrived`가 있어야 기존 필드로 이동한다. 화면 품질과 충돌 조작은 Day 124에서 실제 브라우저 플레이로 확인해야 한다.
