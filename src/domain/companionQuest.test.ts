import { expect, it } from 'vitest';
import { defaultProgress } from './progressData';
import { meetCompanion } from './companionMembership';
import { applyQuestStep } from './questState';
import { claimFriendshipPatrolReward } from './companionQuest';

it('completes the shared quest in order and grants its reward once', () => {
  const met = meetCompanion(defaultProgress(), 'friendship');
  const started = applyQuestStep(met, 'friendship-patrol', { kind: 'meet-role', targetId: 'friendship' });
  expect(started.questStates['friendship-patrol']).toMatchObject({ status: 'active', stepIndex: 1 });
  expect(claimFriendshipPatrolReward(started)).toBe(started);
  const completed = applyQuestStep(started, 'friendship-patrol', { kind: 'defeat', targetId: 'roamer-001' });
  const rewarded = claimFriendshipPatrolReward(completed);
  expect(rewarded.experience).toBe(10);
  expect(rewarded.affinity.friendship).toBe(30);
  expect(rewarded.flags).toContain('friendship-patrol-complete');
  expect(claimFriendshipPatrolReward(rewarded)).toBe(rewarded);
  expect(applyQuestStep(rewarded, 'friendship-patrol', { kind: 'defeat', targetId: 'roamer-001' })).toBe(rewarded);
  expect(applyQuestStep(met, 'friendship-patrol', { kind: 'defeat', targetId: 'roamer-001' })).toBe(met);
});
