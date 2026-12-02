import { expect, it } from 'vitest';
import { storyEvents } from '../data/storyEvents';
import { executeStoryEvent } from './storyEvent';

it('runs a common event for NPC or replacement player with idempotent flags', () => {
  const event = storyEvents['friendship-contact'];
  const npc = executeStoryEvent(event, { partnerId: 'agumon', flags: new Set() });
  expect(npc.commands[0]).toMatchObject({ kind: 'start-dialogue', actor: 'npc' });
  expect(npc.flags.has('friendship-met')).toBe(true);
  const player = executeStoryEvent(event, { partnerId: 'gabumon', flags: npc.flags });
  expect(player.commands[0]).toMatchObject({ kind: 'start-dialogue', actor: 'player' });
  expect([...player.flags]).toEqual(['friendship-met']);
});

it('skips unmet conditions and rejects broken IDs before executing', () => {
  const event = { ...storyEvents['friendship-contact'], requiresFlags: ['roamer-defeated'] };
  const flags = new Set<string>();
  expect(executeStoryEvent(event, { partnerId: 'agumon', flags })).toEqual({
    executed: false, commands: [], flags,
  });
  expect(executeStoryEvent({ ...event, playerRoleId: 'friendship' }, {
    partnerId: 'agumon', flags: new Set(['roamer-defeated']),
  }).executed).toBe(false);
  expect(() => executeStoryEvent({ ...event, commands: [
    { kind: 'start-dialogue', dialogueId: 'missing' as never, actorRoleId: 'friendship' },
  ] }, { partnerId: 'agumon', flags })).toThrow();
});
