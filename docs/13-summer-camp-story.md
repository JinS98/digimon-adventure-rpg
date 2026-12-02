# 여름 캠프 프롤로그 데이터 계약 (Day 121)

## 사건 순서와 원작 근거

[도에이 애니메이션 1화 공식 소개](https://www.toei-anim.co.jp/tv/dejimon/episode/summary/1/)에서 확인한 순서는 여름 캠프의 일곱 아이 → 한여름의 눈 → 하늘의 빛 → 디지털 월드 이동 → 디지몬과 첫 만남 → 쿠와가몬의 습격이다. 이번 Day의 `summer-camp`는 이동까지 정의하며, `first-encounter`가 다음 사건 ID다. 대사는 모두 이 프로젝트용 새 임시 문장이다. 원작 대사를 사용하지 않았다.

## 캠프 경로

`resolveSummerCampRoute(partnerId)`는 선택한 파트너의 역할을 캠프 참가자 일곱 역할 중 하나로 대체한다. 캠프 NPC는 나머지 여섯 역할이고 `light`는 포함하지 않는다. 플레이어는 뜻밖의 눈을 목격해 일행을 확인하고, 하늘의 빛을 조사하고, 일행과 함께 빛을 통과한다. 목표 ID 순서는 `unexpected-snow` → `sky-light` → `crossing`이다. 각 목표는 대사 ID와 완료 플래그 `camp-snow-seen` → `camp-light-seen` → `camp-party-arrived`를 가진다. `{{player.name}}`과 `{{player.partner}}`는 기존 대사 해석기가 치환한다. 선택한 역할의 대사 줄은 플레이어에게 귀속된다.

## 가트몬 경로

[도에이 애니메이션의 히카리 소개](https://www.toei-anim.co.jp/tv/dejimon/chara/hikari.html)에 따라 `light` 역할은 캠프에 있지 않다. 가트몬 선택 시 `light-home-intro`에서 집에서 빛을 목격하고 소식을 기다리는 별도 도입부를 쓴다. `light-intro-complete` 후, 캠프 일행이 디지털 월드에 도착했다는 `camp-party-arrived`가 함께 충족되어야 `light-late-join`으로 이어진다. 현재 데이터에는 늦은 합류를 실행하는 장면이 없으므로 이후 이벤트 연결에서 두 플래그가 모두 채워지는 경로를 구현해야 한다.

## 연결 상태

이 파일의 프롤로그 퀘스트는 목표·대사·플래그·다음 사건을 담은 ID 기반 데이터다. 현재 플레이의 `QuestTracker`와 `QuestState`는 필드 조우/탐험 목표만 처리하므로 이 퀘스트를 활성 목록에 넣지 않았다. Day 122에서 캠프 맵과 리소스, Day 123에서 프롤로그 진행과 화면 전환을 연결한다. 새 플래그는 기존 저장 데이터의 허용 목록에 추가했고, 과거 저장에는 없던 플래그가 없어도 유효하므로 저장 버전 변경은 필요하지 않다. 새 그래픽은 추가하지 않았다.
