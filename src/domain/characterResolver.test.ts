import { describe, expect, it } from 'vitest';
import { resolveActiveTeams, roleTeams } from './characterResolver';

describe('character resolver prototype', () => {
  it('removes the selected team in all eight partner routes', () => {
    const allJoined = new Set(roleTeams.map((team) => team.roleId));
    for (const selected of roleTeams) {
      const resolved = resolveActiveTeams(selected.partnerId, allJoined);
      expect(resolved.playerTeam).toBe(selected);
      expect(resolved.npcTeams).toHaveLength(7);
      expect(resolved.npcTeams).not.toContain(selected);
    }
  });

  it('respects join conditions and rejects an unknown partner', () => {
    expect(resolveActiveTeams('agumon', new Set(['friendship'])).npcTeams.map((team) => team.roleId))
      .toEqual(['friendship']);
    expect(() => resolveActiveTeams('unknown' as 'agumon', new Set())).toThrow('Unknown partner ID');
  });
});
