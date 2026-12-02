import { expect, it } from 'vitest';
import { starterPartners } from './starterPartners';
import { resolveActiveTeams } from '../domain/characterResolver';

it('maps eight distinct partner, character, role and crest IDs', () => {
  expect(starterPartners).toHaveLength(8);
  expect(new Set(starterPartners.map((choice) => choice.partnerId)).size).toBe(8);
  for (const choice of starterPartners) {
    expect(choice.crestId).toBe(choice.roleId);
    expect(choice.partner && choice.character && choice.crest).toBeTruthy();
    expect(resolveActiveTeams(choice.partnerId,
      new Set(starterPartners.map((entry) => entry.roleId))).npcTeams)
      .not.toContainEqual(expect.objectContaining({ partnerId: choice.partnerId }));
  }
});
