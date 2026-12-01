import { useEffect, useRef } from 'react';
import { createGame } from './game/createGame';
import { difficultyProfiles, isDifficulty } from './domain/difficulty';
import { useSettings } from './state/settings';

export default function App() {
  const host = useRef<HTMLDivElement>(null);
  const difficulty = useSettings((state) => state.difficulty);
  const setDifficulty = useSettings((state) => state.setDifficulty);

  useEffect(() => {
    if (!host.current) return;
    const game = createGame(host.current);
    return () => game.destroy(true);
  }, []);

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
      <div className="game" ref={host} />
      <p>WASD 또는 방향키로 이동 · 난이도는 아직 전투에 연결되지 않음</p>
    </main>
  );
}
