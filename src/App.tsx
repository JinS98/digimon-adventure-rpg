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
      <p>개발용 이동 테스트 · 정식 그래픽 미포함</p>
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
      <p>WASD 또는 방향키로 이동 · 난이도는 아직 전투에 연결되지 않음</p>
    </main>
  );
}
