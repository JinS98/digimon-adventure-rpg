import { expect, it } from 'vitest';
import { roleTeams, resolveActiveTeams } from './characterResolver';
import { dialogues } from '../data/dialogues';
import { resolveDialogue, validateDialogue } from './dialogue';

it('selects exactly one greeting branch for each of eight partner roles', () => {
  const joined = new Set(roleTeams.map((team) => team.roleId));
  for (const team of roleTeams) {
    const lines = resolveDialogue(dialogues['friendship-greeting'], {
      playerName: '모험가', partnerName: team.partnerId, partnerId: team.partnerId, flags: new Set(),
    });
    const greetings = lines.filter((line) => line.id.startsWith('greeting-'));
    expect(greetings).toHaveLength(1);
    const active = resolveActiveTeams(team.partnerId, joined);
    if (team.roleId === 'friendship') {
      expect(greetings[0].id).toBe('greeting-player');
      expect(greetings[0].speaker).toBe('player');
      expect(active.npcTeams.some((npc) => npc.roleId === 'friendship')).toBe(false);
    } else {
      expect(greetings[0].id).toBe('greeting-npc');
      expect(greetings[0].speaker).toBe('friendship');
    }
  }
});

it('rejects a line with contradictory role inclusion and exclusion', () => {
  expect(() => validateDialogue({ id: 'bad', lines: [{ id: 'one', speakerRoleId: 'friendship',
    playerRoleId: 'friendship', excludePlayerRoleId: 'friendship', text: '문장' }] })).toThrow();
});
