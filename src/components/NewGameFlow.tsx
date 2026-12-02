import { useState } from 'react';
import { DifficultySelect } from './DifficultySelect';
import type { Difficulty } from '../domain/difficulty';
import { normalizePlayerName, MAX_PLAYER_NAME_LENGTH } from '../domain/playerName';
import { starterPartners } from '../data/starterPartners';
import type { PartnerId } from '../domain/characterResolver';

export type NewGameDraft = { playerId: string; name: string; difficulty: Difficulty; partnerId: PartnerId };
type Step = 'difficulty' | 'name' | 'partner' | 'confirm';

export function NewGameFlow({ initialDifficulty, onCancel, onConfirm }: {
  initialDifficulty: Difficulty;
  onCancel: () => void;
  onConfirm: (draft: NewGameDraft) => void;
}) {
  const [step, setStep] = useState<Step>('difficulty');
  const [difficulty, setDifficulty] = useState(initialDifficulty);
  const [rawName, setRawName] = useState('');
  const [partnerId, setPartnerId] = useState<PartnerId>('agumon');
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
    {step === 'partner' && <fieldset><legend>파트너 선택</legend>
      {starterPartners.map((choice) => <label key={choice.partnerId}>
        <input type="radio" name="partner" value={choice.partnerId}
          checked={partnerId === choice.partnerId}
          onChange={() => setPartnerId(choice.partnerId)} />
        {choice.partner} · {choice.character} · {choice.crest}
      </label>)}
    </fieldset>}
    {step === 'confirm' && <div>
      <p>이름: {name}</p><p>난이도: {difficulty}</p>
      <p>파트너: {starterPartners.find((choice) => choice.partnerId === partnerId)?.partner}</p>
      <p>확정하면 기존 시제품 진행 데이터가 새 게임 상태로 바뀝니다.</p>
    </div>}
    <div>
      <button type="button" onClick={back}>뒤로</button>{' '}
      {step === 'confirm'
        ? <button type="button" onClick={() => {
          if (!name) return;
          onConfirm({ playerId: crypto.randomUUID(), name, difficulty, partnerId });
        }}>확정하고 시작</button>
        : <button type="button" disabled={step === 'name' && !name}
          onClick={() => setStep(steps[steps.indexOf(step) + 1])}>다음</button>}
    </div>
  </section>;
}
