import { expect, it } from 'vitest';
import { roleTeams } from './characterResolver';
import { isBattleParty, selectBattleParty } from './battleParty';

it('selects at most two joined NPC teams in stable role order for all routes', () => {
  const all = new Set(roleTeams.map((team) => team.roleId));
  for (const team of roleTeams) {
    const party = selectBattleParty(team.partnerId, all);
    expect(party).toHaveLength(2);
    expect(party).not.toContain(team.roleId);
    expect(isBattleParty(team.partnerId, party)).toBe(true);
  }
  expect(selectBattleParty('agumon', new Set(['light']))).toEqual(['light']);
});

it('rejects duplicates, player substitution, overflow, and unknown roles', () => {
  expect(isBattleParty('agumon', ['friendship', 'friendship'])).toBe(false);
  expect(isBattleParty('agumon', ['courage'])).toBe(false);
  expect(isBattleParty('agumon', ['friendship', 'love', 'light'])).toBe(false);
  expect(isBattleParty('agumon', ['missing'])).toBe(false);
});
