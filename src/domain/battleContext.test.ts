import { expect, it } from 'vitest';
import { createBattleContext, parseBattleContext } from './battleContext';
import { createFieldSnapshot } from './fieldSnapshot';

it('preserves the encounter and difficulty snapshot and rejects malformed contexts', () => {
  const field = createFieldSnapshot('sample-field', { x: 320, y: 180 }, 'right', new Map(), new Map());
  const context = createBattleContext('roamer-001', 'hard', field);
  expect(parseBattleContext(context)).toEqual(context);
  expect(parseBattleContext({ ...context, difficulty: 'impossible' })).toBeNull();
  expect(parseBattleContext({ ...context, field: { schemaVersion: 99 } })).toBeNull();
  expect(() => createBattleContext('', 'normal', field)).toThrow();
});
