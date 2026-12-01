import { GameHost } from './components/GameHost';
import { KeyBindings } from './components/KeyBindings';
import { SettingsPersistenceStatus } from './components/SettingsPersistenceStatus';
import { difficultyProfiles, isDifficulty } from './domain/difficulty';
import { useSettings } from './state/settings';

export default function App() {
  const difficulty = useSettings((state) => state.difficulty);
  const setDifficulty = useSettings((state) => state.setDifficulty);

  return (
    <main>
      <h1>Digital Adventure RPG</h1>
      <p>전투·성장 시제품 · 임시 그래픽 사용</p>
      <label>
        난이도{' '}
        <select
          value={difficulty}
          onChange={(event) => {
            const selected = event.currentTarget.value;
            if (isDifficulty(selected)) setDifficulty(selected);
          }}
        >
          {Object.entries(difficultyProfiles).map(([id, profile]) => (
            <option key={id} value={id}>{profile.label}</option>
          ))}
        </select>
      </label>
      <GameHost />
      <KeyBindings />
      <SettingsPersistenceStatus />
      <p>이동 WASD/방향키 · 공격 마우스 좌/우 · 스킬 Q/E/R · 회피 Space · 진화 F · 퇴화 G</p>
    </main>
  );
}
