import { expect, it } from 'vitest';
import { defaultProgress, decodeProgress } from './progressData';
import { meetCompanion, updateCompanionMembership } from './companionMembership';

it('joins on a role contact flag, leaves, and can rejoin without duplicate IDs', () => {
  const start = defaultProgress();
  expect(updateCompanionMembership(start, 'friendship', 'join')).toBe(start);
  const met = meetCompanion(start, 'friendship');
  expect(met.flags).toContain('companion-met:friendship');
  expect(met.joinedRoleIds).toEqual(['friendship']);
  expect(met.affinity.friendship).toBe(10);
  expect(meetCompanion(met, 'friendship')).toBe(met);
  const left = updateCompanionMembership(met, 'friendship', 'leave');
  expect(left.joinedRoleIds).toEqual([]);
  expect(updateCompanionMembership(left, 'friendship', 'leave')).toBe(left);
  expect(updateCompanionMembership(left, 'friendship', 'join').joinedRoleIds)
    .toEqual(['friendship']);
  expect(meetCompanion(left, 'friendship').affinity.friendship).toBe(10);
  expect(decodeProgress(JSON.parse(JSON.stringify(met)))).toEqual(met);
});

it('keeps the player replacement out and rejects unknown role IDs and invalid saves', () => {
  const player = defaultProgress('gabumon');
  expect(meetCompanion(player, 'friendship')).toBe(player);
  expect(() => meetCompanion(player, 'missing' as 'friendship')).toThrow('Unknown companion role ID');
  const met = meetCompanion(defaultProgress(), 'love');
  expect(decodeProgress({ ...met, joinedRoleIds: ['love', 'love'] })).toBeNull();
  expect(decodeProgress({ ...met, flags: [] })).toBeNull();
});
