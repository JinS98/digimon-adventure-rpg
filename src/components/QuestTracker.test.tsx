import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { QuestTracker } from './QuestTracker';
import { defaultProgress } from '../domain/progressData';
import { applyQuestStep } from '../domain/questState';

it('shows objective progress and completion from saved quest IDs', () => {
  const initial = renderToStaticMarkup(<QuestTracker progress={defaultProgress()} />);
  expect(initial).toContain('첫 만남');
  expect(initial).toContain('순찰 몬스터 처치');
  expect(initial).toContain('(0/1)');
  const afterBattle = applyQuestStep(defaultProgress(), 'first-contact',
    { kind: 'defeat', targetId: 'roamer-001' });
  const active = renderToStaticMarkup(<QuestTracker progress={afterBattle} />);
  expect(active).toContain('우정 동료와 대화');
  const completed = applyQuestStep(afterBattle, 'first-contact',
    { kind: 'meet-role', targetId: 'friendship' });
  const done = renderToStaticMarkup(<QuestTracker progress={completed} />);
  expect(done).toContain('첫 만남</strong> · 완료');
});
