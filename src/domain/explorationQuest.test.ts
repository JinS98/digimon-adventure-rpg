import { expect, it } from 'vitest';
import { defaultProgress, decodeProgress } from './progressData';
import { applyQuestStep } from './questState';
import { quests } from '../data/quests';
import { validateQuestDefinition } from './questCondition';

it('completes only on entering the target map and persists once', () => {
  const base = defaultProgress();
  expect(applyQuestStep(base, 'grove-survey', { kind: 'explore', targetId: 'sample-field' })).toBe(base);
  const done = applyQuestStep(base, 'grove-survey', { kind: 'explore', targetId: 'sample-grove' });
  expect(done.questStates['grove-survey']).toEqual({ status: 'completed', stepIndex: 1 });
  expect(done.flags).toContain('grove-survey-complete');
  expect(applyQuestStep(done, 'grove-survey', { kind: 'explore', targetId: 'sample-grove' })).toBe(done);
  expect(decodeProgress(JSON.parse(JSON.stringify(done)))).toEqual(done);
  expect(() => validateQuestDefinition({ ...quests['grove-survey'], steps: [
    { id: 'bad', kind: 'explore', targetId: 'missing' },
  ] })).toThrow();
});
