import { expect, it } from 'vitest';
import { advanceEnemyTelegraph } from './enemyTelegraph';

it('warns before firing and cancels when the player escapes', () => {
  const state = { warningMs: 0, cooldownMs: 0 };
  expect(advanceEnemyTelegraph(state, 100, 16).started).toBe(false);
  expect(advanceEnemyTelegraph(state, 80, 16).started).toBe(true);
  expect(advanceEnemyTelegraph(state, 80, 599).fired).toBe(false);
  expect(advanceEnemyTelegraph(state, 80, 1).fired).toBe(true);
  expect(advanceEnemyTelegraph(state, 80, 1000).started).toBe(false);
  expect(advanceEnemyTelegraph(state, 80, 200).started).toBe(true);
  expect(advanceEnemyTelegraph(state, 120, 100).fired).toBe(false);
  expect(state.warningMs).toBe(0);
});
