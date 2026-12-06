import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { BattleResult } from './BattleResult';

it('shows victory rewards, repeat-claim state, and defeat without rewards', () => {
  const base = { level: 2, unlockedForm: 'greymon', experienceGained: 33, alreadyClaimed: false,
    encounterName: '쿠와가몬', completedQuestNames: ['숲의 위기'] };
  const victory = renderToStaticMarkup(<BattleResult summary={{ ...base, outcome: 'victory' }} onReturn={() => {}} />);
  expect(victory).toContain('경험치 +33');
  expect(victory).toContain('새 형태 · 그레이몬');
  expect(victory).toContain('퀘스트 완료 · 숲의 위기');
  expect(victory).toContain('/assets/icons/quest-seal.svg');
  expect(victory).toContain('필드 복귀');
  const repeat = renderToStaticMarkup(<BattleResult summary={{ ...base, outcome: 'victory', alreadyClaimed: true }} onReturn={() => {}} />);
  expect(repeat).toContain('이미 받은 전투 보상');
  const defeat = renderToStaticMarkup(<BattleResult summary={{ ...base, outcome: 'defeat' }} onReturn={() => {}} />);
  expect(defeat).toContain('패배');
  expect(defeat).not.toContain('경험치 +');
});
