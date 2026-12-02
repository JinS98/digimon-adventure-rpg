import { useState } from 'react';
import { DifficultySelect } from './DifficultySelect';
import type { Difficulty } from '../domain/difficulty';
import { normalizePlayerName, MAX_PLAYER_NAME_LENGTH } from '../domain/playerName';

export type NewGameDraft = { playerId: string; name: string; difficulty: Difficulty };
type Step = 'difficulty' | 'name' | 'partner' | 'confirm';

export function NewGameFlow({ initialDifficulty, onCancel, onConfirm }: {
  initialDifficulty: Difficulty;
  onCancel: () => void;
  onConfirm: (draft: NewGameDraft) => void;
}) {
  const [step, setStep] = useState<Step>('difficulty');
  const [difficulty, setDifficulty] = useState(initialDifficulty);
  const [rawName, setRawName] = useState('');
  const name = normalizePlayerName(rawName);
  const steps: Step[] = ['difficulty', 'name', 'partner', 'confirm'];
  const back = () => {
    const index = steps.indexOf(step);
    if (index === 0) onCancel();
    else setStep(steps[index - 1]);
  };
  return <section aria-label="새 게임 설정">
    <h2>새 게임</h2>
    <p>난이도 → 이름 → 파트너 → 확인 → 프롤로그</p>
    {step === 'difficulty' && <DifficultySelect value={difficulty} onChange={setDifficulty} disabled={false} />}
    {step === 'name' && <label>플레이어 이름{' '}
      <input value={rawName} maxLength={MAX_PLAYER_NAME_LENGTH + 8}
        onChange={(event) => setRawName(event.currentTarget.value)} aria-invalid={rawName.length > 0 && !name} />
      <small>한글·영문과 공백, 최대 {MAX_PLAYER_NAME_LENGTH}자</small>
    </label>}
    {step === 'partner' && <p>파트너: 아구몬 (임시 선택 · Day 103에서 선택지 연결)</p>}
    {step === 'confirm' && <div>
      <p>이름: {name}</p><p>난이도: {difficulty}</p><p>파트너: 아구몬</p>
      <p>확정하면 기존 시제품 진행 데이터가 새 게임 상태로 바뀝니다.</p>
    </div>}
    <div>
      <button type="button" onClick={back}>뒤로</button>{' '}
      {step === 'confirm'
        ? <button type="button" onClick={() => {
          if (!name) return;
          onConfirm({ playerId: crypto.randomUUID(), name, difficulty });
        }}>확정하고 시작</button>
        : <button type="button" disabled={step === 'name' && !name}
          onClick={() => setStep(steps[steps.indexOf(step) + 1])}>다음</button>}
    </div>
  </section>;
}
