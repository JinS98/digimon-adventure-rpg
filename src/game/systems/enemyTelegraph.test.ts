import { expect, it } from 'vitest';
import { advanceEnemyTelegraph } from './enemyTelegraph';
import { enemyAiPatterns } from '../../domain/enemyAiPattern';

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

it('uses difficulty-specific attack range, warning, and cooldown', () => {
  const easy = { warningMs: 0, cooldownMs: 0 };
  const hard = { warningMs: 0, cooldownMs: 0 };
  expect(advanceEnemyTelegraph(easy, 100, 16, enemyAiPatterns.easy).started).toBe(false);
  expect(advanceEnemyTelegraph(hard, 100, 16, enemyAiPatterns.hard).started).toBe(true);
  expect(hard.warningMs).toBe(450);
  expect(advanceEnemyTelegraph(hard, 100, 449, enemyAiPatterns.hard).fired).toBe(false);
  expect(advanceEnemyTelegraph(hard, 100, 1, enemyAiPatterns.hard).fired).toBe(true);
  expect(hard.cooldownMs).toBe(900);
  expect(enemyAiPatterns.hard.chaseMultiplier).toBeGreaterThan(enemyAiPatterns.easy.chaseMultiplier);
});
