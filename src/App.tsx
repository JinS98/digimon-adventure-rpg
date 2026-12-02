import { useState } from 'react';
import { GameHost } from './components/GameHost';
import { KeyBindings } from './components/KeyBindings';
import { SettingsPersistenceStatus } from './components/SettingsPersistenceStatus';
import { DifficultySelect } from './components/DifficultySelect';
import { useSettings } from './state/settings';
import { TitleScreen } from './components/TitleScreen';
import { NewGameFlow, type NewGameDraft } from './components/NewGameFlow';
import { defaultProgress } from './domain/progressData';
import { loadProgress, saveProgress } from './storage/progressStorage';
import { createPlayerProfile } from './domain/saveData';
import { loadSave, saveSnapshot } from './storage/saveDataStorage';
import { SaveSlotSelect } from './components/SaveSlotSelect';
import { openSaveDatabase, putSaveSlot } from './storage/indexedDbSaveStorage';
import { getSaveSlot, restoreBackupSlot } from './storage/indexedDbSaveStorage';
import type { PlayerProfile } from './domain/saveData';
import { migrateLegacyProgress } from './domain/legacySaveMigration';
import type { SaveData } from './domain/saveData';
import { decodeProgress } from './domain/progressData';
import type { Difficulty } from './domain/difficulty';
import { AudioSettingsPanel } from './components/AudioSettingsPanel';
import { AccessibilitySettingsPanel } from './components/AccessibilitySettingsPanel';

export default function App() {
  const difficulty = useSettings((state) => state.difficulty);
  const setDifficulty = useSettings((state) => state.setDifficulty);
  const battleActive = useSettings((state) => state.battleActive);
  const [mode, setMode] = useState<'title' | 'slots' | 'new-game' | 'game'>('title');
  const [newGame, setNewGame] = useState<NewGameDraft | null>(null);
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [selectedSlot, setSelectedSlot] = useState(1);
  const [saveError, setSaveError] = useState(false);
  const startSavedGame = (id: number, save: SaveData) => {
    saveProgress(window.localStorage, save.progress);
    saveSnapshot(window.localStorage, save);
    setDifficulty(save.playerProfile.difficulty);
    setSelectedSlot(id);
    setProfile(save.playerProfile);
    setNewGame({ playerId: save.playerProfile.id, name: save.playerProfile.name,
      partnerId: save.playerProfile.partnerDigimonId, difficulty: save.playerProfile.difficulty });
    setMode('game');
  };
  const changeDifficulty = (next: Difficulty) => {
    if (battleActive) return;
    setDifficulty(next);
    if (!profile || next === profile.difficulty) return;
    const updated = { ...profile, difficulty: next };
    const progress = loadProgress(window.localStorage);
    setProfile(updated);
    saveSnapshot(window.localStorage, { schemaVersion: 1, playerProfile: updated, progress });
    void openSaveDatabase().then(async (database) => {
      try { await putSaveSlot(database, selectedSlot, { schemaVersion: 1, playerProfile: updated, progress }); }
      finally { database.close(); }
    }).catch(() => setSaveError(true));
  };

  if (mode === 'title') return <main><TitleScreen onStart={() => setMode('slots')} /></main>;
  if (mode === 'slots') return <main><SaveSlotSelect onBack={() => setMode('title')}
    onNewGame={(id) => { setSelectedSlot(id); setSaveError(false); setMode('new-game'); }}
    onRestore={async (id) => {
      try {
        const database = await openSaveDatabase();
        let save;
        try { save = await restoreBackupSlot(database, id); } finally { database.close(); }
        startSavedGame(id, save);
      } catch { setSaveError(true); }
    }}
    onImport={async (id) => {
      try {
        const raw = window.localStorage.getItem('digimon-adventure-progress');
        const snapshot = loadSave(window.localStorage);
        let legacy: unknown = null;
        try { legacy = raw ? JSON.parse(raw) : null; } catch { /* snapshot may still be valid */ }
        const latestProgress = decodeProgress(legacy);
        const save = snapshot && latestProgress
          && latestProgress.player.partnerId === snapshot.playerProfile.partnerDigimonId
          ? { ...snapshot, progress: latestProgress }
          : snapshot ?? (legacy ? migrateLegacyProgress(legacy, difficulty, crypto.randomUUID()) : null);
        if (!save) throw new Error('Legacy save unavailable or damaged');
        const database = await openSaveDatabase();
        try { await putSaveSlot(database, id, save); } finally { database.close(); }
        startSavedGame(id, save);
      } catch { setSaveError(true); }
    }}
    onLoad={async (id) => {
      try {
        const database = await openSaveDatabase();
        let save;
        try { save = await getSaveSlot(database, id); } finally { database.close(); }
        if (!save) throw new Error('Invalid slot data');
        startSavedGame(id, save);
      } catch { setSaveError(true); }
    }} />{saveError && <p role="alert">슬롯을 불러올 수 없습니다.</p>}</main>;
  if (mode === 'new-game') return <main><NewGameFlow initialDifficulty={difficulty}
    onCancel={() => setMode('slots')}
    onConfirm={async (draft) => {
      const progress = defaultProgress(draft.partnerId);
      const playerProfile = createPlayerProfile(draft.playerId, draft.name, draft.partnerId, draft.difficulty);
      try {
        const database = await openSaveDatabase();
        try { await putSaveSlot(database, selectedSlot, { schemaVersion: 1, playerProfile, progress }); }
        finally { database.close(); }
      } catch { setSaveError(true); return; }
      saveSnapshot(window.localStorage, { schemaVersion: 1, playerProfile, progress });
      saveProgress(window.localStorage, progress);
      setDifficulty(draft.difficulty);
      setProfile(playerProfile);
      setNewGame(draft);
      setMode('game');
    }} />{saveError && <p role="alert">슬롯에 저장할 수 없습니다. 다시 시도하세요.</p>}</main>;

  return (
    <main>
      <h1>Digital Adventure RPG</h1>
      <p>전투·성장 시제품 · 임시 그래픽 사용</p>
      {newGame && <p>모험가: {newGame.name}</p>}
      <DifficultySelect value={difficulty} onChange={changeDifficulty} disabled={battleActive} />
      {profile && <GameHost slotId={selectedSlot} playerProfile={profile} />}
      {saveError && <p role="alert">난이도를 슬롯에 저장하지 못했습니다.</p>}
      <KeyBindings />
      <AudioSettingsPanel />
      <AccessibilitySettingsPanel />
      <SettingsPersistenceStatus />
      <p>이동 WASD/방향키 · 공격 마우스 좌/우 · 스킬 Q/E/R · 회피 Space · 진화 F · 퇴화 G</p>
    </main>
  );
}
