import { expect, it } from 'vitest';
import { moveEnemyToward } from './enemyChase';

it('chases to attack range while respecting walls and long frames', () => {
  const enemy = { x: 100, y: 100 };
  const player = { x: 200, y: 100 };
  moveEnemyToward(enemy, player, 1000, () => true);
  expect(enemy.x).toBe(101.5);
  moveEnemyToward(enemy, player, 50, (x) => x <= 101.5);
  expect(enemy.x).toBe(101.5);
  enemy.x = 160;
  moveEnemyToward(enemy, player, 50, () => true);
  expect(enemy.x).toBe(160);
  moveEnemyToward(enemy, { x: Number.NaN, y: 100 }, 50, () => true);
  expect(enemy.x).toBe(160);
});
