import { expect, it } from 'vitest';
import { createBattleContext, parseBattleContext } from './battleContext';
import { createFieldSnapshot } from './fieldSnapshot';

it('preserves the encounter and difficulty snapshot and rejects malformed contexts', () => {
  const field = createFieldSnapshot('sample-field', { x: 320, y: 180 }, 'right', new Map(), new Map());
  const context = createBattleContext('roamer-001', 'hard', field);
  expect(parseBattleContext(context)).toEqual(context);
  expect(parseBattleContext({ ...context, schemaVersion: 1, playerPartnerId: undefined,
    companionRoleIds: undefined })).toMatchObject({ schemaVersion: 2,
    playerPartnerId: 'agumon', companionRoleIds: [] });
  expect(parseBattleContext({ ...context, companionRoleIds: ['courage'] })).toBeNull();
  expect(parseBattleContext({ ...context, companionRoleIds: ['friendship', 'friendship'] })).toBeNull();
  const joined = createBattleContext('roamer-001', 'normal', field, 'gabumon',
    new Set(['friendship', 'courage', 'love', 'knowledge']));
  expect(joined.companionRoleIds).toEqual(['courage', 'love']);
  expect(parseBattleContext(joined)).toEqual(joined);
  expect(parseBattleContext({ ...context, difficulty: 'impossible' })).toBeNull();
  expect(parseBattleContext({ ...context, field: { schemaVersion: 99 } })).toBeNull();
  expect(() => createBattleContext('', 'normal', field)).toThrow();
});
