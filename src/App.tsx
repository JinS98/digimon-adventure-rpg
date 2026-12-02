import { useState } from 'react';
import { GameHost } from './components/GameHost';
import { KeyBindings } from './components/KeyBindings';
import { SettingsPersistenceStatus } from './components/SettingsPersistenceStatus';
import { DifficultySelect } from './components/DifficultySelect';
import { useSettings } from './state/settings';
import { TitleScreen } from './components/TitleScreen';
import { NewGameFlow, type NewGameDraft } from './components/NewGameFlow';
import { defaultProgress } from './domain/progressData';
import { saveProgress } from './storage/progressStorage';
import { createPlayerProfile } from './domain/saveData';
import { saveSnapshot } from './storage/saveDataStorage';
import { SaveSlotSelect } from './components/SaveSlotSelect';
import { openSaveDatabase, putSaveSlot } from './storage/indexedDbSaveStorage';

export default function App() {
  const difficulty = useSettings((state) => state.difficulty);
  const setDifficulty = useSettings((state) => state.setDifficulty);
  const battleActive = useSettings((state) => state.battleActive);
  const [mode, setMode] = useState<'title' | 'slots' | 'new-game' | 'game'>('title');
  const [newGame, setNewGame] = useState<NewGameDraft | null>(null);
  const [selectedSlot, setSelectedSlot] = useState(1);
  const [saveError, setSaveError] = useState(false);

  if (mode === 'title') return <main><TitleScreen onStart={() => setMode('slots')} /></main>;
  if (mode === 'slots') return <main><SaveSlotSelect onBack={() => setMode('title')}
    onNewGame={(id) => { setSelectedSlot(id); setSaveError(false); setMode('new-game'); }} /></main>;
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
      setNewGame(draft);
      setMode('game');
    }} />{saveError && <p role="alert">슬롯에 저장할 수 없습니다. 다시 시도하세요.</p>}</main>;

  return (
    <main>
      <h1>Digital Adventure RPG</h1>
      <p>전투·성장 시제품 · 임시 그래픽 사용</p>
      {newGame && <p>모험가: {newGame.name}</p>}
      <DifficultySelect value={difficulty} onChange={setDifficulty} disabled={battleActive} />
      <GameHost />
      <KeyBindings />
      <SettingsPersistenceStatus />
      <p>이동 WASD/방향키 · 공격 마우스 좌/우 · 스킬 Q/E/R · 회피 Space · 진화 F · 퇴화 G</p>
    </main>
  );
}
