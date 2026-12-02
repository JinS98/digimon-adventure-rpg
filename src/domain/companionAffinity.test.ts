import { expect, it } from 'vitest';
import { defaultProgress } from './progressData';
import { awardCompanionAffinity } from './companionAffinity';

it('stores affinity per joined companion and caps it without duplicating the player', () => {
  const progress = defaultProgress();
  progress.joinedRoleIds = ['friendship'];
  const gained = awardCompanionAffinity(progress, 'friendship', 10);
  expect(gained.affinity.friendship).toBe(10);
  expect(awardCompanionAffinity(gained, 'friendship', 100).affinity.friendship).toBe(100);
  expect(awardCompanionAffinity(gained, 'love', 10)).toBe(gained);
  expect(awardCompanionAffinity(gained, 'courage', 10)).toBe(gained);
  expect(() => awardCompanionAffinity(progress, 'friendship', -1)).toThrow();
});
