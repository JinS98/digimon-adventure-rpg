import { useEffect, useRef, useState } from 'react';
import type Phaser from 'phaser';
import { createGame } from '../game/createGame';
import { BATTLE_SCENE_ID, GameBridge, PROTOTYPE_SCENE_ID, type BattleHudView } from '../game/gameBridge';
import { applyPixelScale, observePixelScale } from '../game/systems/pixelScale';
import { useSettings } from '../state/settings';
import { claimReward, type RewardClaim } from '../domain/rewardClaim';
import { battleRewards } from '../data/battleRewards';
import { levelForExperience } from '../domain/experience';
import { loadProgress, saveProgress } from '../storage/progressStorage';
import { unlockEligibleForm } from '../domain/progressData';
import { canResolveCourageCrisis, courageCrisisFlag } from '../domain/bossEncounter';
import { switchForm, skillsForForm, recoverBattleEnergy } from '../domain/formSwitch';
import { experienceForDifficulty, type Difficulty } from '../domain/difficulty';
import { GrowthHud } from './GrowthHud';
import { BattleResult, type BattleSummary } from './BattleResult';
import { DialoguePanel } from './DialoguePanel';
import { dialogues } from '../data/dialogues';
import { resolveDialogue, type ResolvedLine, type RoleId } from '../domain/dialogue';
import { storyEvents, eventByRole } from '../data/storyEvents';
import { executeStoryEvent } from '../domain/storyEvent';
import { applyQuestStep, reconcileMetRoleQuestSteps } from '../domain/questState';
import { quests, type QuestId } from '../data/quests';
import { collectItem } from '../domain/itemCollection';
import { items } from '../data/items';
import { fieldLandmarks } from '../data/fieldLandmarks';
import { claimQuestReward } from '../domain/questReward';
import { reconcileForestQuestForLegacyWin } from '../domain/forestQuestMigration';
import { QuestTracker } from './QuestTracker';
import { checkpointByMap } from '../data/checkpoints';
import { setCheckpoint } from '../domain/checkpoint';
import { StoryJournal } from './StoryJournal';
import { addStoryFlag } from '../domain/storyFlag';
import { meetCompanion } from '../domain/companionMembership';
import type { CompanionRoleId } from '../data/companionTeams';
import { applyCompanionEvolutionEvent } from '../domain/companionEvolution';
import { awardCompanionAffinity } from '../domain/companionAffinity';
import { claimFriendshipPatrolReward } from '../domain/companionQuest';
import type { CompanionHealthView } from './CompanionHealthHud';
import { BattleHud } from './BattleHud';
import { BossCrisisChoice } from './BossCrisisChoice';
import type { PlayerProfile } from '../domain/saveData';
import { saveSnapshot } from '../storage/saveDataStorage';
import { openSaveDatabase, putSaveSlot } from '../storage/indexedDbSaveStorage';
import { starterPartners } from '../data/starterPartners';
import { useItem } from '../domain/itemUse';
import { InventoryPanel } from './InventoryPanel';
import { inventoryItems, type InventoryItemId } from '../data/inventoryItems';
import { discoverDigimon, migrateCodexDiscoveries } from '../domain/codexData';
import { encounters } from '../data/encounters';
import { CodexPanel } from './CodexPanel';
import { WorldMapPanel } from './WorldMapPanel';
import { PausePanel } from './PausePanel';
import type { KeyboardKey } from '../domain/inputActions';
import { completePrologueBeat, nextPrologueBeat, triggeredPrologueBeat,
  type PrologueTrigger } from '../domain/summerCampFlow';
import type { FieldSnapshot } from '../domain/fieldSnapshot';
import { PrologueTracker } from './PrologueTracker';
import { GameMenu, type GameMenuTab } from './GameMenu';
import { DifficultySelect } from './DifficultySelect';
import { KeyBindings } from './KeyBindings';
import { AudioSettingsPanel } from './AudioSettingsPanel';
import { AccessibilitySettingsPanel } from './AccessibilitySettingsPanel';
import { SettingsPersistenceStatus } from './SettingsPersistenceStatus';
import { DisplaySettingsPanel } from './DisplaySettingsPanel';
import { matchesKeyboardKey } from '../domain/keyboardCode';
import type { FormId } from '../data/forms';
import { roleTeams } from '../domain/characterResolver';

type HostStatus = 'starting' | 'ready' | 'battle' | 'stopped' | 'error';

const statusLabels: Record<HostStatus, string> = {
  starting: '시제품 시작 중',
  ready: '시제품 준비 완료',
  battle: '전투 시제품 진행 중',
  stopped: '시제품 종료됨',
  error: '시제품을 시작할 수 없음',
};

