import type { BattleOutcome } from '../domain/battleOutcome';

export type BattleSummary = {
  outcome: BattleOutcome;
  experienceGained: number;
  level: number;
  unlockedForm: string | null;
  alreadyClaimed: boolean;
};

export function BattleResult({ summary, onReturn }: {
  summary: BattleSummary; onReturn: () => void;
}) {
  return (
    <section className="battle-result" aria-label="전투 결과" aria-live="polite">
      <h2>{summary.outcome === 'victory' ? '승리' : '패배'}</h2>
      {summary.outcome === 'victory' && <>
        <p>{summary.alreadyClaimed ? '이미 받은 보상입니다.' : `경험치 +${summary.experienceGained}`}</p>
        <p>현재 레벨 {summary.level}</p>
        {summary.unlockedForm && <p>새 형태 해금: {summary.unlockedForm}</p>}
      </>}
      <button type="button" onClick={onReturn}>필드 복귀</button>
    </section>
  );
}
