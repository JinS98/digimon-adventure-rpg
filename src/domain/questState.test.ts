import { expect, it } from 'vitest';
import { quests } from '../data/quests';
import { applyQuestStep, advanceQuest, isQuestState, startQuest } from './questState';
import { defaultProgress } from './progressData';

it('advances stable quest step IDs once and grants the completion flag', () => {
  const quest = quests['first-contact'];
  const available = { status: 'available' as const, stepIndex: 0 };
  const active = startQuest(quest, available);
  expect(active).toEqual({ status: 'active', stepIndex: 0 });
  expect(advanceQuest(quest, active, 'meet-friendship')).toBe(active);
  const afterBattle = advanceQuest(quest, active, 'defeat-roamer');
  expect(afterBattle).toEqual({ status: 'active', stepIndex: 1 });
  expect(advanceQuest(quest, afterBattle, 'meet-friendship')).toEqual({ status: 'completed', stepIndex: 2 });
  const progress = defaultProgress();
  const first = applyQuestStep(progress, 'first-contact', { kind: 'defeat', targetId: 'roamer-001' });
  expect(first.questStates['first-contact']).toEqual(afterBattle);
  expect(applyQuestStep(first, 'first-contact', { kind: 'defeat', targetId: 'roamer-001' })).toBe(first);
  const completed = applyQuestStep(first, 'first-contact', { kind: 'meet-role', targetId: 'friendship' });
  expect(completed.flags).toContain('first-contact-complete');
  expect(applyQuestStep(completed, 'first-contact', { kind: 'meet-role', targetId: 'friendship' })).toBe(completed);
});

it('rejects malformed saved states and empty quest definitions', () => {
  expect(isQuestState('first-contact', { status: 'active', stepIndex: 2 })).toBe(false);
  expect(isQuestState('unknown', { status: 'active', stepIndex: 0 })).toBe(false);
  expect(() => startQuest({ id: '', chapterId: 'prototype', steps: [], completionFlag: '',
    reward: { experience: 0, energy: 0 } },
    { status: 'available', stepIndex: 0 })).toThrow();
});

it('counts only matching defeats and persists partial kill progress', () => {
  const quest = { ...quests['first-contact'], steps: [
    { id: 'defeat-roamer', kind: 'defeat' as const, targetId: 'roamer-001', count: 2 },
    quests['first-contact'].steps[1],
  ] };
  const active = startQuest(quest, { status: 'available', stepIndex: 0 });
  const one = advanceQuest(quest, active, 'defeat-roamer');
  expect(one).toEqual({ status: 'active', stepIndex: 0, stepProgress: 1 });
  expect(advanceQuest(quest, one, 'meet-friendship')).toBe(one);
  expect(advanceQuest(quest, one, 'defeat-roamer')).toEqual({ status: 'active', stepIndex: 1 });
});