export function GameHost({ slotId, playerProfile, onDifficultyChange, saveError }: {
  slotId: number; playerProfile: PlayerProfile;
  onDifficultyChange: (difficulty: Difficulty) => void; saveError: boolean;
}) {
  const parentRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const bridgeRef = useRef<GameBridge | null>(null);
  const useItemRef = useRef<(id: InventoryItemId) => void>(() => {});
  const togglePauseRef = useRef<() => void>(() => {});
  const menuPausedSceneRef = useRef(false);
  const openPrologueRef = useRef<() => void>(() => {});
  const resolveBossCrisisRef = useRef<(protect: boolean) => void>(() => {});
  const bindings = useSettings((state) => state.bindings);
  const pixelScaleMode = useSettings((state) => state.pixelScaleMode);
  const pixelScaleModeRef = useRef(pixelScaleMode);
  pixelScaleModeRef.current = pixelScaleMode;
  const bindingsRef = useRef(bindings);
  bindingsRef.current = bindings;
  const difficulty = useSettings((state) => state.difficulty);
  const difficultyRef = useRef(difficulty);
  difficultyRef.current = difficulty;
  const profileRef = useRef(playerProfile);
  profileRef.current = playerProfile;
  const [status, setStatus] = useState<HostStatus>('starting');
  const [npcMessage, setNpcMessage] = useState<string | null>(null);
  const [fieldNotice, setFieldNotice] = useState<string | null>(null);
  const [battleResult, setBattleResult] = useState<BattleSummary | null>(null);
  const [dialogue, setDialogue] = useState<{ lines: ResolvedLine[]; index: number;
    prologueBeatId?: string } | null>(null);
  const [currentMapId, setCurrentMapId] = useState<FieldSnapshot['mapId'] | null>(null);
  const [progressView, setProgressView] = useState(() => loadProgress(window.localStorage));
  const [companionHealth, setCompanionHealth] = useState<CompanionHealthView[]>([]);
  const [battleHud, setBattleHud] = useState<BattleHudView | null>(null);
  const [evolvingForm, setEvolvingForm] = useState<FormId | null>(null);
  const [bossCrisisOpen, setBossCrisisOpen] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [paused, setPaused] = useState(false);
  const [activePanel, setActivePanel] = useState<GameMenuTab | null>(null);
  const [debugOpen, setDebugOpen] = useState(false);
  useEffect(() => {
    if (!fieldNotice) return;
    const timer = window.setTimeout(() => setFieldNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [fieldNotice]);
  const shortcut = (action: 'pause' | 'inventory' | 'map', fallback: KeyboardKey) =>
    (bindings[action].find((binding) => binding.device === 'keyboard') as
      { device: 'keyboard'; key: KeyboardKey } | undefined)?.key ?? fallback;
  const closeMenu = () => {
    setActivePanel(null);
    if (menuPausedSceneRef.current) {
      menuPausedSceneRef.current = false;
      togglePauseRef.current();
    }
  };
  const openMenu = (panel: GameMenuTab) => {
    if (activePanel === panel) { closeMenu(); return; }
    if (!activePanel && !paused && (status === 'ready' || status === 'battle')) {
      togglePauseRef.current();
      menuPausedSceneRef.current = true;
    }
    setActivePanel(panel);
  };

  useEffect(() => {
    const onMenuKey = (event: KeyboardEvent) => {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey
        || event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement
        || event.target instanceof HTMLSelectElement) return;
      if (activePanel && event.code === 'Escape') {
        event.preventDefault();
        event.stopImmediatePropagation();
        closeMenu();
        return;
      }
      if (status !== 'ready' || activePanel) return;
      if (matchesKeyboardKey(event.code, shortcut('inventory', 'I'))) {
        event.preventDefault();
        openMenu('inventory');
      } else if (matchesKeyboardKey(event.code, shortcut('map', 'M'))) {
        event.preventDefault();
        openMenu('map');
      }
    };
    window.addEventListener('keydown', onMenuKey, true);
    return () => window.removeEventListener('keydown', onMenuKey, true);
  });

  useEffect(() => {
    const parent = parentRef.current;
    if (!parent) return;

    const bridge = new GameBridge();
    bridgeRef.current = bridge;
    let game: Phaser.Game | null = null;
    let pausedScene: typeof PROTOTYPE_SCENE_ID | typeof BATTLE_SCENE_ID | null = null;
    togglePauseRef.current = () => {
      if (!game) return;
      if (pausedScene) {
        game.scene.resume(pausedScene);
        pausedScene = null;
        setPaused(false);
        return;
      }
      const activeScene = game.scene.isActive(BATTLE_SCENE_ID) ? BATTLE_SCENE_ID
        : game.scene.isActive(PROTOTYPE_SCENE_ID) ? PROTOTYPE_SCENE_ID : null;
      if (!activeScene) return;
      game.scene.pause(activeScene);
      pausedScene = activeScene;
      setPaused(true);
    };
    let stopObservingScale: (() => void) | null = null;
    let cancelled = false;
    let progress = loadProgress(window.localStorage);
    let saveQueue = Promise.resolve();
    const persistProgress = () => {
      for (const id of migrateCodexDiscoveries(progress)) progress = discoverDigimon(progress, id);
      const snapshot = structuredClone(progress);
      saveProgress(window.localStorage, snapshot);
      saveSnapshot(window.localStorage, { schemaVersion: 1, playerProfile: profileRef.current, progress: snapshot });
      saveQueue = saveQueue.then(async () => {
        const database = await openSaveDatabase();
        try { await putSaveSlot(database, slotId, { schemaVersion: 1,
          playerProfile: profileRef.current, progress: snapshot }); }
        finally { database.close(); }
      }).catch(() => { if (!cancelled) setStorageError(true); });
    };
    useItemRef.current = (id) => {
      if (useSettings.getState().battleActive) return;
      const result = useItem(progress, id);
      if (!result.ok) return;
      progress = result.progress;
      persistProgress();
      setProgressView(progress);
      setNpcMessage(`${inventoryItems[id].label} 사용 · 에너지 +${result.restoredEnergy}`);
    };
    let rewards: RewardClaim = { claimedIds: new Set(progress.claimedBattleIds), experience: progress.experience };
    let activeBattleDifficulty: Difficulty = 'normal';
    let activeBattleParty: CompanionRoleId[] = [];
    let crisisUnlockedThisBattle = false;
    const beforeReconciliation = progress;
    progress = reconcileMetRoleQuestSteps(progress);
    progress = claimQuestReward(progress, 'first-contact');
    progress = claimFriendshipPatrolReward(progress);
    progress = reconcileForestQuestForLegacyWin(progress);
    if (progress !== beforeReconciliation) {
      rewards = { ...rewards, experience: progress.experience };
      persistProgress();
      setProgressView(progress);
    }
    const openPrologue = (trigger: PrologueTrigger = 'auto') => {
      const beat = triggeredPrologueBeat(progress.player.partnerId, new Set(progress.flags), trigger);
      if (!beat) return;
      const lines = resolveDialogue(dialogues[beat.dialogueId], {
        playerName: profileRef.current.name,
        partnerName: starterPartners.find((choice) => choice.partnerId === progress.player.partnerId)?.partner
          ?? progress.player.partnerId,
        partnerId: progress.player.partnerId, flags: new Set(progress.flags),
      });
      if (!lines.length) return;
      setDialogue({ lines, index: 0, prologueBeatId: beat.id });
      bridge.sendCommand({ type: 'set-dialogue-active', sceneId: PROTOTYPE_SCENE_ID, active: true });
    };
    openPrologueRef.current = openPrologue;
    resolveBossCrisisRef.current = (protect) => {
      if (protect && canResolveCourageCrisis(progress)) {
        const next = unlockEligibleForm({ ...progress,
          flags: addStoryFlag(progress.flags, courageCrisisFlag) }, 'agumon-greymon');
        if (next.player.unlockedForms.includes('greymon')) {
          progress = switchForm(next, 'greymon');
          crisisUnlockedThisBattle = true;
          persistProgress();
          setProgressView(progress);
          const audio = useSettings.getState().audio;
          bridge.sendCommand({ type: 'set-battle-form', sceneId: BATTLE_SCENE_ID,
            formId: 'greymon', mode: 'transition', volume: audio.muted ? 0 : audio.volume * 0.5 });
          setNpcMessage('동료를 지킨다는 결단 · 그레이몬 진화');
        }
      }
      setBossCrisisOpen(false);
      bridge.sendCommand({ type: 'resolve-boss-crisis', sceneId: BATTLE_SCENE_ID });
    };

    const unsubscribe = bridge.onEvent((event) => {
      if (event.sceneId === BATTLE_SCENE_ID && event.type === 'battle-ready') {
        if (Object.hasOwn(encounters, event.encounterId)) {
          const discovered = discoverDigimon(progress,
            encounters[event.encounterId as keyof typeof encounters].enemyId);
          if (discovered !== progress) { progress = discovered; persistProgress(); setProgressView(progress); }
        }
        setDialogue(null);
        useSettings.getState().setBattleActive(true);
        setBattleHud(null);
        setEvolvingForm(null);
        setBossCrisisOpen(false);
        activeBattleDifficulty = event.difficulty;
        activeBattleParty = event.companionRoleIds;
        crisisUnlockedThisBattle = false;
        bridge.sendCommand({ type: 'set-bindings', sceneId: BATTLE_SCENE_ID, bindings: bindingsRef.current });
        bridge.sendCommand({ type: 'set-battle-level', sceneId: BATTLE_SCENE_ID, level: levelForExperience(rewards.experience) });
        if (progress.player.partnerId === 'agumon') bridge.sendCommand({ type: 'set-battle-form',
          sceneId: BATTLE_SCENE_ID, formId: progress.player.currentForm === 'greymon' ? 'greymon' : 'agumon',
          mode: 'sync' });
        bridge.sendCommand({ type: 'set-companion-growth', sceneId: BATTLE_SCENE_ID, flags: [...progress.flags] });
        bridge.sendCommand({ type: 'set-companion-forms', sceneId: BATTLE_SCENE_ID, unlocked: progress.companions });
        bridge.sendCommand({ type: 'set-companion-affinity', sceneId: BATTLE_SCENE_ID, affinity: progress.affinity });
        setStatus('battle');
        setBattleResult(null);
        setNpcMessage(`${event.encounterId} 전투 시작`);
        return;
      }
      if (event.sceneId === BATTLE_SCENE_ID && event.type === 'battle-skill') {
        setNpcMessage(`${event.skillId} ${event.phase === 'casting' ? '시전 중' : '시전 완료'}`);
        return;
      }
      if (event.sceneId === BATTLE_SCENE_ID && event.type === 'companion-order') {
        setNpcMessage(event.mode === 'focus' ? `동료 집중 공격: ${event.targetId}`
          : event.mode === 'defend' ? '동료 방어 명령' : '동료 집결 명령');
        return;
      }
      if (event.sceneId === BATTLE_SCENE_ID && event.type === 'companion-health') {
        setCompanionHealth(event.members);
        return;
      }
      if (event.sceneId === BATTLE_SCENE_ID && event.type === 'battle-hud') {
        setBattleHud(event.view);
        return;
      }
      if (event.sceneId === BATTLE_SCENE_ID && event.type === 'boss-phase') {
        setNpcMessage(`보스 ${event.phase}페이즈`);
        return;
      }
      if (event.sceneId === BATTLE_SCENE_ID && event.type === 'boss-crisis') {
        if (progress.player.unlockedForms.includes('greymon'))
          bridge.sendCommand({ type: 'resolve-boss-crisis', sceneId: BATTLE_SCENE_ID });
        else setBossCrisisOpen(true);
        return;
      }
      if (event.sceneId === BATTLE_SCENE_ID && event.type === 'form-transition') {
        setEvolvingForm(event.phase === 'started' ? event.formId : null);
        return;
      }
      if (event.sceneId === BATTLE_SCENE_ID && event.type === 'battle-ended') {
        const experienceBeforeBattle = rewards.experience;
        const progressBeforeBattle = progress;
        const unlockedForm: string | null = crisisUnlockedThisBattle ? 'greymon' : null;
        let alreadyClaimed = false;
        if (event.outcome === 'victory') {
          const previous = rewards;
          rewards = claimReward(rewards, event.encounterId,
            experienceForDifficulty(battleRewards[event.encounterId] ?? 0, activeBattleDifficulty));
          if (rewards !== previous) {
            progress = { ...progress, experience: rewards.experience,
              claimedBattleIds: [...rewards.claimedIds],
              flags: addStoryFlag(progress.flags, event.encounterId === 'roamer-001'
                ? 'roamer-defeated' : 'boss-defeated') };
            if (event.encounterId === 'roamer-001') {
              progress = applyQuestStep(progress, 'first-contact',
                { kind: 'defeat', targetId: 'roamer-001' });
              progress = claimQuestReward(progress, 'first-contact');
              rewards = { ...rewards, experience: progress.experience };
            } else if (event.encounterId === 'boss-001') {
              progress = claimQuestReward(applyQuestStep(progress, 'forest-crisis',
                { kind: 'defeat', targetId: 'boss-001' }), 'forest-crisis');
              rewards = { ...rewards, experience: progress.experience };
            }
            for (const roleId of activeBattleParty) {
              progress = awardCompanionAffinity(progress, roleId, 10);
            }
            persistProgress();
            setProgressView(progress);
            setNpcMessage(`승리 · 경험치 +${rewards.experience - previous.experience} · Lv${levelForExperience(rewards.experience)}`
              + (event.encounterId === 'boss-001' ? ' · 쿠와가몬 격퇴' : ''));
          } else {
            alreadyClaimed = true;
            setNpcMessage('승리 · 이미 받은 보상');
          }
          if (event.encounterId === 'roamer-001') {
            const next = claimFriendshipPatrolReward(applyQuestStep(progress,
              'friendship-patrol', { kind: 'defeat', targetId: 'roamer-001' },
              new Set(progress.joinedRoleIds)));
            if (next !== progress) {
              const questExperience = next.experience - progress.experience;
              progress = next;
              rewards = { ...rewards, experience: progress.experience };
              if (questExperience > 0) {
                alreadyClaimed = false;
                setNpcMessage('우정 동료 공동 퀘스트 완료 · 경험치 +10 · 친밀도 +20');
              }
              persistProgress();
              setProgressView(progress);
            }
          }
        } else setNpcMessage('패배');
        const experienceGained = rewards.experience - experienceBeforeBattle;
        const completedQuestNames = (Object.keys(quests) as QuestId[]).filter((id) =>
          progressBeforeBattle.questStates[id]?.status !== 'completed'
          && progress.questStates[id]?.status === 'completed').map((id) => quests[id].title);
        setBattleResult({ outcome: event.outcome, experienceGained,
          level: levelForExperience(rewards.experience), unlockedForm,
          alreadyClaimed: alreadyClaimed && experienceGained === 0,
          encounterName: encounters[event.encounterId as keyof typeof encounters]?.label ?? '상대 디지몬',
          completedQuestNames });
        return;
      }
      if (event.sceneId === BATTLE_SCENE_ID && event.type === 'form-request') {
        const target = event.action === 'evolve' ? 'greymon' : 'agumon';
        try {
          const next = switchForm(progress, target);
          if (next === progress) return;
          progress = next;
          persistProgress();
          setProgressView(progress);
          const audio = useSettings.getState().audio;
          bridge.sendCommand({ type: 'set-battle-form', sceneId: BATTLE_SCENE_ID,
            formId: target, mode: 'transition', volume: audio.muted ? 0 : audio.volume * 0.5 });
          setNpcMessage(`${target === 'greymon' ? '그레이몬' : '아구몬'} 형태 · Q ${skillsForForm(target)[0]}`);
        } catch (error) { setNpcMessage(error instanceof Error && error.message === 'Insufficient evolution energy'
          ? '진화 에너지가 부족합니다.' : '아직 해금되지 않은 형태입니다.'); }
        return;
      }
      if (event.sceneId === BATTLE_SCENE_ID && event.type === 'battle-left') {
        useSettings.getState().setBattleActive(false);
        progress = recoverBattleEnergy(progress);
        activeBattleParty = [];
        persistProgress();
        setProgressView(progress);
        setStatus('ready');
        setBattleResult(null);
        setCompanionHealth([]);
        setBattleHud(null);
        setEvolvingForm(null);
        setBossCrisisOpen(false);
        setNpcMessage(event.reason === 'fled' ? '도주하여 필드로 돌아왔습니다.' : '필드로 돌아왔습니다.');
        return;
      }
      if (event.sceneId !== PROTOTYPE_SCENE_ID) return;
      if (event.type === 'map-entered') {
        setCurrentMapId(event.mapId);
        const wasCompleted = progress.questStates['grove-survey']?.status === 'completed';
        const next = applyQuestStep(setCheckpoint(progress, checkpointByMap[event.mapId]),
          'grove-survey', { kind: 'explore', targetId: event.mapId });
        if (next !== progress) {
          progress = claimQuestReward(next, 'grove-survey');
          rewards = { ...rewards, experience: progress.experience };
          persistProgress();
          setProgressView(progress);
          if (next.questStates['grove-survey']?.status === 'completed'
            && !wasCompleted) {
            setNpcMessage('숲 탐험 목표 완료');
          }
        }
        const pendingBeat = nextPrologueBeat(progress.player.partnerId, new Set(progress.flags));
        if (event.mapId === 'summer-camp' && pendingBeat?.id === 'unexpected-snow'
          || event.mapId === 'sample-field' && (pendingBeat?.id === 'home-light'
            || pendingBeat?.id === 'first-arrival'))
          openPrologue();
        return;
      }
      if (event.type === 'prologue-cue') {
        openPrologue(event.beatId);
        return;
      }
      if (event.type === 'prologue-beat-completed') {
        const flags = completePrologueBeat(progress.player.partnerId, progress.flags, event.beatId);
        if (flags !== progress.flags) {
          progress = { ...progress, flags };
          persistProgress();
          setProgressView(progress);
        }
        bridge.sendCommand({ type: 'set-dialogue-active', sceneId: PROTOTYPE_SCENE_ID, active: false });
        bridge.sendCommand({ type: 'sync-prologue-visuals', sceneId: PROTOTYPE_SCENE_ID });
        if (event.beatId === 'crossing') bridge.sendCommand({ type: 'play-story-transition',
          sceneId: PROTOTYPE_SCENE_ID, color: 'white', durationMs: 400 });
        return;
      }
      if (event.type === 'item-collected') {
        const collected = collectItem(progress, event.itemId);
        if (collected === progress) return;
        progress = claimQuestReward(applyQuestStep(collected, 'field-research',
          { kind: 'collect', targetId: event.itemId }), 'field-research');
        rewards = { ...rewards, experience: progress.experience };
        persistProgress();
        setProgressView(progress);
        setNpcMessage(`${items[event.itemId].label} 획득`);
        return;
      }
      if (event.type === 'landmark-inspected') {
        setFieldNotice(fieldLandmarks[event.landmarkId].message);
        return;
      }
      if (event.type === 'npc-interaction') {
        const storyEventId = eventByRole[event.roleId as RoleId];
        if (!storyEventId) {
          progress = meetCompanion(progress, event.roleId as CompanionRoleId);
          persistProgress();
          setProgressView(progress);
          bridge.sendCommand({ type: 'sync-field-companions', sceneId: PROTOTYPE_SCENE_ID,
            joinedRoleIds: progress.joinedRoleIds });
          setNpcMessage(`${event.roleId} 동료와 상호작용했습니다.`);
          return;
        }
        const result = executeStoryEvent(storyEvents[storyEventId], {
          partnerId: progress.player.partnerId, flags: new Set(progress.flags),
        });
        if (!result.executed) return;
        let nextProgress = result.flags.size !== progress.flags.length
          ? { ...progress, flags: [...result.flags] } : progress;
        nextProgress = meetCompanion(nextProgress, event.roleId as CompanionRoleId);
        if (event.roleId === 'friendship') {
          nextProgress = claimQuestReward(applyQuestStep(nextProgress, 'first-contact',
            { kind: 'meet-role', targetId: 'friendship' }), 'first-contact');
          nextProgress = applyCompanionEvolutionEvent(nextProgress, 'gabumon-garurumon');
          nextProgress = applyQuestStep(nextProgress, 'friendship-patrol',
            { kind: 'meet-role', targetId: 'friendship' }, new Set(nextProgress.joinedRoleIds));
        }
        if (nextProgress !== progress) {
          progress = nextProgress;
          rewards = { ...rewards, experience: progress.experience };
          persistProgress();
          setProgressView(progress);
          bridge.sendCommand({ type: 'sync-field-companions', sceneId: PROTOTYPE_SCENE_ID,
            joinedRoleIds: progress.joinedRoleIds });
        }
        for (const command of result.commands) {
          if (command.kind === 'move-actor') bridge.sendCommand({ type: 'move-story-actor',
            sceneId: PROTOTYPE_SCENE_ID, actorRoleId: command.actorRoleId,
            actor: command.actor, x: command.x, y: command.y });
          if (command.kind === 'focus-camera') bridge.sendCommand({ type: 'focus-story-actor',
            sceneId: PROTOTYPE_SCENE_ID, actorRoleId: command.actorRoleId,
            actor: command.actor, durationMs: command.durationMs, holdMs: command.holdMs });
          if (command.kind === 'screen-transition') bridge.sendCommand({ type: 'play-story-transition',
            sceneId: PROTOTYPE_SCENE_ID, color: command.color, durationMs: command.durationMs });
        }
        const command = result.commands.find((entry) => entry.kind === 'start-dialogue');
        if (!command) return;
        const lines = resolveDialogue(dialogues[command.dialogueId], {
          playerName: playerProfile.name,
          partnerName: starterPartners.find((choice) => choice.partnerId === playerProfile.partnerDigimonId)?.partner
            ?? playerProfile.partnerDigimonId,
          partnerId: progress.player.partnerId, flags: new Set(progress.flags),
        });
        if (lines.length) {
          setDialogue({ lines, index: 0 });
          bridge.sendCommand({ type: 'set-dialogue-active', sceneId: PROTOTYPE_SCENE_ID, active: true });
          setNpcMessage(null);
        }
        return;
      }
      if (event.type === 'encounter') {
        setNpcMessage(`${event.monsterId}와 접촉했습니다.`);
        return;
      }
      if (event.type === 'scene-stopped') setNpcMessage(null);
      if (event.type === 'scene-ready') {
        bridge.sendCommand({ type: 'set-bindings', sceneId: PROTOTYPE_SCENE_ID, bindings: bindingsRef.current });
        bridge.sendCommand({ type: 'sync-field-companions', sceneId: PROTOTYPE_SCENE_ID,
          joinedRoleIds: progress.joinedRoleIds });
      }
      setStatus(event.type === 'scene-ready' ? 'ready' : 'stopped');
    });

    // StrictMode immediately tears down its first effect; avoid booting that Game.
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        game = createGame(parent, bridge, bindingsRef.current, () => difficultyRef.current,
          () => progress.player.partnerId, (itemId) => (progress.inventory[itemId] ?? 0) > 0,
          () => progress.checkpointId,
          () => progress.player.partnerId === 'gatomon' || progress.flags.includes('camp-party-arrived')
            ? 'sample-field' : 'summer-camp',
          (flag) => progress.flags.includes(flag));
        gameRef.current = game;
        stopObservingScale = observePixelScale(game, parent, () => pixelScaleModeRef.current);
      } catch (error) {
        console.error('Failed to start the Phaser prototype', error);
        setStatus('error');
        bridge.dispose();
        bridgeRef.current = null;
        game?.destroy(true);
        game = null;
      }
    });

    return () => {
      cancelled = true;
      if (gameRef.current === game) gameRef.current = null;
      togglePauseRef.current = () => {};
      openPrologueRef.current = () => {};
      resolveBossCrisisRef.current = () => {};
      useItemRef.current = () => {};
      useSettings.getState().setBattleActive(false);
      unsubscribe();
      bridge.dispose();
      if (bridgeRef.current === bridge) bridgeRef.current = null;
      stopObservingScale?.();
      game?.destroy(true);
    };
  }, [slotId, playerProfile.id]);

  useEffect(() => {
    const game = gameRef.current;
    const parent = parentRef.current;
    if (!game || !parent || !game.isBooted) return;
    applyPixelScale(game, parent, pixelScaleMode);
  }, [pixelScaleMode]);

  useEffect(() => {
    bridgeRef.current?.sendCommand({ type: 'set-bindings', sceneId: PROTOTYPE_SCENE_ID, bindings });
    bridgeRef.current?.sendCommand({ type: 'set-bindings', sceneId: BATTLE_SCENE_ID, bindings });
  }, [bindings]);

  return (
    <section ref={screenRef} className="game-screen" aria-label="게임 화면">
      <div className="game" ref={parentRef} />
      <header className="game-topbar">
        <div className="game-identity">
          <strong>Digital Adventure RPG</strong>
          <span>{playerProfile.name} · {currentMapId === 'summer-camp' ? '여름 캠프'
            : currentMapId === 'sample-grove' ? '숲' : currentMapId === 'sample-field' ? '디지털 월드' : '이동 중'}</span>
        </div>
        <div className="game-topbar-actions">
          <button type="button" onClick={() => openMenu('status')}>모험 메뉴</button>
          <PausePanel paused={paused} disabled={(status !== 'ready' && status !== 'battle') || activePanel !== null}
            pauseKey={shortcut('pause', 'ESC')} onToggle={() => togglePauseRef.current()} />
          {import.meta.env.DEV && <button type="button" aria-expanded={debugOpen}
            onClick={() => setDebugOpen((current) => !current)}>개발자 정보</button>}
        </div>
      </header>
      <div className="game-hud">
        {status !== 'battle' && <GrowthHud progress={progressView} />}
        {(currentMapId === 'summer-camp' && nextPrologueBeat(progressView.player.partnerId,
          new Set(progressView.flags))?.id !== 'first-arrival'
          || currentMapId === 'sample-field' && (progressView.player.partnerId === 'gatomon'
            && !progressView.flags.includes('light-intro-complete')
            || nextPrologueBeat(progressView.player.partnerId, new Set(progressView.flags))?.id === 'first-arrival'))
          && <PrologueTracker progress={progressView} bindings={bindings} />}
      </div>
      {status === 'battle' && battleHud && <BattleHud view={battleHud} companions={companionHealth} />}
      {status === 'battle' && evolvingForm && <div className="evolution-banner" role="status">
        {evolvingForm === 'greymon' ? '진화 중 · 그레이몬' : '퇴화 중 · 아구몬'}
      </div>}
      {status === 'battle' && bossCrisisOpen && <BossCrisisChoice
        eligible={canResolveCourageCrisis(progressView)}
        onProtect={() => resolveBossCrisisRef.current(true)}
        onContinue={() => resolveBossCrisisRef.current(false)} />}
      {(storageError || saveError || status === 'error') && <div className="game-alerts" role="alert">
        {storageError && <p>진행 내용을 슬롯에 저장하지 못했습니다.</p>}
        {saveError && <p>난이도를 슬롯에 저장하지 못했습니다.</p>}
        {status === 'error' && <p>게임 화면을 시작할 수 없습니다.</p>}
      </div>}
      {status === 'starting' && <p className="game-loading" role="status">게임 불러오는 중…</p>}
      <div className="game-bottom-layer">
        {status === 'ready' && !dialogue && fieldNotice && <p className="field-notice" role="status">
          {fieldNotice}</p>}
        {dialogue && <DialoguePanel lines={dialogue.lines} index={dialogue.index}
          playerName={playerProfile.name}
          playerRoleId={roleTeams.find((team) => team.partnerId === playerProfile.partnerDigimonId)!.roleId}
          onNext={() => {
            if (dialogue.index + 1 < dialogue.lines.length) setDialogue({ ...dialogue, index: dialogue.index + 1 });
            else {
              setDialogue(null);
              if (dialogue.prologueBeatId) bridgeRef.current?.emitEvent({ type: 'prologue-beat-completed',
                sceneId: PROTOTYPE_SCENE_ID, beatId: dialogue.prologueBeatId });
              else bridgeRef.current?.sendCommand({ type: 'set-dialogue-active', sceneId: PROTOTYPE_SCENE_ID, active: false });
            }
          }}
          onClose={() => {
            setDialogue(null);
            bridgeRef.current?.sendCommand({ type: 'set-dialogue-active', sceneId: PROTOTYPE_SCENE_ID, active: false });
          }} />}
        {!dialogue && (currentMapId === 'summer-camp'
          && nextPrologueBeat(progressView.player.partnerId, new Set(progressView.flags))?.id === 'unexpected-snow'
          || currentMapId === 'sample-field' && (progressView.player.partnerId === 'gatomon'
            && !progressView.flags.includes('light-intro-complete')
            || nextPrologueBeat(progressView.player.partnerId, new Set(progressView.flags))?.id === 'first-arrival'))
          && triggeredPrologueBeat(progressView.player.partnerId, new Set(progressView.flags), 'auto')
          && <button type="button" onClick={() => openPrologueRef.current()}>프롤로그 계속</button>}
        {status === 'battle' && (battleResult
          ? <BattleResult summary={battleResult} onReturn={() => bridgeRef.current?.sendCommand({
            type: 'leave-battle', sceneId: BATTLE_SCENE_ID, mode: 'return',
          })} />
          : <div className="battle-actions">
            <button type="button" onClick={() => bridgeRef.current?.sendCommand({
              type: 'leave-battle', sceneId: BATTLE_SCENE_ID, mode: 'flee',
            })}>도주</button>
            <button type="button" onClick={() => bridgeRef.current?.sendCommand({
              type: 'focus-companions', sceneId: BATTLE_SCENE_ID,
            })}>집중 공격</button>
            <button type="button" onClick={() => bridgeRef.current?.sendCommand({
              type: 'set-companion-order', sceneId: BATTLE_SCENE_ID, mode: 'defend',
            })}>방어</button>
            <button type="button" onClick={() => bridgeRef.current?.sendCommand({
              type: 'set-companion-order', sceneId: BATTLE_SCENE_ID, mode: 'rally',
            })}>집결</button>
          </div>)}
      </div>
      {activePanel && <GameMenu activeTab={activePanel} onSelect={setActivePanel} onClose={closeMenu}>
        {activePanel === 'status' && <QuestTracker progress={progressView} />}
        {activePanel === 'inventory' && <InventoryPanel embedded progress={progressView}
          canUse={status === 'ready'} onUse={(id) => useItemRef.current(id)} />}
        {activePanel === 'codex' && <CodexPanel embedded progress={progressView} />}
        {activePanel === 'map' && <WorldMapPanel embedded progress={progressView} />}
        {activePanel === 'journal' && <StoryJournal progress={progressView} />}
        {activePanel === 'settings' && <div className="game-settings">
          <DisplaySettingsPanel screenRef={screenRef} canvasHostRef={parentRef} />
          <DifficultySelect value={difficulty} onChange={onDifficultyChange} disabled={status === 'battle'} />
          <KeyBindings />
          <AudioSettingsPanel />
          <AccessibilitySettingsPanel />
          <SettingsPersistenceStatus />
        </div>}
      </GameMenu>}
      {import.meta.env.DEV && debugOpen && <aside className="game-debug" aria-label="개발자 정보">
        <strong>개발자 정보 · 임시 그래픽</strong>
        <p role="status">{statusLabels[status]}</p>
        {npcMessage && <p>{npcMessage}</p>}
        <p>맵 ID: {currentMapId ?? 'loading'}</p>
        <p>이동 WASD/방향키 · 공격 마우스 좌/우 · 스킬 Q/E/R · 회피 Space · 진화 F · 퇴화 G</p>
        {progressView.companions.gabumon?.includes('garurumon')
          && <p>우정 동료 진화 해금: garurumon</p>}
        <button type="button" disabled={status !== 'ready'} onClick={() => bridgeRef.current?.sendCommand({
          type: 'restart-scene', sceneId: PROTOTYPE_SCENE_ID,
        })}>시제품 다시 시작</button>
      </aside>}
    </section>
  );
}
