# 데이터 계약 (구현 전 설계)
Digimon: id, name, stage, attribute, baseStats, growth, skillIds, evolutionIds, spriteKey, aiProfileId.
Skill: id, type, damage, cooldownMs, range, castMs, hitShape, projectileSpeed, effectId.
Evolution: fromId, toId, minLevel, requiredFlags, energyCost, durationMs.
Quest: id, chapterId, prerequisites, steps, rewards, companionIds, completionFlags. Step: type, targetId, count, dialogueId, nextId.
Encounter: id, mapId, arenaId, enemyIds, respawnPolicy, storyFlag.
Save: schemaVersion, slotId, playerProfile, level, exp, hp, energy, unlockedForms, currentForm, inventory, questStates, flags, mapId, position, companionAffinity, claimedBattleIds. 파트너와 난이도는 `playerProfile`에 한 번만 저장한다.

## 플레이어·스토리 계약 (설계, 미구현)
PlayerProfile: id(이름과 독립된 고유 ID), name(입력·검증된 표시 이름), partnerDigimonId, replacedCharacterId, storyRoleId, crestId, difficulty. 파트너 ID는 8개 시작 후보 중 하나이며 대체 인물·역할·문장은 고정 대응표로 검증한다. 이름은 한글·영문을 지원하고 빈 값·공백만 입력·최대 글자 수 초과를 거부한다. 글자 수 한도와 공백 정규화는 Day 102에서 확정한다.
고정 대응표의 표시명은 아래와 같다. 실제 영속 ID 문자열과 별칭은 Day 103의 데이터 정의에서 확정하며, 저장 버전이 바뀌지 않는 한 변경하지 않는다.

| 시작 파트너 | 대체 인물 | 스토리 역할·문장 |
|---|---|---|
| 아구몬 | 태일 | 용기 |
| 파피몬 | 매튜 | 우정 |
| 피요몬 | 소라 | 사랑 |
| 텐타몬 | 한솔 | 지식 |
| 팔몬 | 미나 | 순수 |
| 쉬라몬 | 정석 | 성실 |
| 파닥몬 | 리키 | 희망 |
| 가트몬 | 나리 | 빛 |

CharacterRole: id, originalCharacterId, partnerDigimonId, crestId, relationshipIds, joinConditions. Resolver는 프로필과 월드 플래그를 받아 활성 NPC·동료 팀 및 장면 참여자를 산출한다. 대체된 인물/파트너의 동료 개체는 생성 금지하며 적·야생 개체는 별도 분류한다.
StoryEvent: id, participantRoleIds, conditions(역할·플래그·합류 시점), objectives, dialogueIds, evolutionEventIds, completionFlags, worldEffects. Dialogue는 고정 인물 ID 대신 역할 참조와 `player.name`·`player.partner` 등의 표시 토큰을 사용한다. 관계 분기는 별도 조건과 대사 데이터로 기록한다. Save는 `schemaVersion`, `playerProfile`, 스토리 플래그, 퀘스트·동료 상태를 포함하고 이전 버전 로드는 마이그레이션과 검증 후 허용한다.
모든 ID 참조 검증, 중복 금지, 수치 범위 검증. 난이도는 전투 시작 시 스냅샷. 저장에 Phaser 객체를 넣지 않는다. 보상 중복 적용 방지.

## Day 110 인벤토리 구현 계약

`inventoryItems`는 아이템 ID별 이름·종류·최대 수량을 정의한다. `field-signal`은 최대 1개의 열쇠 아이템이며 소비할 수 없다. `recovery-byte`는 최대 5개의 소비 아이템이고 Day 111~112에 필드 획득·사용 UI를 연결했다. 진행 저장의 `inventory`는 ID→수량 기록이고 미지 ID·음수·상한 초과 수량은 로드 시 거부한다.

## Day 113 도감 데이터

`codexEntries`는 시작 파트너 8종, 진화 2종, 현재 전투 적 2종의 ID·표시명·분류를 정의한다. 진행 저장 버전 8의 `discoveredDigimonIds`는 발견 ID를 중복 없이 기록한다. 이전 버전에서는 파트너·해금 형태·동료 형태·보상을 받은 전투 ID로 확정할 수 있는 발견만 이전한다.
