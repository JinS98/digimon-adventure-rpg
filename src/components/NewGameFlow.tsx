import { useState } from 'react';
import { DifficultySelect } from './DifficultySelect';
import { difficultyProfiles, type Difficulty } from '../domain/difficulty';
import { normalizePlayerName, MAX_PLAYER_NAME_LENGTH } from '../domain/playerName';
import { starterPartners } from '../data/starterPartners';
import type { PartnerId } from '../domain/characterResolver';
import { PartnerSelect } from './PartnerSelect';

export type NewGameDraft = { playerId: string; name: string; difficulty: Difficulty; partnerId: PartnerId };
type Step = 'difficulty' | 'name' | 'partner' | 'confirm';

export function NewGameFlow({ initialDifficulty, onCancel, onConfirm, saveError }: {
  initialDifficulty: Difficulty;
  onCancel: () => void;
  onConfirm: (draft: NewGameDraft) => Promise<void>;
  saveError: boolean;
}) {
  const [step, setStep] = useState<Step>('difficulty');
  const [difficulty, setDifficulty] = useState(initialDifficulty);
  const [rawName, setRawName] = useState('');
  const [partnerId, setPartnerId] = useState<PartnerId>('agumon');
  const [submitting, setSubmitting] = useState(false);
  const name = normalizePlayerName(rawName);
  const steps: Step[] = ['difficulty', 'name', 'partner', 'confirm'];
  const back = () => {
    const index = steps.indexOf(step);
    if (index === 0) onCancel();
    else setStep(steps[index - 1]);
  };
  const partner = starterPartners.find((choice) => choice.partnerId === partnerId)!;
  return <section aria-label="새 게임 설정" className="new-game-flow">
    <h2>새 게임</h2>
    <p className="flow-progress" aria-label="생성 진행 단계">{steps.map((item, index) =>
      <span key={item} aria-current={step === item ? 'step' : undefined}>
        {index + 1}. {({ difficulty: '난이도', name: '이름', partner: '파트너', confirm: '확인' } as const)[item]}
      </span>)}</p>
    {step === 'difficulty' && <DifficultySelect value={difficulty} onChange={setDifficulty} disabled={false} />}
    {step === 'name' && <div className="player-name-step"><label htmlFor="player-name">플레이어 이름</label>
      <input id="player-name" value={rawName} autoFocus maxLength={MAX_PLAYER_NAME_LENGTH + 8}
        onChange={(event) => setRawName(event.currentTarget.value)}
        aria-invalid={rawName.length > 0 && !name} aria-describedby="player-name-help" />
      <small id="player-name-help">한글·영문과 공백, 최대 {MAX_PLAYER_NAME_LENGTH}자. 입력한 이름이 선택한 역할의 주인공으로 표시됩니다.</small>
      {rawName.length > 0 && !name && <p role="alert">이름에 한글·영문과 단어 사이 공백만 사용해 주세요.</p>}
    </div>}
    {step === 'partner' && <PartnerSelect value={partnerId} onChange={setPartnerId} />}
    {step === 'confirm' && <div className="new-game-summary">
      <h3>모험 시작 확인</h3>
      <p>이름: <strong>{name}</strong></p><p>난이도: <strong>{difficultyProfiles[difficulty].label}</strong></p>
      <p>파트너: <strong>{partner.partner}</strong></p>
      <p>이 이야기에서 <strong>{name}</strong> 님이 {partner.character}의 {partner.crest} 역할을 맡습니다.</p>
      <p>선택한 슬롯의 진행 데이터가 새 게임으로 저장됩니다.</p>
    </div>}
    {saveError && <p role="alert">슬롯에 저장할 수 없습니다. 다시 시도하세요.</p>}
    <div className="flow-actions">
      <button type="button" disabled={submitting} onClick={back}>{step === 'difficulty' ? '슬롯으로' : '뒤로'}</button>
      {step === 'confirm'
        ? <button className="primary-action" type="button" disabled={submitting || !name}
          onClick={async () => {
            if (!name) return;
            setSubmitting(true);
            try { await onConfirm({ playerId: crypto.randomUUID(), name, difficulty, partnerId }); }
            finally { setSubmitting(false); }
          }}>{submitting ? '저장 중…' : '확정하고 시작'}</button>
        : <button type="button" disabled={step === 'name' && !name}
          onClick={() => setStep(steps[steps.indexOf(step) + 1])}>다음</button>}
    </div>
  </section>;
}
