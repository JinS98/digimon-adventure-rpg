import { expect, it } from 'vitest';
import { companionStatsForStory } from './companionGrowth';

it('grows companions from their story milestones, independently of player XP', () => {
  expect(companionStatsForStory('friendship', new Set())).toEqual({ level: 1, maxHp: 60, attackBonus: 0 });
  expect(companionStatsForStory('friendship', new Set(['first-contact-complete'])))
    .toEqual({ level: 2, maxHp: 70, attackBonus: 2 });
  expect(companionStatsForStory('friendship', new Set(['first-contact-complete', 'boss-defeated'])))
    .toEqual({ level: 3, maxHp: 80, attackBonus: 4 });
  expect(companionStatsForStory('love', new Set(['first-contact-complete'])).level).toBe(1);
  expect(() => companionStatsForStory('invalid' as 'friendship', new Set())).toThrow();
});
