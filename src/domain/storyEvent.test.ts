import { expect, it } from 'vitest';
import { storyEvents } from '../data/storyEvents';
import { executeStoryEvent } from './storyEvent';

it('runs a common event for NPC or replacement player with idempotent flags', () => {
  const event = storyEvents['friendship-contact'];
  const npc = executeStoryEvent(event, { partnerId: 'agumon', flags: new Set() });
  expect(npc.commands[0]).toMatchObject({ kind: 'start-dialogue', actor: 'npc' });
  expect(npc.flags.has('friendship-met')).toBe(true);
  expect(npc.commands[2]).toMatchObject({ kind: 'move-actor', actor: 'npc', x: 380, y: 229 });
  expect(npc.commands[3]).toMatchObject({ kind: 'focus-camera', actor: 'npc', durationMs: 650 });
  expect(npc.commands[4]).toMatchObject({ kind: 'screen-transition', color: 'black' });
  const player = executeStoryEvent(event, { partnerId: 'gabumon', flags: npc.flags });
  expect(player.commands[0]).toMatchObject({ kind: 'start-dialogue', actor: 'player' });
  expect(player.commands[2]).toMatchObject({ kind: 'move-actor', actor: 'player' });
  expect(player.commands[3]).toMatchObject({ kind: 'focus-camera', actor: 'player' });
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
  expect(() => executeStoryEvent(event, { partnerId: 'agumon', flags,
    joinedRoleIds: new Set() })).toThrow('Story actor is not active');
  expect(() => executeStoryEvent({ ...event, commands: [
    { kind: 'focus-camera', actorRoleId: 'friendship', durationMs: -1, holdMs: 0 },
  ] }, { partnerId: 'agumon', flags })).toThrow();
  expect(() => executeStoryEvent({ ...event, commands: [
    { kind: 'screen-transition', color: 'red' as never, durationMs: 300 },
  ] }, { partnerId: 'agumon', flags })).toThrow();
});
