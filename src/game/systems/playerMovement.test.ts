import { describe, expect, it } from 'vitest';
import type { MovementAction } from '../../domain/inputActions';
import { movePlayer } from './playerMovement';

const input = (...pressed: MovementAction[]) => ({
  isDown: (action: MovementAction) => pressed.includes(action),
  dispose: () => {},
});
const worldSize = { width: 960, height: 640 };

describe('player movement', () => {
  it('normalizes diagonal movement to the same speed as a cardinal move', () => {
    const straight = { x: 320, y: 180 };
    const diagonal = { x: 320, y: 180 };
    movePlayer(straight, input('moveRight'), 1000, () => true, worldSize);
    movePlayer(diagonal, input('moveRight', 'moveDown'), 1000, () => true, worldSize);
    expect(Math.hypot(diagonal.x - 320, diagonal.y - 180)).toBeCloseTo(straight.x - 320);
    expect(straight.x).toBe(326.5);
  });

  it('cancels opposite keys and stops at walls and map bounds', () => {
    const player = { x: 320, y: 180 };
    movePlayer(player, input('moveLeft', 'moveRight'), 16, () => true, worldSize);
    expect(player.x).toBe(320);
    movePlayer(player, input('moveRight', 'moveUp'), 16, (x) => x <= 320, worldSize);
    expect(player.x).toBe(320);
    expect(player.y).toBeLessThan(180);
    const edge = { x: 948, y: 626 };
    movePlayer(edge, input('moveRight', 'moveDown'), -10, () => true, worldSize);
    expect(edge).toEqual({ x: 948, y: 626 });
  });
});
