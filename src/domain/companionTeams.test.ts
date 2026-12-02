import { expect, it } from 'vitest';
import { companionTeams } from '../data/companionTeams';
import { roleTeams } from './characterResolver';
import { resolveCompanionCandidates } from './companionTeams';

it('keeps one fixed character and partner per role and excludes the player team', () => {
  expect(new Set(companionTeams.map((team) => team.roleId)).size).toBe(8);
  expect(new Set(companionTeams.map((team) => team.characterId)).size).toBe(8);
  expect(new Set(companionTeams.map((team) => team.partnerId)).size).toBe(8);
  const joined = new Set(roleTeams.map((team) => team.roleId));
  for (const player of roleTeams) {
    const candidates = resolveCompanionCandidates(player.partnerId, joined);
    expect(candidates).toHaveLength(7);
    expect(candidates.some((team) => team.partnerId === player.partnerId)).toBe(false);
    expect(candidates.every((team) => ['melee', 'ranged', 'support'].includes(team.style))).toBe(true);
  }
});

it('uses joined role IDs and rejects an unknown player partner', () => {
  expect(resolveCompanionCandidates('agumon', new Set(['friendship'])).map((team) => team.partnerId))
    .toEqual(['gabumon']);
  expect(() => resolveCompanionCandidates('invalid' as 'agumon', new Set()))
    .toThrow('Unknown partner ID');
});
