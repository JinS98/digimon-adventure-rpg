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

export default function App() {
  const difficulty = useSettings((state) => state.difficulty);
  const setDifficulty = useSettings((state) => state.setDifficulty);
  const battleActive = useSettings((state) => state.battleActive);
  const [mode, setMode] = useState<'title' | 'new-game' | 'game'>('title');
  const [newGame, setNewGame] = useState<NewGameDraft | null>(null);

  if (mode === 'title') return <main><TitleScreen onStart={() => setMode('new-game')} /></main>;
  if (mode === 'new-game') return <main><NewGameFlow initialDifficulty={difficulty}
    onCancel={() => setMode('title')}
    onConfirm={(draft) => {
      const progress = defaultProgress(draft.partnerId);
      const playerProfile = createPlayerProfile(draft.playerId, draft.name, draft.partnerId, draft.difficulty);
      saveSnapshot(window.localStorage, { schemaVersion: 1, playerProfile, progress });
      saveProgress(window.localStorage, progress);
      setDifficulty(draft.difficulty);
      setNewGame(draft);
      setMode('game');
    }} /></main>;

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
