import { useEffect, useState } from 'react';
import { GameHost } from './components/GameHost';
import { ScreenFrame } from './components/ScreenFrame';
import { useSettings } from './state/settings';
import { TitleScreen } from './components/TitleScreen';
import { NewGameFlow } from './components/NewGameFlow';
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

export default function App() {
  const difficulty = useSettings((state) => state.difficulty);
  const setDifficulty = useSettings((state) => state.setDifficulty);
  const battleActive = useSettings((state) => state.battleActive);
  const accessibility = useSettings((state) => state.accessibility);
  const [mode, setMode] = useState<'title' | 'slots' | 'new-game' | 'game'>('title');
  const [slotPurpose, setSlotPurpose] = useState<'new' | 'continue'>('new');
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [selectedSlot, setSelectedSlot] = useState(1);
  const [saveError, setSaveError] = useState(false);
  useEffect(() => {
    document.documentElement.classList.toggle('large-text', accessibility.largeText);
    document.documentElement.classList.toggle('high-contrast', accessibility.highContrast);
    return () => document.documentElement.classList.remove('large-text', 'high-contrast');
  }, [accessibility]);
  const startSavedGame = (id: number, save: SaveData) => {
    saveProgress(window.localStorage, save.progress);
    saveSnapshot(window.localStorage, save);
    setDifficulty(save.playerProfile.difficulty);
    setSelectedSlot(id);
    setProfile(save.playerProfile);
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

  if (mode === 'title') return <ScreenFrame kind="menu"><TitleScreen
    onNewGame={() => { setSlotPurpose('new'); setSaveError(false); setMode('slots'); }}
    onContinue={() => { setSlotPurpose('continue'); setSaveError(false); setMode('slots'); }}
  /></ScreenFrame>;
  if (mode === 'slots') return <ScreenFrame kind="menu"><SaveSlotSelect purpose={slotPurpose}
    externalError={saveError}
    onBack={() => setMode('title')}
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
    }} /></ScreenFrame>;
  if (mode === 'new-game') return <ScreenFrame kind="menu"><NewGameFlow initialDifficulty={difficulty}
    saveError={saveError}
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
      setMode('game');
    }} /></ScreenFrame>;

  return (
    <ScreenFrame kind="game">
      {profile && <GameHost slotId={selectedSlot} playerProfile={profile}
        onDifficultyChange={changeDifficulty} saveError={saveError} />}
    </ScreenFrame>
  );
}
