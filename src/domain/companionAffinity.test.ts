import { expect, it } from 'vitest';
import { defaultProgress } from './progressData';
import { awardCompanionAffinity, companionAffinityBonus } from './companionAffinity';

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

it('applies optional affinity bonuses at exact thresholds', () => {
  expect(companionAffinityBonus(19)).toEqual({ attack: 0, healing: 0 });
  expect(companionAffinityBonus(20)).toEqual({ attack: 1, healing: 2 });
  expect(companionAffinityBonus(50)).toEqual({ attack: 2, healing: 4 });
  expect(companionAffinityBonus(80)).toEqual({ attack: 3, healing: 6 });
  expect(() => companionAffinityBonus(101)).toThrow();
});
