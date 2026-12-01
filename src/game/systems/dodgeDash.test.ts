import { expect, it } from 'vitest';
import { dashPlayer } from './dodgeDash';

it('dashes across open ground and stops before an obstacle', () => {
  const player = { x: 100, y: 100 };
  dashPlayer(player, { x: 1, y: 0 }, (x) => x < 130);
  expect(player.x).toBe(128);
  dashPlayer(player, { x: 0, y: 0 }, () => true);
  expect(player.x).toBe(128);
  dashPlayer(player, { x: 1, y: 0 }, () => true);
  expect(player.x).toBe(192);
});
