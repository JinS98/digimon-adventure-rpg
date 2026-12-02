import { useState } from 'react';
import { GameHost } from './components/GameHost';
import { KeyBindings } from './components/KeyBindings';
import { SettingsPersistenceStatus } from './components/SettingsPersistenceStatus';
import { DifficultySelect } from './components/DifficultySelect';
import { useSettings } from './state/settings';
import { TitleScreen } from './components/TitleScreen';

export default function App() {
  const difficulty = useSettings((state) => state.difficulty);
  const setDifficulty = useSettings((state) => state.setDifficulty);
  const battleActive = useSettings((state) => state.battleActive);
  const [started, setStarted] = useState(false);

  if (!started) return <main><TitleScreen onStart={() => setStarted(true)} /></main>;

  return (
    <main>
      <h1>Digital Adventure RPG</h1>
      <p>전투·성장 시제품 · 임시 그래픽 사용</p>
      <DifficultySelect value={difficulty} onChange={setDifficulty} disabled={battleActive} />
      <GameHost />
      <KeyBindings />
      <SettingsPersistenceStatus />
      <p>이동 WASD/방향키 · 공격 마우스 좌/우 · 스킬 Q/E/R · 회피 Space · 진화 F · 퇴화 G</p>
    </main>
  );
}
