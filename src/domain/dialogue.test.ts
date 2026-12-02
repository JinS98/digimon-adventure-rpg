import { expect, it } from 'vitest';
import { dialogues } from '../data/dialogues';
import { resolveDialogue, validateDialogue } from './dialogue';

it('resolves role speakers, player tokens, and flag conditions', () => {
  const context = { playerName: '모험가', partnerName: '아구몬', partnerId: 'agumon' as const,
    flags: new Set<string>() };
  const first = resolveDialogue(dialogues['friendship-greeting'], context);
  expect(first.map((line) => line.id)).toEqual(['greeting-npc', 'partner']);
  expect(first[0]).toMatchObject({ speaker: 'friendship', text: '모험가, 이 길의 흔적을 함께 살펴보자.' });
  expect(first[0].expression).toBe('curious');
  expect(resolveDialogue(dialogues['friendship-greeting'], { ...context,
    flags: new Set(['roamer-defeated']) })).toHaveLength(3);
  expect(resolveDialogue({ id: 'role-test', lines: [{ id: 'line', speakerRoleId: 'courage',
    text: '함께 가자.' }] }, context)[0].speaker).toBe('player');
  expect(resolveDialogue({ id: 'role-test', lines: [{ id: 'line', speakerRoleId: 'friendship',
    text: '함께 가자.' }] }, { ...context, partnerId: 'gabumon' })[0].speaker).toBe('player');
});

it('rejects duplicate lines, unknown roles or tokens, and missing profile text', () => {
  expect(() => validateDialogue({ id: 'invalid', lines: [
    { id: 'same', speakerRoleId: 'friendship', text: '하나' },
    { id: 'same', speakerRoleId: 'friendship', text: '둘' },
  ] })).toThrow();
  expect(() => validateDialogue({ id: 'invalid', lines: [
    { id: 'line', speakerRoleId: 'unknown' as never, text: '안녕' },
  ] })).toThrow();
  expect(() => validateDialogue({ id: 'invalid', lines: [
    { id: 'line', speakerRoleId: 'friendship', text: '{{player.secret}}' },
  ] })).toThrow();
  expect(() => validateDialogue({ id: 'invalid', lines: [
    { id: 'line', speakerRoleId: 'friendship', text: '안녕', expression: 'unknown' as never },
  ] })).toThrow();
  expect(() => resolveDialogue(dialogues['friendship-greeting'], {
    playerName: ' ', partnerName: '아구몬', partnerId: 'agumon', flags: new Set(),
  })).toThrow();
});
