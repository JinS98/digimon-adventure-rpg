import type { BattleOutcome } from '../domain/battleOutcome';

export type BattleSummary = {
  outcome: BattleOutcome;
  encounterName: string;
  experienceGained: number;
  level: number;
  unlockedForm: string | null;
  alreadyClaimed: boolean;
  completedQuestNames: string[];
};

export function BattleResult({ summary, onReturn }: {
  summary: BattleSummary; onReturn: () => void;
}) {
  return (
    <section className="battle-result" aria-label="전투 결과" aria-live="polite">
      <h2>{summary.outcome === 'victory' ? '승리' : '패배'}</h2>
      <p className="battle-result__enemy">{summary.encounterName}</p>
      {summary.outcome === 'victory' && <>
        <p className="battle-result__reward"><img src="/assets/icons/experience.svg" alt="" />
          {summary.alreadyClaimed ? '이미 받은 전투 보상입니다.' : `경험치 +${summary.experienceGained}`}</p>
        <p>현재 레벨 {summary.level}</p>
        {summary.completedQuestNames.map((name) => <p className="battle-result__reward" key={name}>
          <img src="/assets/icons/quest-seal.svg" alt="" />퀘스트 완료 · {name}</p>)}
        {summary.unlockedForm && <p className="battle-result__reward"><img src="/assets/icons/evolution.svg" alt="" />
          새 형태 · {summary.unlockedForm === 'greymon' ? '그레이몬' : summary.unlockedForm}</p>}
      </>}
      {summary.outcome === 'defeat' && <p>숲에서 재정비한 뒤 다시 도전할 수 있습니다.</p>}
      <button type="button" onClick={onReturn}>필드 복귀</button>
    </section>
  );
}
