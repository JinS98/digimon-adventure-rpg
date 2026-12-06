import { expect, it } from 'vitest';
import { evaluateEvolution } from './evolutionCondition';

it('uses role, crest, level and story flags and chooses the event subject', () => {
  const flags = new Set(['roamer-defeated', 'courage-crisis-resolved']);
  expect(evaluateEvolution('agumon-greymon',
    { partnerId: 'agumon', roleId: 'courage', crestId: 'courage' }, 2,
    new Set(['roamer-defeated'])).eligible).toBe(false);
  expect(evaluateEvolution('agumon-greymon',
    { partnerId: 'agumon', roleId: 'courage', crestId: 'courage' }, 2, flags))
    .toEqual({ eligible: true, subject: 'player' });
  expect(evaluateEvolution('agumon-greymon',
    { partnerId: 'gabumon', roleId: 'friendship', crestId: 'friendship' }, 2, flags))
    .toEqual({ eligible: true, subject: 'npc' });
  expect(evaluateEvolution('agumon-greymon',
    { partnerId: 'agumon', roleId: 'courage', crestId: 'courage' }, 1, flags).eligible).toBe(false);
  expect(evaluateEvolution('agumon-greymon',
    { partnerId: 'agumon', roleId: 'courage', crestId: 'courage' }, 2, new Set()).eligible).toBe(false);
  expect(() => evaluateEvolution('agumon-greymon',
    { partnerId: 'agumon', roleId: 'friendship', crestId: 'friendship' }, 2, flags)).toThrow();
});
