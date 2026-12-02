import { expect, it } from 'vitest';
import { defaultProgress, decodeProgress } from './progressData';
import { collectItem } from './itemCollection';
import { applyQuestStep } from './questState';

it('collects the known item once and completes the collection quest', () => {
  const base = defaultProgress();
  const collected = collectItem(base, 'field-signal');
  expect(collected.inventory['field-signal']).toBe(1);
  expect(collectItem(collected, 'field-signal')).toBe(collected);
  const completed = applyQuestStep(collected, 'field-research',
    { kind: 'collect', targetId: 'field-signal' });
  expect(completed.questStates['field-research']).toEqual({ status: 'completed', stepIndex: 1 });
  expect(decodeProgress(JSON.parse(JSON.stringify(completed)))).toEqual(completed);
  expect(() => collectItem(base, 'missing' as never)).toThrow();
});
